import {act, renderHook} from '@testing-library/react-native';
import {useProductFilters} from '@features/shop/hooks/useProductFilters';

describe('useProductFilters', () => {
  it('counts each independent filter dimension once', () => {
    const {result} = renderHook(() => useProductFilters());

    act(() => {
      result.current.actions.toggleCategory('oils');
      result.current.actions.toggleCategory('churna');
      result.current.actions.toggleBrand('Amrutam');
      result.current.actions.toggleInStock();
      result.current.actions.setPriceRange([0, 300]);
    });

    // two categories + one brand + in-stock + price band
    expect(result.current.activeCount).toBe(5);
  });

  it('toggles in-stock back off', () => {
    const {result} = renderHook(() => useProductFilters());
    act(() => result.current.actions.toggleInStock());
    expect(result.current.filters.inStockOnly).toBe(true);
    act(() => result.current.actions.toggleInStock());
    expect(result.current.filters.inStockOnly).toBe(false);
  });

  it('clears a price band by setting it to null', () => {
    const {result} = renderHook(() => useProductFilters());
    act(() => result.current.actions.setPriceRange([300, 700]));
    expect(result.current.filters.priceRange).toEqual([300, 700]);
    act(() => result.current.actions.setPriceRange(null));
    expect(result.current.filters.priceRange).toBeNull();
    expect(result.current.activeCount).toBe(0);
  });

  it('resets every dimension but keeps the query', () => {
    const {result} = renderHook(() => useProductFilters());

    act(() => {
      result.current.actions.setQuery('ashwagandha');
      result.current.actions.toggleConcern('sleep');
      result.current.actions.setMinRating(4);
      result.current.actions.setSort('price-asc');
    });
    act(() => result.current.actions.reset());

    expect(result.current.filters.query).toBe('ashwagandha');
    expect(result.current.filters.concerns).toEqual([]);
    expect(result.current.filters.minRating).toBe(0);
    expect(result.current.filters.sortBy).toBe('relevance');
    expect(result.current.activeCount).toBe(0);
  });
});
