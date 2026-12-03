import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import type { Ambiente } from '../../config/ambiente.js';
import type { Registrador } from '../../lib/registro.js';
import * as schema from './schema.js';

export function criarBanco(env: Ambiente, registro: Registrador) {
  const pool = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'central-automacao-rauzee',
  });

  // Obrigatório: se o PostgreSQL reiniciar, as conexões ociosas emitem 'error' no pool.
  // Sem este listener o Node encerra o processo inteiro (a API "some" para o frontend).
  // O pool descarta a conexão com problema e abre outra na próxima consulta.
  pool.on('error', (erro: NodeJS.ErrnoException) => {
    registro.warn(
      { servico: 'postgres', codigo: erro.code ?? erro.name },
      'Conexão com o PostgreSQL perdida; será reaberta na próxima consulta.',
    );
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
