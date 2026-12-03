/**
 * Carrega e valida as variáveis de ambiente. Segredos (senhas, chaves) NUNCA
 * ficam no código: vêm do `.env` (desenvolvimento) ou do ambiente do servidor.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

/** Comando para gerar a chave — funciona em Windows, macOS e Linux (não depende de openssl). */
export const COMANDO_GERAR_CHAVE = `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`;

/** Procura o .env na pasta atual e na raiz do monorepo (apps/backend -> ../../). */
export function localizarArquivoEnv(): string | undefined {
  const candidatos = [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')];
  return candidatos.find((caminho) => existsSync(caminho));
}

const booleano = z
  .enum(['true', 'false', '1', '0'])
  .transform((valor) => valor === 'true' || valor === '1');

const textoOpcional = z
  .string()
  .optional()
  .transform((valor) => (valor && valor.trim() !== '' ? valor.trim() : undefined));

const esquema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_NIVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  API_HOST: z.string().default('127.0.0.1'),
  API_PORTA: z.coerce.number().int().positive().default(3333),
  WEB_ORIGEM: z.string().default('http://localhost:5173'),

  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'deve ser uma URL postgres://usuario:senha@host:porta/banco' }),
  REDIS_URL: z.url({ protocol: /^rediss?$/, error: 'deve ser uma URL redis://host:porta' }),

  DADOS_PESSOAIS_CHAVE: z
    .string({ error: 'é obrigatória' })
    .refine((valor) => Buffer.from(valor, 'base64').length === 32, {
      error: 'deve ter 32 bytes em base64 (está vazia ou com tamanho errado)',
    }),
  ARMAZENAMENTO_DIR: z.string().default('./storage'),

  RAUZEE_URL: z.url().default('https://app.rauzee.com'),
  RAUZEE_EMAIL: textoOpcional,
  RAUZEE_PASSWORD: textoOpcional,

  PLAYWRIGHT_HEADLESS: booleano.default(true),
  PLAYWRIGHT_SLOWMO_MS: z.coerce.number().int().min(0).default(0),
  PLAYWRIGHT_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  PLAYWRIGHT_EXECUTABLE_PATH: textoOpcional,
});

export type Ambiente = z.infer<typeof esquema>;

/** Configuração inválida. Lista só o nome da variável e o problema — nunca o valor recebido. */
export class ErroConfiguracao extends Error {
  constructor(
    readonly problemas: string[],
    readonly arquivoEnv: string | undefined,
  ) {
    super(`Configuração inválida:\n${problemas.map((problema) => `  - ${problema}`).join('\n')}`);
    this.name = 'ErroConfiguracao';
  }

  /** Texto de ajuda para o terminal, com o que fazer para corrigir. */
  orientacao(): string {
    const linhas = [
      this.arquivoEnv
        ? `Arquivo lido: ${this.arquivoEnv}`
        : 'Nenhum arquivo .env encontrado. Na raiz do projeto, rode: cp .env.example .env',
      '',
      'Problemas:',
      ...this.problemas.map((problema) => `  - ${problema}`),
    ];
    if (this.problemas.some((problema) => problema.startsWith('DADOS_PESSOAIS_CHAVE'))) {
      linhas.push('', 'Gere a DADOS_PESSOAIS_CHAVE com o comando abaixo e cole o resultado no .env:', `  ${COMANDO_GERAR_CHAVE}`);
    }
    return linhas.join('\n');
  }
}

let cache: Ambiente | undefined;

export function ambiente(): Ambiente {
  if (cache) return cache;
  const arquivo = localizarArquivoEnv();
  // Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
  if (arquivo) process.loadEnvFile(arquivo);
  const resultado = esquema.safeParse(process.env);
  if (!resultado.success) {
    const problemas = resultado.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new ErroConfiguracao(problemas, arquivo);
  }
  cache = resultado.data;
  return cache;
}

/**
 * Para pontos de entrada (API, worker, scripts): em caso de configuração inválida,
 * mostra uma mensagem clara — sem stack trace — e encerra o processo.
 */
export function ambienteOuEncerrar(processo: string): Ambiente {
  try {
    return ambiente();
  } catch (erro) {
    if (!(erro instanceof ErroConfiguracao)) throw erro;
    console.error(`\n✖ [${processo}] não iniciou: configuração inválida no .env\n\n${erro.orientacao()}\n`);
    process.exit(1);
  }
}

export const VERSAO_APLICACAO = '0.1.0';
