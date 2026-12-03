/**
 * Registro do histórico de operações (trilha de auditoria).
 * Use para toda ação relevante: criação, conferência, aprovação, execução e erros.
 * NUNCA passe CPF, nome completo, documentos ou credenciais em `detalhes`.
 */
import type { NivelOperacao } from '@rauzee/shared';
import type { Banco } from '../../infra/banco/cliente.js';
import { historicoOperacoes } from '../../infra/banco/schema.js';

export interface NovaOperacao {
  tipo: string;
  mensagem: string;
  ator: string;
  nivel?: NivelOperacao;
  propostaId?: string | null;
  detalhes?: Record<string, unknown>;
}

export async function registrarOperacao(db: Banco, operacao: NovaOperacao): Promise<void> {
  await db.insert(historicoOperacoes).values({
    tipo: operacao.tipo,
    mensagem: operacao.mensagem,
    ator: operacao.ator,
    nivel: operacao.nivel ?? 'info',
    propostaId: operacao.propostaId ?? null,
    detalhes: operacao.detalhes ?? null,
  });
}
