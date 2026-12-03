/**
 * Verifica se o Playwright consegue abrir o Chromium com a configuração do .env.
 * Não acessa a Rauzee nem nenhum site externo.
 *
 *   npm run automacao:verificar-navegador
 */
import { chromium } from 'playwright';
import { ambienteOuEncerrar } from '../config/ambiente.js';
import { opcoesDeLancamento } from '../modulos/automacao-rauzee/navegador.js';

const env = ambienteOuEncerrar('verificação');
const navegador = await chromium.launch(opcoesDeLancamento(env));
try {
  const pagina = await navegador.newPage();
  await pagina.setContent('<title>verificacao</title><p id="ok">Playwright funcionando</p>');
  const texto = await pagina.locator('#ok').textContent();
  console.log(`Chromium ${navegador.version()} — headless=${env.PLAYWRIGHT_HEADLESS} — conteúdo: "${texto}"`);
  console.log('Playwright configurado corretamente.');
} finally {
  await navegador.close();
}
