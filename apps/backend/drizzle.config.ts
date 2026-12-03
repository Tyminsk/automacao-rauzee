import { defineConfig } from 'drizzle-kit';

// `drizzle-kit generate` só lê o schema e gera SQL em ./drizzle — não conecta no banco.
// A aplicação das migrações é feita por `npm run db:migrar` (src/infra/banco/migrar.ts).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/infra/banco/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
  strict: true,
  verbose: true,
});
