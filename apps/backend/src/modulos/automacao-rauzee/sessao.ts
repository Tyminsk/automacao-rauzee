/**
 * Login na Rauzee com os seletores capturados no sistema real.
 * Não cria nem altera nada: apenas autentica e confirma a chegada à tela de processos.
 */
import type { Page } from 'playwright';
import { CAMINHOS_RAUZEE, PADRAO_URL_POS_LOGIN, SELETORES_RAUZEE } from './seletores.js';

export interface CredenciaisRauzee {
  email: string;
  senha: string;
}

export class ErroCredenciaisAusentes extends Error {
  constructor() {
    super('Credenciais da Rauzee não configuradas (RAUZEE_EMAIL / RAUZEE_PASSWORD).');
    this.name = 'ErroCredenciaisAusentes';
  }
}

export function credenciaisDoAmbiente(env: { RAUZEE_EMAIL?: string | undefined; RAUZEE_PASSWORD?: string | undefined }): CredenciaisRauzee {
  if (!env.RAUZEE_EMAIL || !env.RAUZEE_PASSWORD) throw new ErroCredenciaisAusentes();
  return { email: env.RAUZEE_EMAIL, senha: env.RAUZEE_PASSWORD };
}

export async function fazerLogin(pagina: Page, credenciais: CredenciaisRauzee): Promise<void> {
  const { login, modalAviso } = SELETORES_RAUZEE;

  await pagina.goto(CAMINHOS_RAUZEE.login);
  await pagina.getByTestId(login.email.testId).fill(credenciais.email);
  await pagina.getByTestId(login.senha.testId).fill(credenciais.senha);
  await pagina.getByTestId(login.entrar.testId).click();
  await pagina.waitForURL(PADRAO_URL_POS_LOGIN);

  // O modal de aviso pós-login nem sempre aparece.
  const fechar = pagina.getByRole(modalAviso.fechar.papel, { name: modalAviso.fechar.nome });
  if (await fechar.isVisible().catch(() => false)) {
    await fechar.click();
  }
}
