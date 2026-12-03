import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiFetch, isApiError } from '../../lib/apiClient';
import { queryKeys } from '../../lib/queryKeys';
import type { Contribution, ListMeta } from '../../types/api';

export interface ModerationQueueResponse {
  data: Contribution[];
  meta: ListMeta;
}

export interface ModerationQueueResult {
  data?: ModerationQueueResponse;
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

/** Fila de moderação por status, com páginas acumuladas. */
export function useModerationQueue(
  status: Contribution['status'],
  enabled: boolean,
): ModerationQueueResult {
  const query = useInfiniteQuery<ModerationQueueResponse, Error>({
    queryKey: queryKeys.moderation(status),
    enabled,
    initialPageParam: 1,
    staleTime: 15_000,
    retry: retryPolicy,
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasMore ? lastPage.meta.page + 1 : undefined,
    queryFn: ({ pageParam }) =>
      apiFetch<ModerationQueueResponse>(
        `/moderation/contributions?status=${status}&page=${pageParam}&limit=20`,
      ),
  });

  const data = useMemo<ModerationQueueResponse | undefined>(() => {
    const pages = query.data?.pages;
    if (!pages?.length) return undefined;
    return {
      data: pages.flatMap((page) => page.data),
      meta: pages[pages.length - 1].meta,
    };
  }, [query.data]);

  return { ...query, data };
}
