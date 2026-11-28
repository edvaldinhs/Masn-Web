import { expect, test } from '@playwright/test';

/**
 * Exemplo de E2E — OPCIONAL neste ambiente.
 * Instale o browser com `npx playwright install chromium` e rode `npm run e2e`.
 * Para o fluxo completo de contribuição, mantenha a API em localhost:3001.
 */
test('mapa e página sobre funcionam em qualquer viewport', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: /Pular para o conteúdo principal/ })).toBeAttached();
  await expect(page.getByRole('heading', { name: 'Como ler o mapa' })).toBeVisible();
  for (const status of ['Possui', 'Não possui', 'Não confirmado', 'Incerto']) {
    await expect(page.getByText(status, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByRole('combobox', { name: 'Filtrar por categoria' })).toBeVisible();

  await page.getByRole('link', { name: 'Sobre' }).click();
  await expect(page.getByRole('heading', { name: 'Sobre o Masn' })).toBeVisible();
  await expect(page.getByText(/Não pedimos e-mail/)).toBeVisible();
});

test('o login demo aparece quando VITE_DEV_AUTH=true', async ({ page }) => {
  await page.goto('/contribuir');
  await expect(page.getByRole('heading', { name: 'Contribuir com um local' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar como demo' })).toBeVisible({
    timeout: 15_000,
  });
});
