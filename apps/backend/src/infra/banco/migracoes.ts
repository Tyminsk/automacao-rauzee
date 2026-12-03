/**
 * Situação das migrações: compara as migrações geradas (drizzle/meta/_journal.json)
 * com as já aplicadas no banco (tabela drizzle.__drizzle_migrations).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type pg from 'pg';

/** Mesmo caminho a partir de src/ (tsx) e de dist/ (produção). */
export const PASTA_MIGRACOES = fileURLToPath(new URL('../../../drizzle', import.meta.url));

export interface SituacaoMigracoes {
  esperadas: number;
  aplicadas: number;
  pendentes: number;
}

let esperadasCache: number | undefined;

function contarMigracoesEsperadas(): number {
  if (esperadasCache === undefined) {
    const diario = JSON.parse(readFileSync(join(PASTA_MIGRACOES, 'meta', '_journal.json'), 'utf8')) as {
      entries: unknown[];
    };
    esperadasCache = diario.entries.length;
  }
  return esperadasCache;
}

export async function situacaoMigracoes(pool: pg.Pool): Promise<SituacaoMigracoes> {
  const esperadas = contarMigracoesEsperadas();
  // Duas consultas separadas: numa única, o PostgreSQL valida a tabela mesmo sem executá-la
  // e falha quando ela ainda não existe (banco recém-criado, nenhuma migração aplicada).
  const controle = await pool.query<{ existe: boolean }>(
    `select to_regclass('drizzle.__drizzle_migrations') is not null as existe`,
  );
  let aplicadas = 0;
  if (controle.rows[0]?.existe) {
    const contagem = await pool.query<{ total: number }>('select count(*)::int as total from drizzle.__drizzle_migrations');
    aplicadas = contagem.rows[0]?.total ?? 0;
  }
  return { esperadas, aplicadas, pendentes: Math.max(0, esperadas - aplicadas) };
}
