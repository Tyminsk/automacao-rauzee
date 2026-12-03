/**
 * Status do domínio. Os valores são persistidos no banco (enums do PostgreSQL)
 * e trafegam na API — alterar um valor exige migração.
 */

/** Resultado da análise de crédito de UM banco. Cada banco é independente. */
export const STATUS_ANALISE_BANCARIA = ['aprovado', 'recusado', 'pendente'] as const;
export type StatusAnaliseBancaria = (typeof STATUS_ANALISE_BANCARIA)[number];

/**
 * Ciclo de vida da proposta dentro da Central.
 * Só `aprovada` (com aprovador registrado) permite enfileirar o cadastro na Rauzee.
 */
export const STATUS_PROPOSTA = [
  'rascunho',
  'aguardando_conferencia',
  'aprovada',
  'em_cadastro',
  'cadastrada',
  'erro',
  'cancelada',
] as const;
export type StatusProposta = (typeof STATUS_PROPOSTA)[number];

/** Status que exigem aprovação humana registrada (aprovador + data). */
export const STATUS_QUE_EXIGEM_APROVACAO: readonly StatusProposta[] = [
  'aprovada',
  'em_cadastro',
  'cadastrada',
];

/** Execução de um job de automação (Playwright) para uma proposta. */
export const STATUS_EXECUCAO_AUTOMACAO = ['enfileirada', 'em_execucao', 'concluida', 'falhou'] as const;
export type StatusExecucaoAutomacao = (typeof STATUS_EXECUCAO_AUTOMACAO)[number];

/** De onde veio um dado: extração por IA (precisa de conferência) ou digitação manual. */
export const ORIGEM_DADO = ['extracao_ia', 'manual'] as const;
export type OrigemDado = (typeof ORIGEM_DADO)[number];

/** Nível de um registro no histórico de operações. */
export const NIVEL_OPERACAO = ['info', 'aviso', 'erro'] as const;
export type NivelOperacao = (typeof NIVEL_OPERACAO)[number];

export const ROTULO_STATUS_ANALISE: Record<StatusAnaliseBancaria, string> = {
  aprovado: 'Aprovado',
  recusado: 'Recusado',
  pendente: 'Pendente',
};

export const ROTULO_STATUS_PROPOSTA: Record<StatusProposta, string> = {
  rascunho: 'Rascunho',
  aguardando_conferencia: 'Aguardando conferência',
  aprovada: 'Aprovada para cadastro',
  em_cadastro: 'Em cadastro',
  cadastrada: 'Cadastrada na Rauzee',
  erro: 'Com erro',
  cancelada: 'Cancelada',
};
