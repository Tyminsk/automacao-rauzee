/**
 * Schema do PostgreSQL (Drizzle ORM). Nomes de colunas em snake_case no banco.
 *
 * Regras refletidas no schema:
 *  - CPF nunca é salvo em texto puro: `cpf_cifrado` (AES-GCM) + `cpf_indice` (HMAC) + `cpf_mascarado`.
 *  - Cada banco tem sua própria análise (aprovado/recusado/pendente), única por proposta.
 *  - Proposta aprovada/em cadastro/cadastrada EXIGE aprovador e data de aprovação (CHECK).
 *  - Toda operação relevante gera linha em `historico_operacoes`.
 */
import { sql } from 'drizzle-orm';
import {
  bigserial,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  NIVEL_OPERACAO,
  ORIGEM_DADO,
  STATUS_ANALISE_BANCARIA,
  STATUS_EXECUCAO_AUTOMACAO,
  STATUS_PROPOSTA,
} from '@rauzee/shared';

export const statusPropostaEnum = pgEnum('status_proposta', STATUS_PROPOSTA);
export const statusAnaliseBancariaEnum = pgEnum('status_analise_bancaria', STATUS_ANALISE_BANCARIA);
export const statusExecucaoAutomacaoEnum = pgEnum('status_execucao_automacao', STATUS_EXECUCAO_AUTOMACAO);
export const origemDadoEnum = pgEnum('origem_dado', ORIGEM_DADO);
export const nivelOperacaoEnum = pgEnum('nivel_operacao', NIVEL_OPERACAO);

const carimbosDeTempo = {
  criadoEm: timestamp({ withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const clientes = pgTable(
  'clientes',
  {
    id: uuid().primaryKey().defaultRandom(),
    nome: text().notNull(),
    cpfCifrado: text().notNull(),
    cpfIndice: varchar({ length: 64 }).notNull(),
    cpfMascarado: varchar({ length: 14 }).notNull(),
    ...carimbosDeTempo,
  },
  (tabela) => [uniqueIndex('clientes_cpf_indice_uq').on(tabela.cpfIndice)],
);

export const propostas = pgTable(
  'propostas',
  {
    id: uuid().primaryKey().defaultRandom(),
    clienteId: uuid().references(() => clientes.id, { onDelete: 'restrict' }),
    status: statusPropostaEnum().notNull().default('rascunho'),
    valorSolicitado: numeric({ precision: 14, scale: 2 }),
    observacoes: text(),
    aprovadaPor: text(),
    aprovadaEm: timestamp({ withTimezone: true }),
    /** Identificador do processo na Rauzee, lido da tela após o cadastro (nunca inventado). */
    rauzeeReferencia: text(),
    ...carimbosDeTempo,
  },
  (tabela) => [
    index('propostas_status_idx').on(tabela.status),
    index('propostas_cliente_idx').on(tabela.clienteId),
    check(
      'propostas_aprovacao_humana_obrigatoria',
      sql`${tabela.status} NOT IN ('aprovada', 'em_cadastro', 'cadastrada') OR (${tabela.aprovadaPor} IS NOT NULL AND ${tabela.aprovadaEm} IS NOT NULL)`,
    ),
  ],
);

export const analisesBancarias = pgTable(
  'analises_bancarias',
  {
    id: uuid().primaryKey().defaultRandom(),
    propostaId: uuid()
      .notNull()
      .references(() => propostas.id, { onDelete: 'cascade' }),
    banco: text().notNull(),
    status: statusAnaliseBancariaEnum().notNull().default('pendente'),
    observacao: text(),
    origem: origemDadoEnum().notNull(),
    conferidoPor: text(),
    conferidoEm: timestamp({ withTimezone: true }),
    ...carimbosDeTempo,
  },
  (tabela) => [uniqueIndex('analises_bancarias_proposta_banco_uq').on(tabela.propostaId, tabela.banco)],
);

export const documentos = pgTable(
  'documentos',
  {
    id: uuid().primaryKey().defaultRandom(),
    propostaId: uuid().references(() => propostas.id, { onDelete: 'set null' }),
    nomeOriginal: text().notNull(),
    tipoMime: text().notNull(),
    tamanhoBytes: integer().notNull(),
    sha256: varchar({ length: 64 }).notNull(),
    caminhoArmazenamento: text().notNull(),
    criadoEm: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index('documentos_proposta_idx').on(tabela.propostaId)],
);

export const execucoesAutomacao = pgTable(
  'execucoes_automacao',
  {
    id: uuid().primaryKey().defaultRandom(),
    propostaId: uuid()
      .notNull()
      .references(() => propostas.id, { onDelete: 'cascade' }),
    jobId: text().notNull(),
    status: statusExecucaoAutomacaoEnum().notNull().default('enfileirada'),
    tentativa: integer().notNull().default(1),
    erro: text(),
    iniciadaEm: timestamp({ withTimezone: true }),
    finalizadaEm: timestamp({ withTimezone: true }),
    criadoEm: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index('execucoes_automacao_proposta_idx').on(tabela.propostaId)],
);

/** Trilha de auditoria. `detalhes` NUNCA deve conter dados pessoais em claro. */
export const historicoOperacoes = pgTable(
  'historico_operacoes',
  {
    id: bigserial({ mode: 'number' }).primaryKey(),
    propostaId: uuid().references(() => propostas.id, { onDelete: 'set null' }),
    tipo: text().notNull(),
    nivel: nivelOperacaoEnum().notNull().default('info'),
    mensagem: text().notNull(),
    detalhes: jsonb().$type<Record<string, unknown>>(),
    ator: text().notNull(),
    criadoEm: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [
    index('historico_operacoes_proposta_idx').on(tabela.propostaId),
    index('historico_operacoes_criado_idx').on(tabela.criadoEm),
  ],
);
