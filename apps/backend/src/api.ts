/**
 * Ponto de entrada da API HTTP.
 */
import { criarApp } from './app.js';
import { ambiente } from './config/ambiente.js';
import { criarBanco } from './infra/banco/cliente.js';
import { criarConexaoRedis } from './infra/fila/conexao.js';
import { criarFilaCadastro } from './infra/fila/filas.js';

const env = ambiente();
const { db, pool } = criarBanco(env);
const redis = criarConexaoRedis(env, 'api');
const filaCadastro = criarFilaCadastro(redis);

const app = await criarApp({ env, db, pool, redis, filaCadastro });

async function encerrar(sinal: string): Promise<void> {
  app.log.info({ sinal }, 'Encerrando API...');
  await app.close();
  await filaCadastro.close();
  redis.disconnect();
  await pool.end();
  process.exit(0);
}

process.once('SIGINT', () => void encerrar('SIGINT'));
process.once('SIGTERM', () => void encerrar('SIGTERM'));

await app.listen({ host: env.API_HOST, port: env.API_PORTA });
