import {useCallback, useMemo} from 'react';
import {useInfiniteQuery} from '@tanstack/react-query';
import {queryKeys} from '@core/api/queryClient';
import {productApi} from '../api/productApi';
import type {Product, ProductFilters} from '../types';

/** Infinite scroll over the 20k-product catalogue. */
export const useProducts = (filters: ProductFilters) => {
  const query = useInfiniteQuery({
    queryKey: queryKeys.products.list(filters),
    initialPageParam: null as string | null,
    queryFn: ({pageParam}) => productApi.list(filters, pageParam),
    getNextPageParam: page => page.nextCursor,
  });

  const products = useMemo<readonly Product[]>(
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
    products,
    total: query.data?.pages[0]?.total ?? 0,
    isLoading: query.isPending,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isFetchingMore: query.isFetchingNextPage,
    error: query.error,
    refresh: query.refetch,
    loadMore,
  };
};
