import type { Category, Overall } from '../types/api';
import type { Bbox } from '../types/api';

export const queryKeys = {
  criteria: ['criteria'] as const,
  places: (bbox: Bbox, category: Category | 'all', status: Overall | 'all', q: string) =>
    ['places', bbox.join(','), category, status, q.trim().toLowerCase()] as const,
  place: (id: string) => ['place', id] as const,
  placeContributions: (id: string) => ['place-contributions', id] as const,
  myContributions: ['my-contributions'] as const,
  moderation: (status: string) => ['moderation', status] as const,
  me: ['me'] as const,
};
