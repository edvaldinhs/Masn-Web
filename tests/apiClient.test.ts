import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { api, uploadEvidence } from '../src/lib/apiClient';
import { demoUser, places, presignLocal } from '../src/test/fixtures';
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

  it('não renova a sessão quando o login do Google falha', async () => {
    let googleCalls = 0;
    let refreshCalls = 0;
    server.use(
      http.post('*/api/v1/auth/google', () => {
        googleCalls += 1;
        return HttpResponse.json(
          {
            error: {
              code: 'UNAUTHORIZED',
              message: 'Token Google inválido ou expirado',
              requestId: 'req-google',
            },
          },
          { status: 401 },
        );
      }),
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({ data: { user: demoUser } });
      }),
    );

    await expect(api.post('/auth/google', { idToken: 'invalido' })).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
    expect(googleCalls).toBe(1);
    expect(refreshCalls).toBe(0);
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

  it('envia X-Upload-Token somente no upload local', async () => {
    let headers = new Headers();
    let credentials = '';
    server.use(
      http.put('*/api/v1/uploads/local/:key', ({ request }) => {
        headers = new Headers(request.headers);
        credentials = request.credentials;
        return new HttpResponse(null, { status: 204 });
      }),
      http.put('*/api/v1/uploads/r2/:key', ({ request }) => {
        headers = new Headers(request.headers);
        credentials = request.credentials;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const file = new File(['imagem'], 'evidencia.jpg', { type: 'image/jpeg' });

    const localKey = await uploadEvidence(presignLocal, file);
    expect(localKey).toBe(presignLocal.key);
    expect(headers.get('x-upload-token')).toBe(presignLocal.uploadToken);
    expect(credentials).toBe('omit');

    await uploadEvidence(
      {
        ...presignLocal,
        uploadUrl: 'http://localhost:3001/api/v1/uploads/r2/evidencia.jpg',
        mode: 'r2',
      },
      file,
    );
    expect(headers.has('x-upload-token')).toBe(false);
    expect(credentials).toBe('omit');
  });
});
