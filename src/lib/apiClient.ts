import { API_BASE_URL } from './env';
import { captureError } from './telemetry';
import type { ApiErrorBody, PresignData } from '../types/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly details?: unknown[];

  constructor(status: number, message: string, body?: ApiErrorBody['error']) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code ?? 'UNKNOWN_ERROR';
    this.requestId = body?.requestId;
    this.details = body?.details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Mensagem de falha com código e requestId quando a API os fornece. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!isApiError(error)) return fallback;
  const reference = [
    error.code ? `Código: ${error.code}` : '',
    error.requestId ? `Solicitação: ${error.requestId}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return reference ? `${error.message} (${reference})` : error.message;
}

/** Lê um cookie legível pelo JS (masn_csrf). */
export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${encodeURIComponent(name)}=`;
  for (const part of document.cookie.split(';')) {
    const cookie = part.trim();
    if (cookie.startsWith(prefix)) return decodeURIComponent(cookie.slice(prefix.length));
  }
  return null;
}

export function getCsrfToken(): string {
  return readCookie('masn_csrf') ?? '';
}

export function apiUrl(path: string): string {
  return `${API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const MUTATIONS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH']);
/** Rotas de sessão: um 401 aqui é falha de credencial, não sessão expirada. */
const NO_REFRESH_PATHS = new Set([
  '/auth/refresh',
  '/auth/google',
  '/auth/dev',
  '/auth/logout',
]);

interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  /** Corpo JSON — serializado automaticamente. */
  body?: unknown;
  /** Corpo binário (usado apenas fora do apiFetch, ver uploadEvidence). */
  rawBody?: BodyInit;
  /** Evita nova tentativa de refresh (usado internamente). */
  skipRefresh?: boolean;
  /** Evita dupla telemetria quando o chamador já reporta o erro com mais contexto. */
  skipTelemetry?: boolean;
}

export function resetApiClientState(): void {
  refreshInFlight = null;
}

/** Uma única renovação compartilhada por todas as requisições que receberam 401. */
let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch(apiUrl('/auth/refresh'), {
          method: 'POST',
          credentials: 'include',
          headers: {
            Accept: 'application/json',
            'X-CSRF-Token': getCsrfToken(),
          },
        });
        return response.ok;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function parseBody<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined as T;
  }
  const text = await response.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

/**
 * Fetch da API com cookies, CSRF e renovação 401 single-flight.
 * Nunca armazena tokens de acesso no front (sessão HttpOnly).
 */
export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  // `signal` é aceito para compatibilidade com TanStack Query, mas não é repassado ao fetch:
  // em ambientes jsdom + MSW o AbortSignal do DOM não é o esperado pelo fetch do Node.
  const {
    body,
    rawBody,
    skipRefresh = false,
    skipTelemetry = false,
    headers: customHeaders,
    signal: _signal,
    ...rest
  } = options;
  const method = (rest.method ?? 'GET').toUpperCase();
  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  let payload: BodyInit | undefined;
  if (rawBody !== undefined) {
    payload = rawBody;
  } else if (body !== undefined && MUTATIONS_WITH_BODY.has(method)) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  if (MUTATION_METHODS.has(method)) {
    headers.set('X-CSRF-Token', getCsrfToken());
  }

  const send = () =>
    fetch(apiUrl(path), { ...rest, method, headers, body: payload, credentials: 'include' });

  try {
    let response = await send();
    if (response.status === 401 && !skipRefresh && !NO_REFRESH_PATHS.has(path.split('?')[0]!)) {
      const refreshed = await refreshSession();
      if (refreshed) response = await send();
    }

    const data = await parseBody<T & object>(response);
    if (!response.ok) {
      const errorBody = (data as unknown as ApiErrorBody | undefined)?.error;
      throw new ApiError(
        response.status,
        errorBody?.message ?? `Erro ${response.status} ao chamar a API.`,
        errorBody,
      );
    }
    return data as T;
  } catch (error) {
    if (!skipTelemetry) {
      captureError(error, {
        source: 'apiClient',
        path,
        method,
        requestId: isApiError(error) ? error.requestId : undefined,
        code: isApiError(error) ? error.code : undefined,
      });
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) => apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
};

/**
 * Envia a imagem diretamente para a URL assinada. Nunca envia cookies nem CSRF
 * para o storage externo; somente a `key` retornada vai no payload da contribuição.
 * No modo `local` o upload exige o token devolvido pelo presign; no modo `r2`
 * a URL já está assinada e nenhum header customizado é enviado.
 */
export async function uploadEvidence(presign: PresignData, file: File): Promise<string> {
  const headers = new Headers(presign.headers);
  if (file.type) headers.set('Content-Type', file.type);
  if (presign.mode === 'local') headers.set('X-Upload-Token', presign.uploadToken);
  try {
    const response = await fetch(presign.uploadUrl, {
      method: presign.method || 'PUT',
      headers,
      body: file,
      credentials: 'omit',
    });
    if (!response.ok && response.status !== 204) {
      throw new ApiError(response.status, 'Não foi possível enviar a imagem. Tente novamente.');
    }
    return presign.key;
  } catch (error) {
    captureError(error, { source: 'uploadEvidence', path: presign.uploadUrl, mode: presign.mode });
    throw error;
  }
}
