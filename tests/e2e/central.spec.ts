import { expect, test } from '@playwright/test';

const SECOES = [
  { menu: 'Dashboard', titulo: 'Dashboard', caminho: '/' },
  { menu: 'Nova proposta', titulo: 'Nova proposta', caminho: '/propostas/nova' },
  { menu: 'Importação de documentos', titulo: 'Importação de documentos', caminho: '/documentos/importacao' },
  { menu: 'Histórico de propostas', titulo: 'Histórico de propostas', caminho: '/propostas/historico' },
  { menu: 'Configurações', titulo: 'Configurações', caminho: '/configuracoes' },
];

test('exibe a Central de Automação com o menu completo', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Central de Automação/);
  const menu = page.getByRole('complementary', { name: 'Menu principal' });
  await expect(menu.getByText('Central de Automação')).toBeVisible();
  for (const secao of SECOES) {
    await expect(menu.getByRole('link', { name: secao.menu })).toBeVisible();
  }
});

test('navega entre as seções pelo menu lateral', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('complementary', { name: 'Menu principal' });
  for (const secao of SECOES) {
    await menu.getByRole('link', { name: secao.menu }).click();
    await expect(page).toHaveURL(secao.caminho);
    await expect(page.getByRole('heading', { level: 1, name: secao.titulo })).toBeVisible();
  }
});

test('mostra o fluxo com aprovação humana obrigatória no dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Conferência humana')).toBeVisible();
  await expect(page.getByText('Obrigatória', { exact: true })).toBeVisible();
});
