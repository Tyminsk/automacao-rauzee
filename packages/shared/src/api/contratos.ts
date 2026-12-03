/**
 * Formatos de resposta da API consumidos pelo frontend.
 * Dados pessoais só trafegam mascarados (ex.: `cpfMascarado`).
 */
import type { StatusAnaliseBancaria, StatusProposta } from '../dominio/status.js';

export type EstadoServico = 'operacional' | 'indisponivel';

export interface RespostaSaude {
  status: EstadoServico;
  versao: string;
  ambiente: string;
  verificadoEm: string;
  servicos: {
    api: EstadoServico;
    /** `indisponivel` se não conecta OU se há migrações pendentes. */
    postgres: EstadoServico;
    /** Migrações ainda não aplicadas (`null` quando o banco não respondeu). */
    migracoesPendentes: number | null;
    redis: EstadoServico;
    /** Quantidade de workers de automação conectados à fila de cadastro. */
    workersAutomacao: number | null;
  };
}

export interface ResumoDashboard {
  propostasPorStatus: Record<StatusProposta, number>;
  analisesPorStatus: Record<StatusAnaliseBancaria, number>;
  fila: {
    aguardando: number;
    emExecucao: number;
    falhas: number;
  } | null;
}

export interface AnaliseBancariaResumo {
  banco: string;
  status: StatusAnaliseBancaria;
}

export interface PropostaResumo {
  id: string;
  status: StatusProposta;
  clienteNome: string | null;
  cpfMascarado: string | null;
  analises: AnaliseBancariaResumo[];
  criadaEm: string;
  atualizadaEm: string;
}

export interface Paginado<T> {
  itens: T[];
  total: number;
  pagina: number;
  limite: number;
}

export interface ConfiguracoesPublicas {
  ambiente: string;
  rauzee: {
    url: string;
    credenciaisConfiguradas: boolean;
  };
  automacao: {
    headless: boolean;
    timeoutMs: number;
    aprovacaoHumanaObrigatoria: true;
  };
  filas: {
    cadastro: string;
    extracao: string;
  };
  protecaoDados: {
    criptografiaCpf: string;
    mascaramentoLogs: boolean;
  };
}

export interface RespostaErro {
  erro: string;
  codigo: string;
  requisicaoId?: string;
}
