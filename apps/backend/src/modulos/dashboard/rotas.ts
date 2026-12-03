import type { FastifyInstance } from 'fastify';
import type { ResumoDashboard } from '@rauzee/shared';
import { contarAnalisesPorStatus, contarPropostasPorStatus } from '../propostas/repositorio.js';

export async function rotasDashboard(app: FastifyInstance): Promise<void> {
  app.get('/api/v1/dashboard/resumo', async (): Promise<ResumoDashboard> => {
    const [propostasPorStatus, analisesPorStatus, contagemFila] = await Promise.all([
      contarPropostasPorStatus(app.deps.db),
      contarAnalisesPorStatus(app.deps.db),
      app.deps.filaCadastro.getJobCounts('waiting', 'delayed', 'active', 'failed').catch(() => null),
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
