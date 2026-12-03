/**
 * Aplica as migrações SQL geradas em ./drizzle (npm run db:migrar).
 */
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { ambienteOuEncerrar } from '../../config/ambiente.js';
import { criarRegistrador } from '../../lib/registro.js';
import { criarBanco } from './cliente.js';
import { PASTA_MIGRACOES } from './migracoes.js';

const env = ambienteOuEncerrar('migração');
const registro = criarRegistrador(env, 'migracao');
const { db, pool } = criarBanco(env, registro);

try {
  registro.info({ pastaMigracoes: PASTA_MIGRACOES }, 'Aplicando migrações...');
  await migrate(db, { migrationsFolder: PASTA_MIGRACOES });
  registro.info('Migrações aplicadas com sucesso.');
} catch (erro) {
  registro.error({ err: erro }, 'Falha ao aplicar migrações. O PostgreSQL está no ar? (npm run infra:subir)');
  process.exitCode = 1;
} finally {
  await pool.end();
}
