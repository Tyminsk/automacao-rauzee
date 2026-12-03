import type { FastifyInstance } from 'fastify';
import type { RespostaSaude } from '@rauzee/shared';
import { VERSAO_APLICACAO } from '../../config/ambiente.js';
import { bancoDisponivel } from '../../infra/banco/cliente.js';
import { redisDisponivel } from '../../infra/fila/conexao.js';

export async function rotasSaude(app: FastifyInstance): Promise<void> {
  app.get('/api/saude', async (): Promise<RespostaSaude> => {
    const [postgresOk, redisOk] = await Promise.all([
      bancoDisponivel(app.deps.pool),
      redisDisponivel(app.deps.redis),
    ]);

    let workersAutomacao: number | null = null;
    if (redisOk) {
      workersAutomacao = await app.deps.filaCadastro.getWorkersCount().catch(() => null);
    }

    return {
      status: postgresOk && redisOk ? 'operacional' : 'indisponivel',
      versao: VERSAO_APLICACAO,
      ambiente: app.deps.env.NODE_ENV,
      verificadoEm: new Date().toISOString(),
      servicos: {
        api: 'operacional',
        postgres: postgresOk ? 'operacional' : 'indisponivel',
        redis: redisOk ? 'operacional' : 'indisponivel',
        workersAutomacao,
      },
    };
  });
}
