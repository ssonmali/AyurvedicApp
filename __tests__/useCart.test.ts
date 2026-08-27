import {act, renderHook} from '@testing-library/react-native';
import {useCart} from '@features/shop/hooks/useCart';
import {useCartStore} from '@features/shop/store/cartStore';
import type {Product} from '@features/shop/types';

const product = (id: string, price: number): Product => ({
  id,
  name: `Product ${id}`,
  brand: 'Amrutam',
  category: 'churna',
  price,
  mrp: price + 50,
  rating: 4.2,
  reviewCount: 5,
  inStock: true,
  concerns: [],
  imageUrl: null,
  searchIndex: '',
});

describe('useCart', () => {
  beforeEach(() => {
    act(() => useCartStore.getState().clear());
  });

  it('reports an empty cart', () => {
    const {result} = renderHook(() => useCart());
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.totals.total).toBe(0);
  });

  it('recomputes totals when a line is added', () => {
    const {result} = renderHook(() => useCart());
    act(() => useCartStore.getState().add(product('a', 200), 2));

    expect(result.current.isEmpty).toBe(false);
    expect(result.current.totals.itemCount).toBe(2);
    expect(result.current.totals.subtotal).toBe(400);
    expect(result.current.totals.deliveryFee).toBe(49);
  });

  it('recomputes totals when a quantity changes', () => {
    const {result} = renderHook(() => useCart());
    act(() => useCartStore.getState().add(product('a', 300), 1));
    expect(result.current.totals.deliveryFee).toBe(49);

    act(() => useCartStore.getState().setQuantity('a', 2));
    expect(result.current.totals.subtotal).toBe(600);
    // Crossed the free-delivery threshold.
    expect(result.current.totals.deliveryFee).toBe(0);
    expect(result.current.totals.total).toBe(600);
  });

  it('returns a stable totals object while lines are unchanged', () => {
    const {result, rerender} = renderHook(() => useCart());
    act(() => useCartStore.getState().add(product('a', 100)));
    const first = result.current.totals;
    rerender({});
    expect(result.current.totals).toBe(first);
  });
});
