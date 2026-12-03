import { Queue } from 'bullmq';
import type { Redis } from 'ioredis';
import { FILAS, type JobCadastroRauzee } from '@rauzee/shared';

/**
 * Política padrão dos jobs de cadastro:
 * - poucas tentativas (cadastro duplicado na Rauzee é pior que falha visível);
 * - histórico de jobs concluídos/falhos mantido para auditoria operacional.
 */
export const OPCOES_JOB_CADASTRO = {
  attempts: 2,
  backoff: { type: 'exponential', delay: 30_000 },
  removeOnComplete: { age: 60 * 60 * 24 * 30, count: 5_000 },
  removeOnFail: { age: 60 * 60 * 24 * 90 },
} as const;

export function criarFilaCadastro(conexao: Redis) {
  return new Queue<JobCadastroRauzee>(FILAS.cadastroRauzee, {
    connection: conexao,
    defaultJobOptions: OPCOES_JOB_CADASTRO,
  });
}

export type FilaCadastro = ReturnType<typeof criarFilaCadastro>;
