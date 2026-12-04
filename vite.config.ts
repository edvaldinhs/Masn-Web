import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const isTest = Boolean(process.env.VITEST);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:3001';
  const proxy = {
    '/api': {
      target: proxyTarget,
      changeOrigin: true,
    },
  };

  return {
    plugins: [
      react(),
      ...(isTest
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['favicon.svg', 'icons/*.png', 'icons/*.svg'],
              manifest: {
                name: 'Masn — Mapa de Acessibilidade para Surdos',
                short_name: 'Masn',
                description:
                  'Consulte e contribua com informações de acessibilidade para pessoas surdas em Natal/RN.',
                lang: 'pt-BR',
                start_url: '/',
                scope: '/',
                display: 'standalone',
                background_color: '#f2f2ee',
                theme_color: '#f2f2ee',
                icons: [
                  {
                    src: '/icons/icon-192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: '/icons/icon-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: '/icons/icon-maskable-192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'maskable',
                  },
                  {
                    src: '/icons/icon-maskable-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                  },
                ],
              },
              workbox: {
                // Tentativa de build minificado falha neste Termux/Node 24: o terser do
                // Workbox encerra cedo ("Unexpected early exit ... renderChunk").
                // Em runners Linux normais, remova esta linha para gerar o SW minificado.
                mode: 'development',
                // O worker do MSW existe apenas para testes e não deve entrar no precache.
                globIgnores: ['mockServiceWorker.js'],
                globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
                navigateFallback: '/index.html',
                cleanupOutdatedCaches: true,
                runtimeCaching: [
                  {
                    // Tiles do OpenStreetMap: cache primeiro, com limite para não estourar o storage.
                    urlPattern: ({ url }) =>
                      url.hostname === 'tile.openstreetmap.org' || url.pathname.includes('/tiles/'),
                    handler: 'CacheFirst',
                    options: {
                      cacheName: 'masn-map-tiles',
                      expiration: { maxEntries: 600, maxAgeSeconds: 7 * 24 * 60 * 60 },
                      cacheableResponse: { statuses: [0, 200] },
                    },
                  },
                  {
                    // Leituras da API: rede primeiro, cache como fallback offline.
                    urlPattern: ({ url, request }) =>
                      request.method === 'GET' &&
                      url.pathname.startsWith('/api/v1/') &&
                      !url.pathname.startsWith('/api/v1/auth/') &&
                      !url.pathname.startsWith('/api/v1/uploads/'),
                    handler: 'NetworkFirst',
                    options: {
                      cacheName: 'masn-api-reads',
                      networkTimeoutSeconds: 4,
                      expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 },
                      cacheableResponse: { statuses: [200] },
                    },
                  },
                ],
              },
              devOptions: { enabled: false, type: 'module' },
            }),
          ]),
    ],
    server: {
      host: true,
      port: 5173,
      proxy,
    },
    preview: {
      host: true,
      proxy,
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 900,
    },
    test: {
      environment: 'jsdom',
      environmentOptions: { jsdom: { url: 'http://localhost:3000/' } },
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      testTimeout: 20_000,
      include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
      server: { deps: { inline: ['msw'] } },
      restoreMocks: true,
    },
  };
});
