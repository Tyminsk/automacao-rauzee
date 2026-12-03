import { Redis } from 'ioredis';
import type { Ambiente } from '../../config/ambiente.js';

/**
 * Conexão Redis para o BullMQ.
 * `maxRetriesPerRequest: null` é exigido pelo BullMQ para conexões de Worker.
 */
export function criarConexaoRedis(env: Ambiente, nomeConexao: string): Redis {
  return new Redis(env.REDIS_URL, {
    connectionName: `central-automacao:${nomeConexao}`,
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
  });
}

export async function redisDisponivel(redis: Redis): Promise<boolean> {
  try {
    return (await redis.ping()) === 'PONG';
  } catch {
    return false;
  }
}
