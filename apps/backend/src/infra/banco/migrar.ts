/**
 * Aplica as migrações SQL geradas em ./drizzle (npm run db:migrar).
 */
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { ambiente } from '../../config/ambiente.js';
import { criarRegistrador } from '../../lib/registro.js';
import { criarBanco } from './cliente.js';

const env = ambiente();
const registro = criarRegistrador(env, 'migracao');
const { db, pool } = criarBanco(env);
const pastaMigracoes = fileURLToPath(new URL('../../../drizzle', import.meta.url));

try {
  registro.info({ pastaMigracoes }, 'Aplicando migrações...');
  await migrate(db, { migrationsFolder: pastaMigracoes });
  registro.info('Migrações aplicadas com sucesso.');
} catch (erro) {
  registro.error({ err: erro }, 'Falha ao aplicar migrações.');
  process.exitCode = 1;
} finally {
  await pool.end();
}
