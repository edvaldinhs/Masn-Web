/** Variáveis públicas do Vite. Nenhum segredo é exposto aqui. */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const DEV_AUTH_ENABLED = import.meta.env.VITE_DEV_AUTH === 'true';
export const DEV_AUTH_SECRET = import.meta.env.VITE_DEV_AUTH_SECRET || 'dev-secret-masn';
export const TILE_URL =
  import.meta.env.VITE_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
