CREATE TYPE "public"."nivel_operacao" AS ENUM('info', 'aviso', 'erro');--> statement-breakpoint
CREATE TYPE "public"."origem_dado" AS ENUM('extracao_ia', 'manual');--> statement-breakpoint
CREATE TYPE "public"."status_analise_bancaria" AS ENUM('aprovado', 'recusado', 'pendente');--> statement-breakpoint
CREATE TYPE "public"."status_execucao_automacao" AS ENUM('enfileirada', 'em_execucao', 'concluida', 'falhou');--> statement-breakpoint
CREATE TYPE "public"."status_proposta" AS ENUM('rascunho', 'aguardando_conferencia', 'aprovada', 'em_cadastro', 'cadastrada', 'erro', 'cancelada');--> statement-breakpoint
CREATE TABLE "analises_bancarias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proposta_id" uuid NOT NULL,
	"banco" text NOT NULL,
	"status" "status_analise_bancaria" DEFAULT 'pendente' NOT NULL,
	"observacao" text,
	"origem" "origem_dado" NOT NULL,
	"conferido_por" text,
	"conferido_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "clientes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"cpf_cifrado" text NOT NULL,
	"cpf_indice" varchar(64) NOT NULL,
	"cpf_mascarado" varchar(14) NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proposta_id" uuid,
	"nome_original" text NOT NULL,
	"tipo_mime" text NOT NULL,
	"tamanho_bytes" integer NOT NULL,
	"sha256" varchar(64) NOT NULL,
	"caminho_armazenamento" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "execucoes_automacao" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proposta_id" uuid NOT NULL,
	"job_id" text NOT NULL,
	"status" "status_execucao_automacao" DEFAULT 'enfileirada' NOT NULL,
	"tentativa" integer DEFAULT 1 NOT NULL,
	"erro" text,
	"iniciada_em" timestamp with time zone,
	"finalizada_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "historico_operacoes" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"proposta_id" uuid,
	"tipo" text NOT NULL,
	"nivel" "nivel_operacao" DEFAULT 'info' NOT NULL,
	"mensagem" text NOT NULL,
	"detalhes" jsonb,
	"ator" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "propostas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cliente_id" uuid,
	"status" "status_proposta" DEFAULT 'rascunho' NOT NULL,
	"valor_solicitado" numeric(14, 2),
	"observacoes" text,
	"aprovada_por" text,
	"aprovada_em" timestamp with time zone,
	"rauzee_referencia" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "propostas_aprovacao_humana_obrigatoria" CHECK ("propostas"."status" NOT IN ('aprovada', 'em_cadastro', 'cadastrada') OR ("propostas"."aprovada_por" IS NOT NULL AND "propostas"."aprovada_em" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "analises_bancarias" ADD CONSTRAINT "analises_bancarias_proposta_id_propostas_id_fk" FOREIGN KEY ("proposta_id") REFERENCES "public"."propostas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_proposta_id_propostas_id_fk" FOREIGN KEY ("proposta_id") REFERENCES "public"."propostas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "execucoes_automacao" ADD CONSTRAINT "execucoes_automacao_proposta_id_propostas_id_fk" FOREIGN KEY ("proposta_id") REFERENCES "public"."propostas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historico_operacoes" ADD CONSTRAINT "historico_operacoes_proposta_id_propostas_id_fk" FOREIGN KEY ("proposta_id") REFERENCES "public"."propostas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propostas" ADD CONSTRAINT "propostas_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "analises_bancarias_proposta_banco_uq" ON "analises_bancarias" USING btree ("proposta_id","banco");--> statement-breakpoint
CREATE UNIQUE INDEX "clientes_cpf_indice_uq" ON "clientes" USING btree ("cpf_indice");--> statement-breakpoint
CREATE INDEX "documentos_proposta_idx" ON "documentos" USING btree ("proposta_id");--> statement-breakpoint
CREATE INDEX "execucoes_automacao_proposta_idx" ON "execucoes_automacao" USING btree ("proposta_id");--> statement-breakpoint
CREATE INDEX "historico_operacoes_proposta_idx" ON "historico_operacoes" USING btree ("proposta_id");--> statement-breakpoint
CREATE INDEX "historico_operacoes_criado_idx" ON "historico_operacoes" USING btree ("criado_em");--> statement-breakpoint
CREATE INDEX "propostas_status_idx" ON "propostas" USING btree ("status");--> statement-breakpoint
CREATE INDEX "propostas_cliente_idx" ON "propostas" USING btree ("cliente_id");