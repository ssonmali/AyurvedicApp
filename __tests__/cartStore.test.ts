import {act} from '@testing-library/react-native';
import {computeCartTotals, useCartStore} from '@features/shop/store/cartStore';
import type {Product} from '@features/shop/types';

const product = (overrides: Partial<Product> = {}): Product => ({
  id: 'prd_1',
  name: 'Ashwagandha Churna',
  brand: 'Amrutam',
  category: 'churna',
  price: 250,
  mrp: 300,
  rating: 4.5,
  reviewCount: 10,
  inStock: true,
  concerns: ['stress'],
  imageUrl: null,
  searchIndex: 'ashwagandha churna stress',
  ...overrides,
});

describe('cartStore', () => {
  beforeEach(() => {
    act(() => useCartStore.getState().clear());
  });

  it('adds a new line', () => {
    act(() => useCartStore.getState().add(product()));
    expect(useCartStore.getState().lines).toHaveLength(1);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(1);
  });

  it('merges a repeated add into the existing line', () => {
    act(() => {
      useCartStore.getState().add(product());
      useCartStore.getState().add(product(), 2);
    });
    expect(useCartStore.getState().lines).toHaveLength(1);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(3);
  });

  it('caps quantity at the per-line maximum', () => {
    act(() => useCartStore.getState().add(product(), 99));
    expect(useCartStore.getState().lines[0]?.quantity).toBe(10);
  });

  it('removes the line when quantity drops to zero', () => {
    act(() => {
      useCartStore.getState().add(product());
      useCartStore.getState().setQuantity('prd_1', 0);
    });
    expect(useCartStore.getState().lines).toHaveLength(0);
  });
});

describe('computeCartTotals', () => {
  it('returns a zeroed total for an empty cart with no delivery fee', () => {
    expect(computeCartTotals([])).toMatchObject({itemCount: 0, total: 0, deliveryFee: 0});
  });

  it('charges delivery below the free-delivery threshold', () => {
    const totals = computeCartTotals([
      {productId: 'a', name: 'A', price: 100, quantity: 2, addedAt: 0},
    ]);
    expect(totals.subtotal).toBe(200);
    expect(totals.deliveryFee).toBe(49);
    expect(totals.total).toBe(249);
  });

  it('waives delivery at or above the threshold', () => {
    const totals = computeCartTotals([
      {productId: 'a', name: 'A', price: 250, quantity: 2, addedAt: 0},
    ]);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.total).toBe(500);
  });
});
