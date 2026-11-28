/**
 * API stub determinística para Playwright (somente E2E; não é usada por npm test).
 *
 * Roda na porta 3001, atrás do proxy `/api` do Vite em 5173. Não depende de
 * MongoDB, Redis, Google ou rede externa: os dados são os mesmos fixtures do
 * Vitest e todas as respostas são locais.
 */
import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.E2E_API_PORT ?? 3001);

const CSRF_TOKEN = 'e2e-csrf-token';
const ACCESS_TOKEN = 'e2e-access-token';
const REFRESH_TOKEN = 'e2e-refresh-token';
const UPLOAD_TOKEN = 'e2e-upload-token';
const UPDATED_AT = '2026-01-10T12:00:00.000Z';

/** PNG 1x1 usado para tiles e para o GET da evidência enviada. */
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64',
);

const state = { consent: [], contributions: [], uploads: [], requests: [] };

const catalogRows = [
  ['libras_interpreter', 'Intérprete de Libras', 'comunicacao'],
  ['text_information', 'Informação em texto', 'comunicacao'],
  ['visual_alerts', 'Alertas visuais', 'sinalizacao'],
  ['visual_signage', 'Cartões/sinalização visual', 'sinalizacao'],
  ['captioned_videos', 'Vídeos com legendas', 'midia'],
  ['libras_videos', 'Vídeos em Libras', 'midia'],
  ['written_attention', 'Atendimento por escrito (chat/WhatsApp/SMS)', 'comunicacao'],
  ['visual_queue', 'Senha/fila visual', 'sinalizacao'],
  ['visual_emergency', 'Avisos de emergência visuais', 'sinalizacao'],
  ['digital_accessibility', 'Acessibilidade digital do site', 'digital'],
];
const catalog = catalogRows.map(([key, label, group], index) => ({
  key,
  label,
  description: `${label}: informação confirmada no local.`,
  examples: [],
  group,
  order: index + 1,
  active: true,
}));

function buildCriteria(overrides = {}) {
  return catalog.map(({ key }) => ({
    key,
    status: overrides[key] ?? 'nao_confirmado',
    updatedAt: UPDATED_AT,
  }));
}

function buildPlace(id, name, category, coordinates, overall, overrides = {}) {
  const criteria = buildCriteria(overrides);
  const possui = criteria.filter((item) => item.status === 'possui').length;
  const naoPossui = criteria.filter((item) => item.status === 'nao_possui').length;
  return {
    id,
    name,
    category,
    description: 'Local de exemplo usado pelo stub de E2E.',
    address: {
      street: 'Av. Afonso Pena',
      number: '1000',
      neighborhood: 'Centro',
      city: 'Natal',
      state: 'RN',
    },
    location: { type: 'Point', coordinates },
    contact: { phone: '(84) 3211-0000', whatsapp: '(84) 99999-0000' },
    openingHours: [{ day: 1, open: '08:00', close: '17:00' }],
    criteria,
    summary: {
      overall,
      possui,
      naoPossui,
      naoConfirmado: criteria.filter((item) => item.status === 'nao_confirmado').length,
      incerto: 0,
      total: criteria.length,
      confidence: 0.82,
      updatedAt: UPDATED_AT,
    },
    contributionCount: 3,
    updatedAt: UPDATED_AT,
  };
}

const places = [
  buildPlace('p1', 'Hospital Municipal', 'saude', [-35.209, -5.795], 'acessivel', {
    libras_interpreter: 'possui',
    text_information: 'possui',
  }),
  buildPlace('p2', 'Escola Municipal', 'educacao', [-35.22, -5.79], 'acessivel', {
    written_attention: 'possui',
  }),
  buildPlace('p3', 'Terminal Rodoviário', 'transporte', [-35.215, -5.78], 'sem_info'),
  buildPlace('p4', 'Museu Cidade do Sol', 'turismo', [-35.23, -5.8], 'acessivel', {
    captioned_videos: 'possui',
  }),
  buildPlace('p5', 'Prefeitura Municipal', 'servico_publico', [-35.205, -5.77], 'acessivel', {
    digital_accessibility: 'possui',
  }),
  buildPlace('p6', 'Padaria do Centro', 'comercio', [-35.213, -5.798], 'acessivel', {
    text_information: 'possui',
  }),
];

const user = { id: 'user-demo-1', displayName: 'Pessoa Demo', role: 'user' };

function cookieMap(request) {
  const result = {};
  for (const part of (request.headers.cookie ?? '').split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name) result[name] = value.join('=');
  }
  return result;
}

function errorBody(code, message) {
  return { error: { code, message, requestId: `e2e-${code.toLowerCase()}` } };
}

