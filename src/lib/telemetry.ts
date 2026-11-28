import { errorReportUrl } from './env';

/** Contexto opcional enviado junto do erro (nunca inclui segredos ou tokens). */
export interface ErrorContext {
  [key: string]: unknown;
  requestId?: string;
  code?: string;
  source?: string;
  path?: string;
  method?: string;
}

interface ErrorPayload {
  message: string;
  name: string;
  occurredAt: string;
  context: ErrorContext;
  url?: string;
  requestId?: string;
  code?: string;
}

/**
 * Reporta erros sem derrubar a aplicação. Com `VITE_ERROR_REPORT_URL` usa `fetch`
 * com `keepalive`; sem ele, só registra em dev e fica silencioso em produção.
 */
export function captureError(error: unknown, context: ErrorContext = {}): void {
  const err = error instanceof Error ? error : new Error(String(error));
  const candidate = error as { code?: unknown; requestId?: unknown } | null;
  const requestId =
    context.requestId ?? (typeof candidate?.requestId === 'string' ? candidate.requestId : undefined);
  const code = context.code ?? (typeof candidate?.code === 'string' ? candidate.code : undefined);
  const payload: ErrorPayload = {
    message: err.message,
    name: err.name,
    occurredAt: new Date().toISOString(),
    context,
    url: typeof window === 'undefined' ? undefined : window.location.href,
    requestId,
    code,
  };

  const url = errorReportUrl();
  if (!url) {
    if (import.meta.env.DEV) console.error('[Masn][telemetria]', err.message, payload);
    return;
  }

  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {
      // Telemetria é best-effort: uma falha no coletor nunca afeta o usuário.
    });
  } catch {
    // Ambientes sem fetch (ou com CSP bloqueando) também não podem quebrar a app.
  }
}
