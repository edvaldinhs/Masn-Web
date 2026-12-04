/** Variáveis públicas do Vite. Nenhum segredo é exposto aqui. */
export const IS_PROD = import.meta.env.PROD;

/**
 * Em dev (`npm run dev`) usa a API no Render por padrão; defina `VITE_USE_REMOTE_API=false`
 * para usar o proxy local (`/api` → http://localhost:3001). Em build de produção continua
 * valendo `VITE_API_BASE_URL` (relativo + rewrite da Vercel).
 */
const REMOTE_API_BASE_URL = 'https://masn-api.onrender.com/api/v1';
const useRemoteApi = (import.meta.env.VITE_USE_REMOTE_API ?? 'true') !== 'false';
const API_BASE_URL_RAW =
  !IS_PROD && useRemoteApi ? REMOTE_API_BASE_URL : import.meta.env.VITE_API_BASE_URL || '/api/v1';

function normalizeApiBaseUrl(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, '');
  return trimmed || '/api/v1';
}

export const API_BASE_URL = normalizeApiBaseUrl(API_BASE_URL_RAW);
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
/** `/auth/dev` só existe fora de produção, mesmo se a variável estiver `true`. */
export const DEV_AUTH_ENABLED = !IS_PROD && import.meta.env.VITE_DEV_AUTH === 'true';
export const DEV_AUTH_SECRET = import.meta.env.VITE_DEV_AUTH_SECRET || 'dev-secret-masn';
export const TILE_URL =
  import.meta.env.VITE_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Lido no momento do uso para permitir configurar o coletor sem recompilar o bundle. */
export function errorReportUrl(): string {
  return (import.meta.env.VITE_ERROR_REPORT_URL || '').trim();
}

if (IS_PROD && !/^https?:\/\//i.test(API_BASE_URL)) {
  console.warn(
    '[Masn] VITE_API_BASE_URL está relativo ("%s") em build de produção. ' +
      'Use uma URL absoluta (por exemplo https://api.exemplo.com/api/v1) quando não houver ' +
      'proxy mesmo-origin para /api; caso contrário as chamadas voltarão para o domínio do front.',
    API_BASE_URL,
  );
}
