import {useMemo} from 'react';
import {useQueries} from '@tanstack/react-query';
import {useShallow} from 'zustand/react/shallow';
import {queryKeys} from '@core/api/queryClient';
import {productApi} from '../api/productApi';
import {useWishlistStore} from '../store/wishlistStore';
import type {Product} from '../types';

/**
 * The wishlist persists ids only — a product's price and stock must not be
 * frozen at the moment it was saved. The rows are hydrated through the same
 * detail queries the product page uses, so an already-viewed product resolves
 * from cache and works offline.
 */
export const useWishlistProducts = () => {
  const ids = useWishlistStore(useShallow(state => [...state.ids]));

  const results = useQueries({
    queries: ids.map(id => ({
      queryKey: queryKeys.products.detail(id),
      queryFn: () => productApi.detail(id),
    })),
  });

  const products = useMemo<readonly Product[]>(
    () => results.flatMap(result => (result.data ? [result.data] : [])),
    [results],
  );

  return {
    products,
    // Only "loading" while nothing is resolved yet; a partially loaded list is
    // more useful than a spinner.
    isLoading: results.length > 0 && products.length === 0 && results.some(r => r.isPending),
    total: ids.length,
  };
};
