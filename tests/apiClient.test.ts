import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { api } from '../src/lib/apiClient';
import { demoUser, places } from '../src/test/fixtures';
import { requestLog } from '../src/test/handlers';
import { server } from '../src/test/server';

describe('apiClient', () => {
  it('renova a sessão em 401 uma única vez para requisições concorrentes', async () => {
    let unauthorized = 0;
    let refreshCalls = 0;

    server.use(
      http.get('*/api/v1/places/p1', () => {
        unauthorized += 1;
        if (unauthorized <= 2) {
          return HttpResponse.json(
            { error: { code: 'EXPIRED', message: 'Sessão expirada.', requestId: 'req-1' } },
            { status: 401 },
          );
        }
        return HttpResponse.json({ data: places[0] });
      }),
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({ data: { user: demoUser } });
      }),
    );

    const [first, second] = await Promise.all([
      api.get<{ data: (typeof places)[number] }>('/places/p1'),
      api.get<{ data: (typeof places)[number] }>('/places/p1'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(unauthorized).toBe(4);
    expect(first.data.name).toBe('Hospital Municipal');
    expect(second.data.name).toBe('Hospital Municipal');
  });

  it('envia o token CSRF do cookie em mutações', async () => {
    await api.post('/places', { name: 'Teste' });
    const request = requestLog.find(
      (item) => item.method === 'POST' && item.url.includes('/api/v1/places'),
    );
    expect(request).toBeDefined();
    expect(request?.headers.get('x-csrf-token')).toBe('test-csrf-token');
    expect(request?.headers.get('accept')).toBe('application/json');
  });
});
