import { count, desc, eq, inArray } from 'drizzle-orm';
import type { Paginado, PropostaResumo, StatusAnaliseBancaria, StatusProposta } from '@rauzee/shared';
import { STATUS_ANALISE_BANCARIA, STATUS_PROPOSTA } from '@rauzee/shared';
import type { Banco } from '../../infra/banco/cliente.js';
import { analisesBancarias, clientes, propostas } from '../../infra/banco/schema.js';

export async function listarPropostas(db: Banco, pagina: number, limite: number): Promise<Paginado<PropostaResumo>> {
  const [linhas, totais] = await Promise.all([
    db
      .select({
        id: propostas.id,
        status: propostas.status,
        clienteNome: clientes.nome,
        cpfMascarado: clientes.cpfMascarado,
        criadaEm: propostas.criadoEm,
        atualizadaEm: propostas.atualizadoEm,
      })
      .from(propostas)
      .leftJoin(clientes, eq(propostas.clienteId, clientes.id))
      .orderBy(desc(propostas.atualizadoEm))
      .limit(limite)
      .offset((pagina - 1) * limite),
    db.select({ total: count() }).from(propostas),
  ]);

  const ids = linhas.map((linha) => linha.id);
  const analises = ids.length
    ? await db
        .select({ propostaId: analisesBancarias.propostaId, banco: analisesBancarias.banco, status: analisesBancarias.status })
        .from(analisesBancarias)
        .where(inArray(analisesBancarias.propostaId, ids))
        .orderBy(analisesBancarias.banco)
    : [];

  return {
    itens: linhas.map((linha) => ({
      id: linha.id,
      status: linha.status,
      clienteNome: linha.clienteNome,
      cpfMascarado: linha.cpfMascarado,
      analises: analises
        .filter((analise) => analise.propostaId === linha.id)
        .map(({ banco, status }) => ({ banco, status })),
      criadaEm: linha.criadaEm.toISOString(),
      atualizadaEm: linha.atualizadaEm.toISOString(),
    })),
    total: totais[0]?.total ?? 0,
    pagina,
    limite,
  };
}

export async function contarPropostasPorStatus(db: Banco): Promise<Record<StatusProposta, number>> {
  const linhas = await db.select({ status: propostas.status, total: count() }).from(propostas).groupBy(propostas.status);
  const resultado = Object.fromEntries(STATUS_PROPOSTA.map((status) => [status, 0])) as Record<StatusProposta, number>;
  for (const linha of linhas) resultado[linha.status] = linha.total;
  return resultado;
}

export async function contarAnalisesPorStatus(db: Banco): Promise<Record<StatusAnaliseBancaria, number>> {
  const linhas = await db
    .select({ status: analisesBancarias.status, total: count() })
    .from(analisesBancarias)
    .groupBy(analisesBancarias.status);
  const resultado = Object.fromEntries(STATUS_ANALISE_BANCARIA.map((status) => [status, 0])) as Record<
    StatusAnaliseBancaria,
    number
  >;
  for (const linha of linhas) resultado[linha.status] = linha.total;
  return resultado;
}
