import {create} from 'zustand';
import {createLogger} from '@core/logging/logger';
import {STORAGE_KEYS, createTypedStore} from '@core/storage/storage';
import type {CartLine, CartTotals, Product} from '../types';

const log = createLogger('cart-store');

const MAX_QUANTITY_PER_LINE = 10;
const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 49;

const store = createTypedStore<CartLine[]>(STORAGE_KEYS.cart, raw =>
  Array.isArray(raw) ? (raw as CartLine[]) : [],
);

interface CartState {
  readonly lines: readonly CartLine[];
  readonly hydrated: boolean;
  hydrate(): Promise<void>;
  add(product: Product, quantity?: number): void;
  setQuantity(productId: string, quantity: number): void;
  remove(productId: string): void;
  clear(): void;
}

/**
 * The cart is pure client state and must survive a cold start with no network,
 * so it is a persisted Zustand store rather than a React Query cache entry.
 * Writes are fire-and-forget: the in-memory update is synchronous (no input
 * lag on +/- taps) and persistence catches up.
 */
export const useCartStore = create<CartState>((set, get) => {
  const commit = (lines: readonly CartLine[]): void => {
    set({lines});
    void store.write([...lines]);
  };

  return {
    lines: [],
    hydrated: false,

    async hydrate() {
      if (get().hydrated) {
        return;
      }
      const lines = (await store.read()) ?? [];
      set({lines, hydrated: true});
      log.info('Cart hydrated', {lines: lines.length});
    },

    add(product, quantity = 1) {
      const existing = get().lines.find(line => line.productId === product.id);
      if (existing) {
        get().setQuantity(product.id, existing.quantity + quantity);
        return;
      }
      commit([
        ...get().lines,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: Math.min(quantity, MAX_QUANTITY_PER_LINE),
          addedAt: Date.now(),
        },
      ]);
    },

    setQuantity(productId, quantity) {
      if (quantity <= 0) {
        get().remove(productId);
        return;
      }
      const clamped = Math.min(quantity, MAX_QUANTITY_PER_LINE);
      commit(
        get().lines.map(line =>
          line.productId === productId ? {...line, quantity: clamped} : line,
        ),
      );
    },

    remove(productId) {
      commit(get().lines.filter(line => line.productId !== productId));
    },

    clear() {
      commit([]);
    },
  };
});

/**
 * Totals are derived, never stored — storing them would create a second source
 * of truth that can drift from the lines.
 */
export const computeCartTotals = (lines: readonly CartLine[]): CartTotals => {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const discount = 0;
  return {
    itemCount,
    subtotal,
    discount,
    deliveryFee,
    total: subtotal - discount + deliveryFee,
  };
};

/** Stable primitive selectors — components re-render only on what they read. */
export const selectCartItemCount = (state: CartState): number =>
  state.lines.reduce((sum, line) => sum + line.quantity, 0);

export const selectQuantityFor =
  (productId: string) =>
  (state: CartState): number =>
    state.lines.find(line => line.productId === productId)?.quantity ?? 0;
