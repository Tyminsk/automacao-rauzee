/**
 * Contrato das filas BullMQ. Os payloads carregam SOMENTE identificadores —
 * nunca CPF, nome, documentos ou credenciais (o Redis não é cifrado).
 */

export const FILAS = {
  cadastroRauzee: 'cadastro-rauzee',
  extracaoDocumentos: 'extracao-documentos',
} as const;

export type NomeFila = (typeof FILAS)[keyof typeof FILAS];

export interface JobCadastroRauzee {
  propostaId: string;
  /** Quem solicitou a execução (usuário que aprovou a proposta). */
  solicitadoPor: string;
}

export interface JobExtracaoDocumentos {
  propostaId: string;
  documentoIds: string[];
}
