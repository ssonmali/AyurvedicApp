import {useCallback, useMemo} from 'react';
import {useInfiniteQuery} from '@tanstack/react-query';
import {queryKeys} from '@core/api/queryClient';
import {doctorApi} from '../api/doctorApi';
import type {Doctor, DoctorFilters} from '../types';

/**
 * Server-state hook for the doctor list. Pagination lives here so the screen
 * only deals with a flat array plus three booleans.
 */
export const useDoctors = (filters: DoctorFilters) => {
  const query = useInfiniteQuery({
    queryKey: queryKeys.doctors.list(filters),
    initialPageParam: null as string | null,
    queryFn: ({pageParam}) => doctorApi.list(filters, pageParam),
    getNextPageParam: page => page.nextCursor,
  });

  // Flatten once per page change, not on every render of every row.
  const doctors = useMemo<readonly Doctor[]>(
    () => query.data?.pages.flatMap(page => page.items) ?? [],
    [query.data],
  );

  // Depend on primitives plus the stable `fetchNextPage` reference — depending
  // on `query` itself would hand the list a new callback every render, which
  // re-arms `onEndReached` and walks the whole dataset in a loop.
  const {hasNextPage, isFetchingNextPage, fetchNextPage} = query;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    doctors,
    total: query.data?.pages[0]?.total ?? 0,
    isLoading: query.isPending,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isFetchingMore: query.isFetchingNextPage,
    error: query.error,
    refresh: query.refetch,
    loadMore,
  };
};
