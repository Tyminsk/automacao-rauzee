/**
 * Carrega e valida as variáveis de ambiente. Segredos (senhas, chaves) NUNCA
 * ficam no código: vêm do `.env` (desenvolvimento) ou do ambiente do servidor.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

function carregarArquivoEnv(): void {
  // Procura o .env na pasta atual e na raiz do monorepo (apps/backend -> ../../).
  const candidatos = [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')];
  const arquivo = candidatos.find((caminho) => existsSync(caminho));
  // Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
  if (arquivo) process.loadEnvFile(arquivo);
}

const booleano = z
  .enum(['true', 'false', '1', '0'])
  .transform((valor) => valor === 'true' || valor === '1');

const textoOpcional = z
  .string()
  .optional()
  .transform((valor) => (valor && valor.trim() !== '' ? valor.trim() : undefined));

const esquema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_NIVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  API_HOST: z.string().default('127.0.0.1'),
  API_PORTA: z.coerce.number().int().positive().default(3333),
  WEB_ORIGEM: z.string().default('http://localhost:5173'),

  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'DATABASE_URL deve ser uma URL postgres://' }),
  REDIS_URL: z.url({ protocol: /^rediss?$/, error: 'REDIS_URL deve ser uma URL redis://' }),

  DADOS_PESSOAIS_CHAVE: z
    .string({ error: 'DADOS_PESSOAIS_CHAVE é obrigatória (gere com: openssl rand -base64 32)' })
    .refine((valor) => Buffer.from(valor, 'base64').length === 32, {
      error: 'DADOS_PESSOAIS_CHAVE deve ter 32 bytes em base64 (gere com: openssl rand -base64 32)',
    }),
  ARMAZENAMENTO_DIR: z.string().default('./storage'),

  RAUZEE_URL: z.url().default('https://app.rauzee.com'),
  RAUZEE_EMAIL: textoOpcional,
  RAUZEE_PASSWORD: textoOpcional,

  PLAYWRIGHT_HEADLESS: booleano.default(true),
  PLAYWRIGHT_SLOWMO_MS: z.coerce.number().int().min(0).default(0),
  PLAYWRIGHT_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  PLAYWRIGHT_EXECUTABLE_PATH: textoOpcional,
});

export type Ambiente = z.infer<typeof esquema>;

let cache: Ambiente | undefined;

export function ambiente(): Ambiente {
  if (cache) return cache;
  carregarArquivoEnv();
  const resultado = esquema.safeParse(process.env);
  if (!resultado.success) {
    // Mostra apenas o nome da variável e o problema — nunca o valor recebido.
    const problemas = resultado.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Configuração inválida. Revise o arquivo .env:\n${problemas}`);
  }
  cache = resultado.data;
  return cache;
}

export const VERSAO_APLICACAO = '0.1.0';
