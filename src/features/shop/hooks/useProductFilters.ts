import {useMemo, useReducer} from 'react';
import {
  DEFAULT_PRODUCT_FILTERS,
  type ProductCategory,
  type ProductFilters,
  type SortOption,
} from '../types';

type Action =
  | {type: 'set-query'; query: string}
  | {type: 'toggle-category'; value: ProductCategory}
  | {type: 'toggle-brand'; value: string}
  | {type: 'toggle-concern'; value: string}
  | {type: 'set-price-range'; value: readonly [number, number] | null}
  | {type: 'toggle-in-stock'}
  | {type: 'set-min-rating'; value: number}
  | {type: 'set-sort'; value: SortOption}
  | {type: 'reset'};

const toggle = <T>(list: readonly T[], value: T): readonly T[] =>
  list.includes(value) ? list.filter(item => item !== value) : [...list, value];

const reducer = (state: ProductFilters, action: Action): ProductFilters => {
  switch (action.type) {
    case 'set-query':
      return {...state, query: action.query};
    case 'toggle-category':
      return {...state, categories: toggle(state.categories, action.value)};
    case 'toggle-brand':
      return {...state, brands: toggle(state.brands, action.value)};
    case 'toggle-concern':
      return {...state, concerns: toggle(state.concerns, action.value)};
    case 'set-price-range':
      return {...state, priceRange: action.value};
    case 'toggle-in-stock':
      return {...state, inStockOnly: !state.inStockOnly};
    case 'set-min-rating':
      return {...state, minRating: action.value};
    case 'set-sort':
      return {...state, sortBy: action.value};
    case 'reset':
      return {...DEFAULT_PRODUCT_FILTERS, query: state.query};
  }
};

/** Mirrors `useDoctorFilters` deliberately — same shape, same guarantees. */
export const useProductFilters = () => {
  const [filters, dispatch] = useReducer(reducer, DEFAULT_PRODUCT_FILTERS);

  const actions = useMemo(
    () => ({
      setQuery: (query: string) => dispatch({type: 'set-query', query}),
      toggleCategory: (value: ProductCategory) => dispatch({type: 'toggle-category', value}),
      toggleBrand: (value: string) => dispatch({type: 'toggle-brand', value}),
      toggleConcern: (value: string) => dispatch({type: 'toggle-concern', value}),
      setPriceRange: (value: readonly [number, number] | null) =>
        dispatch({type: 'set-price-range', value}),
      toggleInStock: () => dispatch({type: 'toggle-in-stock'}),
      setMinRating: (value: number) => dispatch({type: 'set-min-rating', value}),
      setSort: (value: SortOption) => dispatch({type: 'set-sort', value}),
      reset: () => dispatch({type: 'reset'}),
    }),
    [],
  );

  const activeCount = useMemo(
    () =>
      filters.categories.length +
      filters.brands.length +
      filters.concerns.length +
      (filters.priceRange ? 1 : 0) +
      (filters.inStockOnly ? 1 : 0) +
      (filters.minRating > 0 ? 1 : 0),
    [filters],
  );

  return {filters, actions, activeCount};
};
