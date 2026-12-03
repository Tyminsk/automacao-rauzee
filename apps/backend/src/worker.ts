/**
 * Ponto de entrada do worker de automação (BullMQ + Playwright).
 * Roda em processo separado da API para isolar o navegador e permitir escalar.
 */
import { Worker } from 'bullmq';
import { FILAS, type JobCadastroRauzee } from '@rauzee/shared';
import { ambiente } from './config/ambiente.js';
import { criarBanco } from './infra/banco/cliente.js';
import { criarConexaoRedis } from './infra/fila/conexao.js';
import { criarRegistrador } from './lib/registro.js';
import { criarProcessadorCadastro } from './modulos/automacao-rauzee/processador.js';

const env = ambiente();
const registro = criarRegistrador(env, 'worker');
const { db, pool } = criarBanco(env);
const conexao = criarConexaoRedis(env, 'worker');

const worker = new Worker<JobCadastroRauzee>(FILAS.cadastroRauzee, criarProcessadorCadastro(db, registro), {
  connection: conexao,
  // Um navegador por vez: evita cadastros concorrentes com a mesma conta na Rauzee.
  concurrency: 1,
  name: 'worker-cadastro-rauzee',
});

worker.on('ready', () => registro.info({ fila: FILAS.cadastroRauzee }, 'Worker de automação pronto e aguardando jobs.'));
worker.on('completed', (job) => registro.info({ jobId: job.id }, 'Job concluído.'));
worker.on('failed', (job, erro) => registro.warn({ jobId: job?.id, erro: erro.message }, 'Job falhou.'));
worker.on('error', (erro) => registro.error({ err: erro }, 'Erro no worker.'));

async function encerrar(sinal: string): Promise<void> {
  registro.info({ sinal }, 'Encerrando worker (aguardando job em andamento)...');
  await worker.close();
  conexao.disconnect();
  await pool.end();
  process.exit(0);
}

process.once('SIGINT', () => void encerrar('SIGINT'));
process.once('SIGTERM', () => void encerrar('SIGTERM'));
