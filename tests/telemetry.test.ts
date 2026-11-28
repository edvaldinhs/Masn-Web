import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiErrorMessage, ApiError } from '../src/lib/apiClient';
import { captureError } from '../src/lib/telemetry';

describe('telemetria e mensagens de erro', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('envia erro ao coletor com keepalive e requestId', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubEnv('VITE_ERROR_REPORT_URL', 'https://collector.example/errors');

    captureError(new Error('falha de teste'), { source: 'teste', requestId: 'req-42' });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://collector.example/errors');
    expect(init?.keepalive).toBe(true);
    const payload = JSON.parse(String(init?.body)) as { message: string; requestId: string };
    expect(payload.message).toBe('falha de teste');
    expect(payload.requestId).toBe('req-42');
  });

  it('não lança quando não há coletor configurado', () => {
    vi.stubEnv('VITE_ERROR_REPORT_URL', '');
    expect(() => captureError(new Error('sem coletor'))).not.toThrow();
  });

  it('inclui código e requestId na mensagem da API', () => {
    const error = new ApiError(422, 'Dados inválidos.', {
      code: 'VALIDATION_ERROR',
      message: 'Dados inválidos.',
      requestId: 'req-7',
    });
    expect(apiErrorMessage(error, 'Falha genérica')).toContain('VALIDATION_ERROR');
    expect(apiErrorMessage(error, 'Falha genérica')).toContain('req-7');
    expect(apiErrorMessage(new Error('outro'), 'Falha genérica')).toBe('Falha genérica');
  });
});
