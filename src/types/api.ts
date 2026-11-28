/**
 * Tipos da API v1 — espelham API_CONTRACT.md (fonte única da verdade).
 * Mantidos manualmente para que `npm run build` não dependa da API estar rodando.
 */

/** Status informado pelo contribuidor para um critério. */
export type Status = 'possui' | 'nao_possui' | 'nao_confirmado';
/** Status exibido: inclui `incerto`, calculado no resumo da API. */
export type DisplayStatus = Status | 'incerto';
export type Category =
  | 'saude'
  | 'educacao'
  | 'transporte'
  | 'comercio'
  | 'turismo'
  | 'servico_publico'
  | 'outro';
export type Overall = 'acessivel' | 'parcial' | 'sem_info' | 'divergente';
export type CriteriaKey =
  | 'libras_interpreter'
  | 'text_information'
  | 'visual_alerts'
  | 'visual_signage'
  | 'captioned_videos'
  | 'libras_videos'
  | 'written_attention'
  | 'visual_queue'
  | 'visual_emergency'
  | 'digital_accessibility';

/** Status de exibição (legenda/resumo): 4 valores. */
export const STATUSES: readonly DisplayStatus[] = [
  'possui',
  'nao_possui',
  'nao_confirmado',
  'incerto',
] as const;

/** Únicos valores aceitos na contribuição: `incerto` nunca é escolhido. */
export const CONTRIBUTION_STATUSES: readonly Status[] = [
  'possui',
  'nao_possui',
  'nao_confirmado',
] as const;

export const CATEGORIES: readonly Category[] = [
  'saude',
  'educacao',
  'transporte',
  'comercio',
  'turismo',
  'servico_publico',
  'outro',
] as const;

export const CRITERIA_KEYS: readonly CriteriaKey[] = [
  'libras_interpreter',
  'text_information',
  'visual_alerts',
  'visual_signage',
  'captioned_videos',
  'libras_videos',
  'written_attention',
  'visual_queue',
  'visual_emergency',
  'digital_accessibility',
] as const;

export const CATEGORY_LABELS: Record<Category, string> = {
  saude: 'Saúde',
  educacao: 'Educação',
  transporte: 'Transporte',
  comercio: 'Comércio',
  turismo: 'Turismo',
  servico_publico: 'Serviço público',
  outro: 'Outro',
};

export const OVERALL_LABELS: Record<Overall, string> = {
  acessivel: 'Acessível',
  parcial: 'Parcialmente acessível',
  sem_info: 'Sem informações',
  divergente: 'Informações divergentes',
};

/** Fallback offline dos rótulos — a fonte canonical é GET /criteria. */
export const CRITERIA_FALLBACK: CriterionCatalog[] = [
  {
    key: 'libras_interpreter',
    label: 'Intérprete de Libras',
    description: 'Há intérprete de Libras disponível no atendimento.',
    examples: ['Intérprete presencial ou por videochamada'],
    group: 'comunicacao',
    order: 1,
    active: true,
  },
  {
    key: 'text_information',
    label: 'Informação em texto',
    description: 'As informações importantes estão disponíveis por escrito.',
    examples: ['Folhetos, website ou WhatsApp'],
    group: 'comunicacao',
    order: 2,
    active: true,
  },
  {
    key: 'visual_alerts',
    label: 'Alertas visuais',
    description: 'Avisos sonoros também são exibidos visualmente.',
    examples: ['Painel com texto, luz intermitente'],
    group: 'sinalizacao',
    order: 3,
    active: true,
  },
  {
    key: 'visual_signage',
    label: 'Cartões/sinalização visual',
    description: 'Há sinalização visual clara para orientar o percurso.',
    examples: ['Cartões com texto e pictogramas'],
    group: 'sinalizacao',
    order: 4,
    active: true,
  },
  {
    key: 'captioned_videos',
    label: 'Vídeos com legendas',
    description: 'Vídeos exibidos no local têm legendas em português.',
    examples: ['Legendas descritivas'],
    group: 'midia',
    order: 5,
    active: true,
  },
  {
    key: 'libras_videos',
    label: 'Vídeos em Libras',
    description: 'Vídeos exibidos no local têm versão em Libras.',
    examples: ['Janela com intérprete'],
    group: 'midia',
    order: 6,
    active: true,
  },
  {
    key: 'written_attention',
    label: 'Atendimento por escrito (chat/WhatsApp/SMS)',
    description: 'É possível ser atendido por um canal escrito.',
    examples: ['WhatsApp, chat ou SMS'],
    group: 'comunicacao',
    order: 7,
    active: true,
  },
  {
    key: 'visual_queue',
    label: 'Senha/fila visual',
    description: 'A senha e a ordem de atendimento são exibidas visualmente.',
    examples: ['Painel de senha com número'],
    group: 'sinalizacao',
    order: 8,
    active: true,
  },
  {
    key: 'visual_emergency',
    label: 'Avisos de emergência visuais',
    description: 'Emergências são comunicadas por meio visual.',
    examples: ['Mensagem no painel, alerta luminoso'],
    group: 'sinalizacao',
    order: 9,
    active: true,
  },
  {
    key: 'digital_accessibility',
    label: 'Acessibilidade digital do site',
    description: 'O site do local é acessível a leitores de tela e navegação por teclado.',
    examples: ['Contraste, navegação por teclado, texto alternativo'],
    group: 'digital',
    order: 10,
    active: true,
  },
];

