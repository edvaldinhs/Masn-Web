import { defineConfig, devices } from '@playwright/test';

/**
 * E2E é OPCIONAL neste ambiente: o browser não está instalado.
 * Instale com `npx playwright install chromium` antes de `npm run e2e`.
 * `npm test` (Vitest) não depende de browser e usa MSW; o E2E usa um stub HTTP
 * determinístico em :3001 (`scripts/e2e-api.mjs`) atrás do proxy do Vite.
 */
export default defineConfig({
  testDir: './e2e',
  // O stub guarda estado (consentimento, contribuições, uploads): um worker só.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'node scripts/e2e-api.mjs',
      url: 'http://127.0.0.1:3001/api/v1/health',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1',
      url: 'http://127.0.0.1:5173',
      env: { VITE_DEV_AUTH: 'true', VITE_GOOGLE_CLIENT_ID: '' },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
