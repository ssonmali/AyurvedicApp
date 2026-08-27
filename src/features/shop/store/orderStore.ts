import {create} from 'zustand';
import {AppError} from '@core/errors/AppError';
import {createLogger} from '@core/logging/logger';
import {enqueueSyncTask} from '@core/offline/syncQueue';
import {createTypedStore} from '@core/storage/storage';
import {createId} from '@core/utils/id';
import type {CartLine, Order, OrderStatus} from '../types';
import {computeCartTotals} from './cartStore';

const log = createLogger('order-store');

const STORAGE_KEY = 'amrutam.shop.orders.v1';

const store = createTypedStore<Order[]>(STORAGE_KEY, raw =>
  Array.isArray(raw) ? (raw as Order[]) : [],
);

interface OrderState {
  readonly orders: readonly Order[];
  readonly hydrated: boolean;
  hydrate(): Promise<void>;
  place(lines: readonly CartLine[]): Promise<Order>;
  markSynced(orderId: string, status: OrderStatus): void;
}

/**
 * Orders are placed locally and reconciled through the sync queue, exactly like
 * bookings — so checking out offline works and settles on reconnect.
 *
 * Unlike the wishlist, an order snapshots name, price and quantity. A receipt
 * must show what was actually paid, not what the catalogue says today.
 */
export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  hydrated: false,

  async hydrate() {
    if (get().hydrated) {
      return;
    }
    set({orders: (await store.read()) ?? [], hydrated: true});
  },

  async place(lines) {
    if (lines.length === 0) {
      throw new AppError({kind: 'client', message: 'Cannot place an empty order.'});
    }

    const order: Order = {
      id: createId('order'),
      lines: lines.map(line => ({
        productId: line.productId,
        name: line.name,
        price: line.price,
        quantity: line.quantity,
      })),
      totals: computeCartTotals(lines),
      placedAt: Date.now(),
      status: 'pending-sync',
    };

    const next = [order, ...get().orders];
    set({orders: next});
    await store.write(next);
    await enqueueSyncTask('order.create', {orderId: order.id});

    log.info('Order placed locally', {id: order.id, lines: order.lines.length});
    return order;
  },

  markSynced(orderId, status) {
    const next = get().orders.map(order =>
      order.id === orderId ? {...order, status} : order,
    );
    set({orders: next});
    void store.write(next);
  },
}));

/** Newest first — the store already prepends, this makes the intent explicit. */
export const selectOrders = (state: OrderState): readonly Order[] => state.orders;

/** Primitive-returning: safe to subscribe to directly. */
export const selectOrderCount = (state: OrderState): number => state.orders.length;

export const selectPendingOrderCount = (state: OrderState): number =>
  state.orders.reduce((count, order) => (order.status === 'pending-sync' ? count + 1 : count), 0);
