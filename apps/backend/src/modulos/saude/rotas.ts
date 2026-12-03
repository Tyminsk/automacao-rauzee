import type { FastifyInstance } from 'fastify';
import type { RespostaSaude } from '@rauzee/shared';
import { VERSAO_APLICACAO } from '../../config/ambiente.js';
import { bancoDisponivel } from '../../infra/banco/cliente.js';
import { situacaoMigracoes } from '../../infra/banco/migracoes.js';
import { redisDisponivel } from '../../infra/fila/conexao.js';
import { comTempoLimite } from '../../lib/tempo-limite.js';

/** Cada verificação tem no máximo este tempo: a rota de saúde nunca pode ficar pendurada. */
const LIMITE_VERIFICACAO_MS = 3_000;

export async function rotasSaude(app: FastifyInstance): Promise<void> {
  app.get('/api/saude', async (): Promise<RespostaSaude> => {
    const { pool, redis, filaCadastro, env } = app.deps;

    const [postgresConectado, redisOk] = await Promise.all([
      comTempoLimite(bancoDisponivel(pool), LIMITE_VERIFICACAO_MS, 'postgres').catch(() => false),
      comTempoLimite(redisDisponivel(redis), LIMITE_VERIFICACAO_MS, 'redis').catch(() => false),
    ]);

    // Banco no ar mas sem as tabelas (migração não aplicada) também é falha: as telas não funcionam.
    let migracoesPendentes: number | null = null;
    if (postgresConectado) {
      const situacao = await comTempoLimite(situacaoMigracoes(pool), LIMITE_VERIFICACAO_MS, 'migracoes').catch(() => null);
      migracoesPendentes = situacao?.pendentes ?? null;
    }
    const postgresOk = postgresConectado && migracoesPendentes === 0;

    const workersAutomacao = redisOk
      ? await comTempoLimite(filaCadastro.getWorkersCount(), LIMITE_VERIFICACAO_MS, 'workers').catch(() => null)
      : null;

    return {
      status: postgresOk && redisOk ? 'operacional' : 'indisponivel',
      versao: VERSAO_APLICACAO,
      ambiente: env.NODE_ENV,
      verificadoEm: new Date().toISOString(),
      servicos: {
        api: 'operacional',
        postgres: postgresOk ? 'operacional' : 'indisponivel',
        migracoesPendentes,
        redis: redisOk ? 'operacional' : 'indisponivel',
        workersAutomacao,
      },
    };
  });
}
