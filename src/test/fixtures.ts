import { CRITERIA_KEYS, type Category, type Criterion, type Overall, type Place, type PresignData, type Status, type User } from '../types/api';

export const UPDATED_AT = '2026-01-10T12:00:00.000Z';

export const demoUser: User = {
  id: 'user-demo-1',
  displayName: 'Pessoa Demo',
  role: 'user',
};

function buildCriteria(overrides: Partial<Record<string, Status>> = {}): Criterion[] {
  return CRITERIA_KEYS.map((key) => ({
    key,
    status: overrides[key] ?? 'nao_confirmado',
    updatedAt: UPDATED_AT,
  }));
}

function count(criteria: Criterion[], status: Status) {
  return criteria.filter((item) => item.status === status).length;
}

/** Espelha o cálculo da API: incerto é um estado do resumo, não um status de critério. */
function incertoCount(criteria: Criterion[]) {
  const possui = count(criteria, 'possui');
  const naoPossui = count(criteria, 'nao_possui');
  const confirmed = possui + naoPossui;
  if (possui === 0 || naoPossui === 0) return 0;
  const tolerance = Math.max(1, Math.round(confirmed * 0.2));
  return Math.abs(possui - naoPossui) <= tolerance ? confirmed : 0;
}

interface PlaceFixtureOptions {
  id: string;
  name: string;
  category: Category;
  coordinates: [number, number];
  overall: Overall;
  overrides?: Partial<Record<string, Status>>;
  city?: string;
  confidence?: number;
}

export function makePlace(options: PlaceFixtureOptions): Place {
  const criteria = buildCriteria(options.overrides);
  return {
    id: options.id,
    name: options.name,
    category: options.category,
    description: 'Local de exemplo para testes de interface.',
    address: {
      street: 'Av. Afonso Pena',
      number: '1000',
      neighborhood: 'Centro',
      city: options.city ?? 'Natal',
      state: 'RN',
    },
    location: { type: 'Point', coordinates: options.coordinates },
    contact: {
      phone: '(84) 3211-0000',
      whatsapp: '(84) 99999-0000',
      sms: '(84) 99999-0000',
      website: 'https://example.org',
    },
    openingHours: [{ day: 1, open: '08:00', close: '17:00' }],
    criteria,
    summary: {
      overall: options.overall,
      possui: count(criteria, 'possui'),
      naoPossui: count(criteria, 'nao_possui'),
      naoConfirmado: count(criteria, 'nao_confirmado'),
      incerto: incertoCount(criteria),
      total: criteria.length,
      confidence: options.confidence ?? 0.82,
      updatedAt: UPDATED_AT,
    },
    contributionCount: 3,
    updatedAt: UPDATED_AT,
  };
}

export const places: Place[] = [
  makePlace({
    id: 'p1',
    name: 'Hospital Municipal',
    category: 'saude',
    coordinates: [-35.209, -5.795],
    overall: 'divergente',
    overrides: {
      libras_interpreter: 'possui',
      text_information: 'possui',
      visual_alerts: 'nao_possui',
      visual_signage: 'nao_possui',
    },
  }),
  makePlace({
    id: 'p2',
    name: 'Escola Municipal',
    category: 'educacao',
    coordinates: [-35.22, -5.79],
    overall: 'acessivel',
    overrides: {
      libras_interpreter: 'possui',
      written_attention: 'possui',
      digital_accessibility: 'possui',
    },
  }),
  makePlace({
    id: 'p3',
    name: 'Terminal Rodoviário',
    category: 'transporte',
    coordinates: [-35.215, -5.78],
    overall: 'sem_info',
  }),
  makePlace({
    id: 'p4',
    name: 'Museu Cidade do Sol',
    category: 'turismo',
    coordinates: [-35.23, -5.8],
    overall: 'divergente',
    overrides: { visual_alerts: 'nao_possui', captioned_videos: 'possui' },
  }),
  makePlace({
    id: 'p5',
    name: 'Prefeitura Municipal',
    category: 'servico_publico',
    coordinates: [-35.205, -5.77],
    overall: 'divergente',
    overrides: { written_attention: 'possui', visual_queue: 'nao_possui' },
  }),
  makePlace({
    id: 'p6',
    name: 'Padaria do Centro',
    category: 'comercio',
    coordinates: [-35.213, -5.798],
    overall: 'acessivel',
    overrides: { text_information: 'possui', written_attention: 'possui' },
  }),
];

export const presignLocal: PresignData = {
  key: 'evidencia-teste.jpg',
  uploadUrl: 'http://localhost:3001/api/v1/uploads/local/evidencia-teste.jpg',
  method: 'PUT',
  headers: {},
  expiresIn: 900,
  publicUrl: 'http://localhost:3001/api/v1/uploads/evidencia-teste.jpg',
  uploadToken: 'token-de-upload-de-teste',
  mode: 'local',
};

export const contributionResponse = {
  id: 'contrib-1',
  placeId: undefined,
  type: 'new_place' as const,
  status: 'pending' as const,
  createdAt: UPDATED_AT,
  preview: { name: 'Centro Cultural', category: 'outro' as const, criteria: [] },
};

export const pendingContribution = {
  id: 'contrib-pending-1',
  type: 'new_place' as const,
  status: 'pending' as const,
  createdAt: UPDATED_AT,
  preview: {
    name: 'Centro Cultural',
    category: 'outro' as const,
    criteria: [
      { key: 'libras_interpreter', status: 'possui' as const },
      { key: 'visual_alerts', status: 'nao_possui' as const },
    ],
  },
};

export const rejectedContribution = {
  ...pendingContribution,
  id: 'contrib-rejected-1',
  status: 'rejected' as const,
  moderation: { reason: 'Faltou evidência', decidedAt: UPDATED_AT },
};