export interface Criterion {
  key: string;
  status: Status;
  updatedAt: string;
  evidenceKey?: string;
}

export interface Summary {
  overall: Overall;
  possui: number;
  naoPossui: number;
  naoConfirmado: number;
  incerto: number;
  total: number;
  confidence: number;
  updatedAt: string;
}

export interface Address {
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city: string;
  state: string;
  postalCode?: string;
}

export interface Contact {
  phone?: string;
  whatsapp?: string;
  sms?: string;
  email?: string;
  website?: string;
}

export interface OpeningHour {
  day: number;
  open?: string;
  close?: string;
}

export interface PointLocation {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Place {
  id: string;
  name: string;
  description?: string;
  category: Category;
  address: Address;
  location: PointLocation;
  contact: Contact;
  openingHours: OpeningHour[];
  criteria: Criterion[];
  summary: Summary;
  contributionCount: number;
  updatedAt: string;
}

export interface CriterionInput {
  key: string;
  status: Status;
  note?: string;
  evidenceKey?: string;
}

export interface PlaceInput {
  name: string;
  category: Category;
  description?: string;
  address: Partial<Address>;
  location: { lat: number; lng: number };
  contact?: Contact;
  openingHours?: OpeningHour[];
  criteria: CriterionInput[];
}

export interface ContributionInput {
  criteria: CriterionInput[];
  note?: string;
  name?: string;
  description?: string;
  contact?: Contact;
  openingHours?: OpeningHour[];
}

export interface Contribution {
  id: string;
  placeId?: string;
  type: 'new_place' | 'update_criteria' | 'correction';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  preview: {
    name?: string;
    category?: Category;
    criteria: Array<{ key: string; status: Status }>;
  };
  place?: { name: string; category: Category };
  moderation?: { reason?: string; decidedAt: string };
}

export interface User {
  id: string;
  displayName?: string;
  role: 'user' | 'moderator' | 'admin';
}

export type CriterionGroup = 'comunicacao' | 'sinalizacao' | 'midia' | 'digital';

export interface CriterionCatalog {
  key: string;
  label: string;
  description: string;
  examples: string[];
  group: CriterionGroup;
  order: number;
  active: boolean;
}

export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId?: string;
    details?: unknown[];
  };
}

export interface PresignData {
  key: string;
  uploadUrl: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresIn: number;
  publicUrl: string;
  /** Token exigido pelo PUT local; no modo r2 a URL assinada já basta. */
  uploadToken: string;
  mode: 'local' | 'r2';
}

export interface HealthResponse {
  status: string;
  services: { db: string; cache: string; storage: string };
}

export type Bbox = [minLng: number, minLat: number, maxLng: number, maxLat: number];
