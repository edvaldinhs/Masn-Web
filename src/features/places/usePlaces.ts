import { useQuery } from '@tanstack/react-query';
import { keepPreviousData } from '@tanstack/react-query';
import { apiFetch, isApiError } from '../../lib/apiClient';
import { bboxToString } from '../../lib/geo';
import { queryKeys } from '../../lib/queryKeys';
import {
  CRITERIA_FALLBACK,
  type Bbox,
  type Category,
  type CriterionCatalog,
  type ListMeta,
  type Overall,
  type Place,
} from '../../types/api';

export interface PlacesResponse {
  data: Place[];
  meta: ListMeta;
}

/** Só repetimos erros 5xx; erros de validação (4xx) não devem gerar tráfego inútil. */
const retryPolicy = (failureCount: number, error: unknown) =>
  isApiError(error) && error.status >= 500 ? failureCount < 2 : false;

export function usePlacesByBounds(
  bbox: Bbox | null,
  category: Category | 'all',
  status: Overall | 'all',
  q: string,
) {
  return useQuery<PlacesResponse>({
    queryKey: queryKeys.places(bbox ?? [0, 0, 0, 0], category, status, q),
    enabled: Boolean(bbox),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    retry: retryPolicy,
    queryFn: ({ signal }) => {
      // bbox é não-nulo quando enabled = true.
      const params = new URLSearchParams({ bbox: bboxToString(bbox as Bbox), limit: '50' });
      if (category !== 'all') params.set('category', category);
      if (status !== 'all') params.set('status', status);
      if (q.trim()) params.set('q', q.trim());
      return apiFetch<PlacesResponse>(`/places?${params.toString()}`, { signal });
    },
  });
}

export function usePlace(id: string | undefined) {
  return useQuery<{ data: Place }>({
    queryKey: queryKeys.place(id ?? ''),
    enabled: Boolean(id),
    staleTime: 5 * 60_000,
    retry: retryPolicy,
    queryFn: ({ signal }) => apiFetch<{ data: Place }>(`/places/${encodeURIComponent(id ?? '')}`, { signal }),
  });
}

export function useCriteria() {
  return useQuery<{ data: CriterionCatalog[] }>({
    queryKey: queryKeys.criteria,
    staleTime: 60 * 60_000,
    queryFn: ({ signal }) => apiFetch<{ data: CriterionCatalog[] }>('/criteria', { signal }),
  });
}

/** Rótulos do catálogo com fallback offline (a API pode estar indisponível). */
export function useCriteriaCatalog(): CriterionCatalog[] {
  const { data } = useCriteria();
  return data?.data?.length ? data.data : CRITERIA_FALLBACK;
}
