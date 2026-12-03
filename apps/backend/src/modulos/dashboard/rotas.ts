import type { FastifyInstance } from 'fastify';
import type { ResumoDashboard } from '@rauzee/shared';
import { comTempoLimite } from '../../lib/tempo-limite.js';
import { contarAnalisesPorStatus, contarPropostasPorStatus } from '../propostas/repositorio.js';

const LIMITE_FILA_MS = 3_000;

export async function rotasDashboard(app: FastifyInstance): Promise<void> {
  app.get('/api/v1/dashboard/resumo', async (): Promise<ResumoDashboard> => {
    const { db, redis, filaCadastro } = app.deps;

    // Sem Redis, a contagem da fila vira `null` (o painel mostra "Fila indisponível")
    // em vez de segurar a resposta inteira do dashboard.
    const contarFila =
      redis.status === 'ready'
        ? comTempoLimite(filaCadastro.getJobCounts('waiting', 'delayed', 'active', 'failed'), LIMITE_FILA_MS, 'fila').catch(
            () => null,
          )
        : Promise.resolve(null);

    const [propostasPorStatus, analisesPorStatus, contagemFila] = await Promise.all([
      contarPropostasPorStatus(db),
      contarAnalisesPorStatus(db),
      contarFila,
    ]);

    return {
      propostasPorStatus,
      analisesPorStatus,
      fila: contagemFila
        ? {
            aguardando: (contagemFila.waiting ?? 0) + (contagemFila.delayed ?? 0),
            emExecucao: contagemFila.active ?? 0,
            falhas: contagemFila.failed ?? 0,
          }
        : null,
    };
  });
}
