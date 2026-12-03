import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import type { Ambiente } from '../../config/ambiente.js';
import * as schema from './schema.js';

export function criarBanco(env: Ambiente) {
  const pool = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'central-automacao-rauzee',
  });
  const db = drizzle({ client: pool, schema, casing: 'snake_case' });
  return { db, pool };
}

export type Banco = ReturnType<typeof criarBanco>['db'];

export async function bancoDisponivel(pool: pg.Pool): Promise<boolean> {
  try {
    await pool.query('select 1');
    return true;
  } catch {
    return false;
  }
}
