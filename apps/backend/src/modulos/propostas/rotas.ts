import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Paginado, PropostaResumo } from '@rauzee/shared';
import { listarPropostas } from './repositorio.js';

const consultaListagem = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  limite: z.coerce.number().int().min(1).max(100).default(20),
});

export async function rotasPropostas(app: FastifyInstance): Promise<void> {
  app.get('/api/v1/propostas', async (requisicao): Promise<Paginado<PropostaResumo>> => {
    const { pagina, limite } = consultaListagem.parse(requisicao.query);
    return listarPropostas(app.deps.db, pagina, limite);
  });

  // Etapas futuras (não implementadas nesta fase):
  //  POST /api/v1/propostas                 -> criar rascunho
  //  PUT  /api/v1/propostas/:id/conferencia -> salvar dados conferidos
  //  POST /api/v1/propostas/:id/aprovacao   -> aprovação humana (registra aprovador)
  //  POST /api/v1/propostas/:id/cadastro    -> enfileirar cadastro (somente se aprovada)
}
