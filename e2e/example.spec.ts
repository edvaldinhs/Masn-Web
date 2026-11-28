import { expect, test, type Page } from '@playwright/test';

/**
 * E2E é OPCIONAL neste ambiente (sem browser headless no Termux).
 * Instale o Chromium com `npx playwright install chromium` e rode `npm run e2e`.
 * O Playwright sobe o stub determinístico `scripts/e2e-api.mjs` em :3001 e o Vite em :5173.
 */
const STUB_URL = 'http://127.0.0.1:3001';
const UPLOAD_TOKEN = 'e2e-upload-token';
const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64',
);

interface StubState {
  consent: Array<{ version: string; accepted: boolean }>;
  contributions: Array<{
    type: string;
    placeId?: string;
    body: { name?: string; criteria?: Array<{ key: string; status: string; evidenceKey?: string }> };
  }>;
  uploads: Array<{ token?: string; cookies: string; key: string }>;
}

test.beforeEach(async ({ page }) => {
  // Nenhum tile externo: o mapa precisa ser determinístico e funcionar offline.
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: TRANSPARENT_PNG }),
  );
  await page.route('https://accounts.google.com/gsi/client', (route) => route.abort());
});

async function stubState(page: Page): Promise<StubState> {
  const response = await page.request.get(`${STUB_URL}/__stub/state`);
  expect(response.ok()).toBeTruthy();
  return response.json();
}

/** Header some no mobile; a bottom nav e o header não podem ser clicados às cegas. */
async function clickVisibleLink(page: Page, name: string): Promise<void> {
  const links = page.getByRole('link', { name, exact: true });
  const count = await links.count();
  for (let index = 0; index < count; index += 1) {
    if (await links.nth(index).isVisible()) {
      await links.nth(index).click();
      return;
    }
  }
  throw new Error(`Link visível "${name}" não encontrado`);
}

async function signInDemo(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Entrar como demo' });
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.getByRole('heading', { name: '1. Onde fica o local?' })).toBeVisible();
}

async function nextStep(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Continuar' }).click();
}

test('mapa e página sobre funcionam em qualquer viewport', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: /Pular para o conteúdo principal/ })).toBeAttached();
  const legend = page.getByRole('region', { name: 'Legenda do mapa' });
  await expect(legend).toBeVisible();
  for (const status of ['Possui', 'Não possui', 'Não confirmado', 'Incerto']) {
    await expect(legend.getByRole('listitem', { name: status })).toBeVisible();
  }
  await expect(page.getByRole('combobox', { name: 'Filtrar por categoria' })).toBeVisible();

  await clickVisibleLink(page, 'Sobre');
  await expect(page.getByRole('heading', { name: 'Sobre o Masn' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Os 10 critérios' })).toBeVisible();
});

test('o login demo aparece quando VITE_DEV_AUTH=true', async ({ page }) => {
  await page.goto('/contribuir');
  await expect(page.getByRole('heading', { name: 'Contribuir com um local' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar como demo' })).toBeVisible({
    timeout: 15_000,
  });
});

test('mapa → detalhe → contribuir (novo e existente) → confirmação', async ({ page }) => {
  await page.goto('/');

  // A lista de locais próximos só aparece ao tocar no ícone de lista.
  await page.getByRole('button', { name: 'Ver locais próximos' }).click();
  await expect(page.getByRole('heading', { name: 'Locais próximos' })).toBeVisible();
  await page.getByRole('button', { name: /Hospital Municipal/ }).click();
  await expect(page.getByRole('heading', { name: 'Hospital Municipal' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Relatório de acessibilidade' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar detalhes do local' }).click();

  await clickVisibleLink(page, 'Contribuir');
  await expect(page.getByRole('heading', { name: 'Contribuir com um local' })).toBeVisible();
  await signInDemo(page);

  // Novo local, com evidência: presign local + PUT com X-Upload-Token.
  await page.getByRole('button', { name: 'Cadastrar novo local' }).click();
  await nextStep(page);
  await expect(page.getByRole('heading', { name: '2. Dados básicos' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Nome do local' }).fill('Centro Cultural E2E');
  await nextStep(page);
  await expect(page.getByRole('heading', { name: '3. Critérios de acessibilidade' })).toBeVisible();
  await page
    .locator('.criterion-card')
    .first()
    .getByRole('radio', { name: /^Possui:/ })
    .check();
  await page.locator('#evidence-libras_interpreter').setInputFiles({
    name: 'evidencia.jpg',
    mimeType: 'image/jpeg',
    buffer: TRANSPARENT_PNG,
  });
  await expect(page.getByText('Foto anexada ✓')).toBeVisible();
  await nextStep(page);
  await expect(page.getByRole('heading', { name: '4. Revise e envie' })).toBeVisible();
  await expect(page.getByText('Centro Cultural E2E')).toBeVisible();
  await page.getByRole('button', { name: 'Enviar contribuição' }).click();
  await expect(page.getByRole('heading', { name: 'Enviado para revisão' })).toBeVisible();
  await expect(page.getByText(/Protocolo:/)).toBeVisible();

  const afterNew = await stubState(page);
  expect(
    afterNew.consent.some((item) => item.version === '2026-11-28' && item.accepted === true),
  ).toBeTruthy();
  expect(
    afterNew.contributions.some(
      (item) => item.type === 'new_place' && item.body.name === 'Centro Cultural E2E',
    ),
  ).toBeTruthy();
  expect(
    afterNew.uploads.some(
      (item) =>
        item.key === 'evidencia-e2e.jpg' && item.token === UPLOAD_TOKEN && item.cookies === '',
    ),
  ).toBeTruthy();

  // Atualização de local existente: a busca vem do servidor e o payload usa /:id/contributions.
  await clickVisibleLink(page, 'Contribuir');
  await expect(page.getByRole('heading', { name: '1. Onde fica o local?' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar local existente' }).fill('Escola');
  await page.getByRole('button', { name: /Escola Municipal/ }).click();
  await nextStep(page);
  await expect(page.getByRole('textbox', { name: 'Nome do local' })).toHaveValue('Escola Municipal');
  await nextStep(page);
  await expect(page.getByRole('heading', { name: '3. Critérios de acessibilidade' })).toBeVisible();
  await nextStep(page);
  await page.getByRole('button', { name: 'Enviar contribuição' }).click();
  await expect(page.getByRole('heading', { name: 'Enviado para revisão' })).toBeVisible();

  const afterExisting = await stubState(page);
  expect(
    afterExisting.contributions.some(
      (item) => item.type === 'update_criteria' && item.placeId === 'p2',
    ),
  ).toBeTruthy();
});
