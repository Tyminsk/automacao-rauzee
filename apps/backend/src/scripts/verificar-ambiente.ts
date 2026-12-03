/**
 * Verificação do ambiente de desenvolvimento. Roda automaticamente antes do `npm run dev`
 * e pode ser chamada sozinha: npm run verificar-ambiente
 *
 * - .env ausente ou inválido  -> ERRO (a API e o worker não iniciariam): encerra com código 1.
 * - PostgreSQL, Redis ou migrações com problema -> AVISO com o comando para resolver
 *   (o sistema sobe e o dashboard mostra o serviço como indisponível).
 *
 * Nunca imprime senhas, chaves nem URLs completas de conexão.
 */
import { pino } from 'pino';
import { COMANDO_GERAR_CHAVE, ErroConfiguracao, ambiente, localizarArquivoEnv, type Ambiente } from '../config/ambiente.js';
import { bancoDisponivel, criarBanco } from '../infra/banco/cliente.js';
import { situacaoMigracoes } from '../infra/banco/migracoes.js';
import { criarConexaoRedis, redisDisponivel } from '../infra/fila/conexao.js';
import { comTempoLimite } from '../lib/tempo-limite.js';

const OK = '✔';
const AVISO = '⚠';
const ERRO = '✖';
const NODE_MINIMO = [22, 12] as const;
const LIMITE_MS = 5_000;

let avisos = 0;
const linha = (simbolo: string, texto: string) => console.log(`  ${simbolo} ${texto}`);
const dica = (texto: string) => console.log(`      → ${texto}`);

/** "host:porta" de uma URL de conexão, sem usuário e senha. */
function enderecoSemCredenciais(url: string): string {
  const { hostname, port } = new URL(url);
  return `${hostname}:${port || '(porta padrão)'}`;
}

function verificarNode(): boolean {
  const [maior = 0, menor = 0] = process.versions.node.split('.').map(Number);
  const ok = maior > NODE_MINIMO[0] || (maior === NODE_MINIMO[0] && menor >= NODE_MINIMO[1]);
  linha(ok ? OK : ERRO, `Node.js ${process.versions.node}`);
  if (!ok) dica(`Instale o Node.js ${NODE_MINIMO.join('.')} ou superior.`);
  return ok;
}

function verificarEnv(): Ambiente | undefined {
  const arquivo = localizarArquivoEnv();
  if (!arquivo) {
    linha(ERRO, 'Arquivo .env não encontrado na raiz do projeto');
    dica('Rode na raiz: cp .env.example .env  — e preencha conforme o README.');
    return undefined;
  }
  try {
    const env = ambiente();
    linha(OK, '.env encontrado e válido');
    return env;
  } catch (erro) {
    if (!(erro instanceof ErroConfiguracao)) throw erro;
    linha(ERRO, '.env com problemas — a API e o worker NÃO vão iniciar:');
    for (const problema of erro.problemas) dica(problema);
    if (erro.problemas.some((problema) => problema.startsWith('DADOS_PESSOAIS_CHAVE'))) {
      dica(`Gere a chave e cole em DADOS_PESSOAIS_CHAVE:  ${COMANDO_GERAR_CHAVE}`);
    }
    return undefined;
  }
}

async function verificarServicos(env: Ambiente): Promise<void> {
  const silencioso = pino({ level: 'silent' });
  const { pool } = criarBanco(env, silencioso);
  const redis = criarConexaoRedis(env, 'api', silencioso);

  try {
    const enderecoBanco = enderecoSemCredenciais(env.DATABASE_URL);
    const postgresOk = await comTempoLimite(bancoDisponivel(pool), LIMITE_MS).catch(() => false);
    if (postgresOk) {
      linha(OK, `PostgreSQL acessível em ${enderecoBanco}`);
      const situacao = await comTempoLimite(situacaoMigracoes(pool), LIMITE_MS).catch(() => null);
      if (situacao && situacao.pendentes === 0) {
        linha(OK, `Migrações em dia (${situacao.aplicadas} de ${situacao.esperadas})`);
      } else {
        avisos++;
        linha(AVISO, situacao ? `${situacao.pendentes} migração(ões) pendente(s)` : 'Não foi possível ler as migrações');
        dica('Rode: npm run db:migrar');
      }
    } else {
      avisos++;
      linha(AVISO, `PostgreSQL inacessível em ${enderecoBanco}`);
      dica('Suba o banco com: npm run infra:subir  (o Docker Desktop precisa estar aberto).');
      dica('Se já está no ar, confira usuário/senha/porta do DATABASE_URL no .env.');
    }

    const enderecoRedis = enderecoSemCredenciais(env.REDIS_URL);
    // Com enableOfflineQueue desligado, o ping falha enquanto a conexão não fica pronta: espera até o limite.
    const redisOk = await comTempoLimite(
      new Promise<boolean>((resolver) => {
        if (redis.status === 'ready') return resolver(true);
        redis.once('ready', () => resolver(true));
      }).then(() => redisDisponivel(redis)),
      LIMITE_MS,
    ).catch(() => false);
    if (redisOk) {
      linha(OK, `Redis acessível em ${enderecoRedis}`);
    } else {
      avisos++;
      linha(AVISO, `Redis inacessível em ${enderecoRedis}`);
      dica('Suba o Redis com: npm run infra:subir  (o Docker Desktop precisa estar aberto).');
    }
  } finally {
    redis.disconnect();
    await pool.end().catch(() => undefined);
  }
}

console.log('\nVerificando o ambiente da Central de Automação...\n');
const nodeOk = verificarNode();
const env = verificarEnv();

if (!nodeOk || !env) {
  console.log('\n✖ Corrija os itens acima antes de rodar o sistema.\n');
  process.exit(1);
}

await verificarServicos(env);

if (avisos > 0) {
  console.log(`\n⚠ ${avisos} aviso(s): o sistema vai subir, mas o dashboard mostrará os serviços acima como indisponíveis.\n`);
} else {
  console.log('\n✔ Ambiente pronto.\n');
}
