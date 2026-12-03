/**
 * Ponto de entrada da API HTTP.
 */
import { criarApp } from './app.js';
import { ambienteOuEncerrar } from './config/ambiente.js';
import { criarBanco } from './infra/banco/cliente.js';
import { criarConexaoRedis } from './infra/fila/conexao.js';
import { criarFilaCadastro } from './infra/fila/filas.js';
import { criarRegistrador, registrarErroComIntervalo } from './lib/registro.js';

const env = ambienteOuEncerrar('api');
const registro = criarRegistrador(env, 'api');
const { db, pool } = criarBanco(env, registro);
// Perfil `api`: com o Redis fora, os comandos falham na hora em vez de pendurar as requisições.
const redis = criarConexaoRedis(env, 'api', registro);
const filaCadastro = criarFilaCadastro(redis);
// Sem listener, a fila despeja o erro do Redis cru no terminal a cada tentativa de reconexão.
filaCadastro.on('error', registrarErroComIntervalo(registro, 'Erro na fila de cadastro.'));

const app = await criarApp({ env, registro, db, pool, redis, filaCadastro });

async function encerrar(sinal: string): Promise<void> {
  app.log.info({ sinal }, 'Encerrando API...');
  await app.close();
  await filaCadastro.close().catch(() => undefined);
  redis.disconnect();
  await pool.end();
  process.exit(0);
}

process.once('SIGINT', () => void encerrar('SIGINT'));
process.once('SIGTERM', () => void encerrar('SIGTERM'));

try {
  await app.listen({ host: env.API_HOST, port: env.API_PORTA });
} catch (erro) {
  const codigo = (erro as NodeJS.ErrnoException).code;
  if (codigo === 'EADDRINUSE') {
    registro.fatal(
      `A porta ${env.API_PORTA} já está em uso — provavelmente outra API ainda está rodando. Feche-a ou mude API_PORTA no .env.`,
    );
  } else {
    registro.fatal({ err: erro }, 'Não foi possível iniciar a API.');
  }
  process.exit(1);
}
