/**
 * Verificação MANUAL do login na Rauzee (somente login — não cria propostas).
 * Usa RAUZEE_EMAIL / RAUZEE_PASSWORD do .env. Recomenda-se PLAYWRIGHT_HEADLESS=false.
 *
 *   npm run automacao:verificar-login
 */
import { ambienteOuEncerrar } from '../config/ambiente.js';
import { abrirNavegador, salvarCapturaDiagnostico } from '../modulos/automacao-rauzee/navegador.js';
import { credenciaisDoAmbiente, fazerLogin } from '../modulos/automacao-rauzee/sessao.js';

const env = ambienteOuEncerrar('verificação');
const credenciais = credenciaisDoAmbiente(env);
const sessao = await abrirNavegador(env);

try {
  console.log(`Acessando ${env.RAUZEE_URL} ...`);
  await fazerLogin(sessao.pagina, credenciais);
  console.log('Login realizado. Tela atual:', new URL(sessao.pagina.url()).pathname);
} catch (erro) {
  const captura = await salvarCapturaDiagnostico(env, sessao.pagina, 'falha-login').catch(() => null);
  console.error('Falha no login:', (erro as Error).message);
  if (captura) console.error('Captura de diagnóstico salva em:', captura);
  process.exitCode = 1;
} finally {
  await sessao.fechar();
}