function send(request, response, status, body, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': request.headers.origin ?? 'http://127.0.0.1:5173',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers':
      'Content-Type, X-CSRF-Token, X-Upload-Token, x-dev-auth-secret',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    Vary: 'Origin',
    'Set-Cookie': [`masn_csrf=${CSRF_TOKEN}; Path=/; SameSite=Lax`],
    ...extraHeaders,
  };
  response.writeHead(status, headers);
  response.end(JSON.stringify(body));
}

function sendBinary(request, response, body, contentType) {
  response.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': body.length,
    'Access-Control-Allow-Origin': request.headers.origin ?? 'http://127.0.0.1:5173',
    'Access-Control-Allow-Credentials': 'true',
    'Set-Cookie': [`masn_csrf=${CSRF_TOKEN}; Path=/; SameSite=Lax`],
    Vary: 'Origin',
  });
  response.end(body);
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

async function readJson(request) {
  const raw = await readBody(request);
  if (!raw.length) return {};
  try {
    return JSON.parse(raw.toString('utf8'));
  } catch {
    return {};
  }
}

function setSessionCookies(response) {
  const original = Array.isArray(response.__cookies) ? response.__cookies : [];
  response.__cookies = [
    ...original,
    `masn_access=${ACCESS_TOKEN}; Path=/; HttpOnly; SameSite=Lax; Max-Age=900`,
    `masn_refresh=${REFRESH_TOKEN}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
  ];
}

function sendWithCookies(request, response, status, body) {
  send(request, response, status, body, {
    'Set-Cookie': [
      `masn_csrf=${CSRF_TOKEN}; Path=/; SameSite=Lax`,
      ...(response.__cookies ?? []),
    ],
  });
}

function requireSession(request, response) {
  if (cookieMap(request).masn_access !== ACCESS_TOKEN) {
    send(request, response, 401, errorBody('UNAUTHORIZED', 'Sessão necessária.'));
    return false;
  }
  return true;
}

function listPlaces(url) {
  const bbox = (url.searchParams.get('bbox') ?? '').split(',').map(Number);
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const category = url.searchParams.get('category');
  const status = url.searchParams.get('status');
  const filtered = places.filter((place) => {
    if (bbox.length === 4 && bbox.every(Number.isFinite)) {
      const [west, south, east, north] = bbox;
      const [lng, lat] = place.location.coordinates;
      if (lng < west || lng > east || lat < south || lat > north) return false;
    }
    if (category && place.category !== category) return false;
    if (status && place.summary.overall !== status) return false;
    if (q && !place.name.toLowerCase().includes(q)) return false;
    return true;
  });
  const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? '50') || 50));
  const start = (page - 1) * limit;
  return {
    data: filtered.slice(start, start + limit),
    meta: { page, limit, total: filtered.length, hasMore: start + limit < filtered.length },
  };
}

function recordContribution(request, body, type, placeId) {
  const id = `${type}-${state.contributions.length + 1}`;
  const record = {
    id,
    type,
    placeId,
    body,
    csrf: request.headers['x-csrf-token'] ?? null,
    createdAt: new Date().toISOString(),
  };
  state.contributions.push(record);
  return {
    data: {
      id,
      placeId,
      type,
      status: 'pending',
      createdAt: record.createdAt,
      preview: {
        name: body.name,
        category: body.category,
        criteria: Array.isArray(body.criteria)
          ? body.criteria.map(({ key, status: itemStatus }) => ({ key, status: itemStatus }))
          : [],
      },
    },
    message: 'Enviado para revisão pela equipe Masn.',
  };
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;
  const method = request.method ?? 'GET';

  state.requests.push({ method, pathname });
  if (state.requests.length > 200) state.requests.shift();

  if (method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': request.headers.origin ?? 'http://127.0.0.1:5173',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers':
        'Content-Type, X-CSRF-Token, X-Upload-Token, x-dev-auth-secret',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
      Vary: 'Origin',
    });
    response.end();
    return;
  }

  const isMutation = !['GET', 'HEAD'].includes(method);
  const isLocalUpload = pathname.startsWith('/api/v1/uploads/local/');
  if (isMutation && !isLocalUpload && request.headers['x-csrf-token'] !== CSRF_TOKEN) {
    send(request, response, 403, errorBody('CSRF_INVALID', 'Token CSRF inválido.'));
    return;
  }

  try {
    if (pathname === '/__stub/state' && method === 'GET') {
      send(request, response, 200, state);
      return;
    }

    if (pathname === '/api/v1/health' && method === 'GET') {
      send(request, response, 200, {
        status: 'ok',
        services: { db: 'stub', cache: 'stub', storage: 'stub' },
      });
      return;
    }

    if (pathname === '/api/v1/criteria' && method === 'GET') {
      send(request, response, 200, { data: catalog });
      return;
    }

    if (pathname === '/api/v1/places' && method === 'GET') {
      send(request, response, 200, listPlaces(url));
      return;
    }

    const contributionMatch = pathname.match(/^\/api\/v1\/places\/([^/]+)\/contributions$/);
    if (contributionMatch && method === 'GET') {
      send(request, response, 200, { data: [] });
      return;
    }

    const placeMatch = pathname.match(/^\/api\/v1\/places\/([^/]+)$/);
    if (placeMatch && method === 'GET') {
      const place = places.find((item) => item.id === placeMatch[1]);
      if (!place) {
        send(request, response, 404, errorBody('NOT_FOUND', 'Local não encontrado.'));
        return;
      }
      send(request, response, 200, { data: place });
      return;
    }

    if (pathname === '/api/v1/auth/dev' && method === 'POST') {
      await readJson(request);
      setSessionCookies(response);
      sendWithCookies(request, response, 200, { data: { user } });
      return;
    }

    if (pathname === '/api/v1/auth/google' && method === 'POST') {
      await readJson(request);
      setSessionCookies(response);
      sendWithCookies(request, response, 200, { data: { user } });
      return;
    }

    if (pathname === '/api/v1/auth/refresh' && method === 'POST') {
      setSessionCookies(response);
      sendWithCookies(request, response, 200, { data: { user } });
      return;
    }

    if (pathname === '/api/v1/auth/logout' && method === 'POST') {
      response.__cookies = [
        'masn_access=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
        'masn_refresh=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      ];
      sendWithCookies(request, response, 200, { message: 'Sessão encerrada.' });
      return;
    }

    if (pathname === '/api/v1/me' && method === 'GET') {
      if (!requireSession(request, response)) return;
      send(request, response, 200, { data: { user } });
      return;
    }

    if (pathname === '/api/v1/me/consent' && method === 'PATCH') {
      if (!requireSession(request, response)) return;
      const body = await readJson(request);
      state.consent.push({ ...body, createdAt: new Date().toISOString() });
      send(request, response, 200, { data: { accepted: true } });
      return;
    }

    if (pathname === '/api/v1/me' && method === 'DELETE') {
      if (!requireSession(request, response)) return;
      send(request, response, 200, { message: 'Conta excluída.' });
      return;
    }

    if (pathname === '/api/v1/uploads/presign' && method === 'POST') {
      if (!requireSession(request, response)) return;
      const body = await readJson(request);
      const key = 'evidencia-e2e.jpg';
      const uploadUrl = `http://127.0.0.1:${PORT}/api/v1/uploads/local/${key}`;
      send(request, response, 200, {
        data: {
          key,
          uploadUrl,
          method: 'PUT',
          headers: {},
          expiresIn: 900,
          publicUrl: uploadUrl,
          uploadToken: UPLOAD_TOKEN,
          mode: 'local',
          contentType: body.contentType ?? 'image/jpeg',
        },
      });
      return;
    }

    const localUploadMatch = pathname.match(/^\/api\/v1\/uploads\/local\/([^/]+)$/);
    if (localUploadMatch && method === 'PUT') {
      const raw = await readBody(request);
      if (request.headers['x-upload-token'] !== UPLOAD_TOKEN || request.headers.cookie) {
        send(request, response, 401, errorBody('UPLOAD_INVALID', 'Token de upload inválido.'));
        return;
      }
      state.uploads.push({
        key: localUploadMatch[1],
        contentType: request.headers['content-type'] ?? '',
        size: raw.length,
        token: request.headers['x-upload-token'],
        cookies: request.headers.cookie ?? '',
      });
      response.writeHead(204, {
        'Access-Control-Allow-Origin': request.headers.origin ?? 'http://127.0.0.1:5173',
        'Access-Control-Allow-Credentials': 'true',
        Vary: 'Origin',
      });
      response.end();
      return;
    }

    const uploadMatch = pathname.match(/^\/api\/v1\/uploads\/([^/]+)$/);
    if (uploadMatch && method === 'GET') {
      sendBinary(request, response, PNG_1X1, 'image/png');
      return;
    }

    if (pathname === '/api/v1/places' && method === 'POST') {
      if (!requireSession(request, response)) return;
      const body = await readJson(request);
      send(request, response, 201, recordContribution(request, body, 'new_place'));
      return;
    }

    if (contributionMatch && method === 'POST') {
      if (!requireSession(request, response)) return;
      const body = await readJson(request);
      send(
        request,
        response,
        201,
        recordContribution(request, body, 'update_criteria', contributionMatch[1]),
      );
      return;
    }

    send(request, response, 404, errorBody('ROUTE_NOT_FOUND', `Rota stub inexistente: ${pathname}`));
  } catch (error) {
    send(request, response, 500, errorBody('STUB_ERROR', String(error)));
  }
});

server.listen(PORT, () => {
  console.log(`[e2e-api] stub determinístico em http://127.0.0.1:${PORT}/api/v1`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
