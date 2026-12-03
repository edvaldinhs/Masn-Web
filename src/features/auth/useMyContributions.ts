import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiFetch, isApiError } from '../../lib/apiClient';
import { queryKeys } from '../../lib/queryKeys';
import type { Contribution, ListMeta } from '../../types/api';

export interface MyContributionsResponse {
  data: Contribution[];
  meta: ListMeta;
}

export interface MyContributionsResult {
  data?: MyContributionsResponse;
  error: Error | null;
  isPending: boolean;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => Promise<unknown>;
  refetch: () => Promise<unknown>;
}

const retryPolicy = (failureCount: number, error: unknown) =>
  isApiError(error) && error.status >= 500 ? failureCount < 2 : false;

/** Histórico de contribuições do usuário autenticado (páginas acumuladas). */
export function useMyContributions(enabled: boolean): MyContributionsResult {
  const query = useInfiniteQuery<MyContributionsResponse, Error>({
    queryKey: queryKeys.myContributions,
    enabled,
    initialPageParam: 1,
    staleTime: 30_000,
    retry: retryPolicy,
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasMore ? lastPage.meta.page + 1 : undefined,
    queryFn: ({ pageParam }) =>
      apiFetch<MyContributionsResponse>(`/me/contributions?page=${pageParam}&limit=20`),
  });

  const data = useMemo<MyContributionsResponse | undefined>(() => {
    const pages = query.data?.pages;
    if (!pages?.length) return undefined;
    return {
      data: pages.flatMap((page) => page.data),
      meta: pages[pages.length - 1].meta,
    };
  }, [query.data]);

  return { ...query, data };
}
