import { http, HttpResponse } from 'msw';
import { CRITERIA_FALLBACK, type Category, type Overall } from '../types/api';
import { contributionResponse, demoUser, places } from './fixtures';

export interface CapturedRequest {
  method: string;
  url: string;
  headers: Headers;
  body: unknown;
}

export const requestLog: CapturedRequest[] = [];

function logRequest(request: Request, body: unknown) {
  requestLog.push({
    method: request.method,
    url: request.url,
    headers: new Headers(request.headers),
    body,
  });
}

export const handlers = [
  http.get('*/api/v1/criteria', () => HttpResponse.json({ data: CRITERIA_FALLBACK })),

  http.get('*/api/v1/places', ({ request }) => {
    logRequest(request, undefined);
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const status = url.searchParams.get('status');
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const filtered = places.filter((place) => {
      if (category && place.category !== (category as Category)) return false;
      if (status && place.summary.overall !== (status as Overall)) return false;
      if (q && !place.name.toLowerCase().includes(q)) return false;
      return true;
    });
    return HttpResponse.json({
      data: filtered,
      meta: { page: 1, limit: 50, total: filtered.length, hasMore: false },
    });
  }),

  http.get('*/api/v1/places/:id', ({ params }) => {
    const place = places.find((item) => item.id === params.id);
    if (!place) {
      return HttpResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Local não encontrado.', requestId: 'test' } },
        { status: 404 },
      );
    }
    return HttpResponse.json({ data: place });
  }),

  http.get('*/api/v1/places/:id/contributions', () => HttpResponse.json({ data: [] })),

  http.post('*/api/v1/places', async ({ request }) => {
    const body = await request.json();
    logRequest(request, body);
    return HttpResponse.json(
      { data: contributionResponse, message: 'Enviado para revisão pela equipe Masn.' },
      { status: 201 },
    );
  }),

  http.post('*/api/v1/places/:id/contributions', async ({ request }) => {
    const body = await request.json();
    logRequest(request, body);
    return HttpResponse.json(
      { data: { ...contributionResponse, type: 'update_criteria' }, message: 'Enviado para revisão.' },
      { status: 201 },
    );
  }),

  http.post('*/api/v1/auth/refresh', () => HttpResponse.json({ data: { user: demoUser } })),
  http.post('*/api/v1/auth/google', async ({ request }) => {
    const body = await request.json();
    logRequest(request, body);
    return HttpResponse.json({ data: { user: demoUser } });
  }),
  http.post('*/api/v1/auth/dev', async ({ request }) => {
    const body = await request.json();
    logRequest(request, body);
    return HttpResponse.json({ data: { user: demoUser } });
  }),
  http.post('*/api/v1/auth/logout', () => HttpResponse.json({ message: 'Sessão encerrada.' })),
  http.get('*/api/v1/me', () => HttpResponse.json({ data: { user: demoUser } })),
  http.delete('*/api/v1/me', () => HttpResponse.json({ message: 'Conta excluída.' })),

  http.post('*/api/v1/uploads/presign', async ({ request }) => {
    const body = await request.json();
    logRequest(request, body);
    return HttpResponse.json({
      data: {
        key: 'evidencia-teste.jpg',
        uploadUrl: 'http://localhost:3001/api/v1/uploads/local/evidencia-teste.jpg',
        method: 'PUT',
        headers: {},
        expiresIn: 900,
        publicUrl: 'http://localhost:3001/api/v1/uploads/evidencia-teste.jpg',
      },
    });
  }),
  http.put('*/api/v1/uploads/local/:key', () => new HttpResponse(null, { status: 204 })),
];
