/**
 * Configuração centralizada do Playwright para a automação da Rauzee.
 */
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, type Browser, type BrowserContext, type LaunchOptions, type Page } from 'playwright';
import type { Ambiente } from '../../config/ambiente.js';

export interface SessaoNavegador {
  navegador: Browser;
  contexto: BrowserContext;
  pagina: Page;
  fechar: () => Promise<void>;
}

export function opcoesDeLancamento(env: Ambiente): LaunchOptions {
  const opcoes: LaunchOptions = {
    headless: env.PLAYWRIGHT_HEADLESS,
    slowMo: env.PLAYWRIGHT_SLOWMO_MS,
  };
  if (env.PLAYWRIGHT_EXECUTABLE_PATH) opcoes.executablePath = env.PLAYWRIGHT_EXECUTABLE_PATH;
  return opcoes;
}

export async function abrirNavegador(env: Ambiente): Promise<SessaoNavegador> {
  const navegador = await chromium.launch(opcoesDeLancamento(env));
  const contexto = await navegador.newContext({
    baseURL: env.RAUZEE_URL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: { width: 1440, height: 900 },
  });
  contexto.setDefaultTimeout(env.PLAYWRIGHT_TIMEOUT_MS);
  contexto.setDefaultNavigationTimeout(env.PLAYWRIGHT_TIMEOUT_MS);
  const pagina = await contexto.newPage();

  return {
    navegador,
    contexto,
    pagina,
    fechar: async () => {
      await contexto.close().catch(() => undefined);
      await navegador.close().catch(() => undefined);
    },
  };
}

/**
 * Salva uma captura de tela para diagnóstico de falhas.
 * As capturas podem conter dados pessoais: ficam em ARMAZENAMENTO_DIR/diagnosticos
 * (fora do git) e não devem ser compartilhadas fora da equipe autorizada.
 */
export async function salvarCapturaDiagnostico(env: Ambiente, pagina: Page, identificador: string): Promise<string> {
  const pasta = resolve(env.ARMAZENAMENTO_DIR, 'diagnosticos');
  await mkdir(pasta, { recursive: true, mode: 0o700 });
  const arquivo = resolve(pasta, `${identificador}-${Date.now()}.png`);
  await pagina.screenshot({ path: arquivo, fullPage: true });
  return arquivo;
}
