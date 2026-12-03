import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://app.rauzee.com/bancario/processos');
  await page.goto('https://app.rauzee.com/bancario/acessar?to=/bancario/processos');
  await page.getByTestId('email').click();
  await page.getByTestId('email').fill('celizia@habitacionalcf.com.br');
  await page.getByTestId('password').click();
  await page.getByTestId('password').fill('123456');
  await page.getByTestId('submit').click();
  await page.getByRole('button', { name: 'Fechar' }).click();
  await page.getByTestId('btn-create-loan').click();
  await page.getByRole('button', { name: 'Fluxo padrão' }).click();
  await page.getByRole('button', { name: 'ESTEIRA FLUXO BANCO PRIVADO A' }).click();
  await page.getByTestId('cpf-cnpj-input').click();
  await page.getByTestId('cpf-cnpj-input').fill('045.885.011-00');
  await page.getByTestId('btn-start-loan').click();
});