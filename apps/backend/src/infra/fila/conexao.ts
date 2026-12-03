import { Redis, type RedisOptions } from 'ioredis';
import type { Ambiente } from '../../config/ambiente.js';
import type { Registrador } from '../../lib/registro.js';

/**
 * Perfis de conexão:
 * - `worker`: exigido pelo BullMQ para Workers — comandos esperam indefinidamente pela reconexão
 *   (`maxRetriesPerRequest: null`), para não perder jobs.
 * - `api`: falha rápido. Com o Redis fora, os comandos são recusados na hora em vez de
 *   ficarem na fila offline — senão requisições HTTP (ex.: /api/saude) ficam penduradas.
 */
export type PerfilConexao = 'api' | 'worker';

const OPCOES_POR_PERFIL: Record<PerfilConexao, Pick<RedisOptions, 'maxRetriesPerRequest' | 'enableOfflineQueue'>> = {
  worker: { maxRetriesPerRequest: null },
  api: { maxRetriesPerRequest: 1, enableOfflineQueue: false },
};

export function criarConexaoRedis(env: Ambiente, perfil: PerfilConexao, registro: Registrador): Redis {
  const redis = new Redis(env.REDIS_URL, {
    connectionName: `central-automacao:${perfil}`,
    enableReadyCheck: true,
    connectTimeout: 5_000,
    ...OPCOES_POR_PERFIL[perfil],
  });

  // Sem este listener, o ioredis despeja um stack trace a cada tentativa de reconexão.
  // Registra a queda uma vez e a recuperação uma vez.
  let indisponivel = false;
  redis.on('error', (erro: NodeJS.ErrnoException) => {
    if (indisponivel) return;
    indisponivel = true;
    registro.warn(
      { servico: 'redis', codigo: erro.code ?? erro.name },
      'Redis indisponível — tentando reconectar em segundo plano. Verifique se o Redis está no ar (npm run infra:subir).',
    );
  });
  redis.on('ready', () => {
    if (!indisponivel) return;
    indisponivel = false;
    registro.info({ servico: 'redis' }, 'Redis reconectado.');
  });

  return redis;
}

export async function redisDisponivel(redis: Redis): Promise<boolean> {
  try {
    return (await redis.ping()) === 'PONG';
  } catch {
    return false;
  }
}
