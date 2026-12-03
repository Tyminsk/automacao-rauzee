/**
 * REFERÊNCIA — NÃO EXECUTAR.
 *
 * Gravação original feita com `playwright codegen` no sistema da Rauzee.
 * Serve apenas como fonte dos seletores reais usados em
 * `src/modulos/automacao-rauzee/seletores.ts`.
 *
 * Saneamento aplicado (03/12/2026):
 *  - e-mail e senha que estavam em texto puro foram substituídos por variáveis de ambiente;
 *  - o CPF digitado na gravação foi substituído por variável de ambiente.
 *
 * ATENÇÃO: os passos finais (preencher CPF + `btn-start-loan`) INICIAM um processo
 * real na Rauzee. Esse fluxo só pode rodar pelo worker, após aprovação humana.
 *
 * Este arquivo fica fora do `tsconfig` e do `testDir` do Playwright de propósito.
 */
import { test } from '@playwright/test';

test.skip('referência: gravação do fluxo de criação de proposta', async ({ page }) => {
  await page.goto('https://app.rauzee.com/bancario/processos');
  await page.goto('https://app.rauzee.com/bancario/acessar?to=/bancario/processos');
  await page.getByTestId('email').click();
  await page.getByTestId('email').fill(process.env.RAUZEE_EMAIL ?? '');
  await page.getByTestId('password').click();
  await page.getByTestId('password').fill(process.env.RAUZEE_PASSWORD ?? '');
  await page.getByTestId('submit').click();
  await page.getByRole('button', { name: 'Fechar' }).click();
  await page.getByTestId('btn-create-loan').click();
  await page.getByRole('button', { name: 'Fluxo padrão' }).click();
  await page.getByRole('button', { name: 'ESTEIRA FLUXO BANCO PRIVADO A' }).click();
  await page.getByTestId('cpf-cnpj-input').click();
  await page.getByTestId('cpf-cnpj-input').fill(process.env.CPF_TESTE ?? '');
  await page.getByTestId('btn-start-loan').click();
});
