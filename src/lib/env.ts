/** Variáveis públicas do Vite. Nenhum segredo é exposto aqui. */
export const IS_PROD = import.meta.env.PROD;

/**
 * Base da API sempre relativa por padrão (`/api/v1`). No dev, o proxy do Vite
 * encaminha /api para `VITE_PROXY_TARGET` (Render por padrão); na Vercel o
 * rewrite de /api aponta para a mesma API. Assim o navegador fica same-origin
 * e os cookies de sessão (SameSite=Lax) funcionam nos dois ambientes.
 */
const API_BASE_URL_RAW = import.meta.env.VITE_API_BASE_URL || '/api/v1';

function normalizeApiBaseUrl(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, '');
  return trimmed || '/api/v1';
}

export const API_BASE_URL = normalizeApiBaseUrl(API_BASE_URL_RAW);
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
/** Habilita o botão demo quando o build foi gerado com `VITE_DEV_AUTH=true`. */
export const DEV_AUTH_ENABLED = import.meta.env.VITE_DEV_AUTH === 'true';
export const DEV_AUTH_SECRET = import.meta.env.VITE_DEV_AUTH_SECRET || 'dev-secret-masn';
export const TILE_URL =
  import.meta.env.VITE_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Lido no momento do uso para permitir configurar o coletor sem recompilar o bundle. */
export function errorReportUrl(): string {
  return (import.meta.env.VITE_ERROR_REPORT_URL || '').trim();
}

if (IS_PROD && !/^https?:\/\//i.test(API_BASE_URL)) {
  console.warn(
    '[Masn] API relativa ("%s") em build de produção. ' +
      'Garanta um proxy/rewrite de /api para a API (a Vercel faz isso via vercel.json); ' +
      'sem proxy, use VITE_API_BASE_URL com URL absoluta.',
    API_BASE_URL,
  );
}
