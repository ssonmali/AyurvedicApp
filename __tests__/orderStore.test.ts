import {AppError} from '@core/errors/AppError';
import {getPendingTasks, resetSyncQueue} from '@core/offline/syncQueue';
import {
  selectOrderCount,
  selectPendingOrderCount,
  useOrderStore,
} from '@features/shop/store/orderStore';
import type {CartLine} from '@features/shop/types';

const line = (productId: string, price: number, quantity = 1): CartLine => ({
  productId,
  name: `Product ${productId}`,
  price,
  quantity,
  addedAt: Date.now(),
});

describe('orderStore', () => {
  beforeEach(async () => {
    useOrderStore.setState({orders: [], hydrated: true});
    await resetSyncQueue();
  });

  it('places an order as pending-sync and queues it', async () => {
    const order = await useOrderStore.getState().place([line('a', 200, 2)]);

    expect(order.status).toBe('pending-sync');
    expect(useOrderStore.getState().orders).toHaveLength(1);
    expect(getPendingTasks()).toHaveLength(1);
    expect(getPendingTasks()[0]?.type).toBe('order.create');
  });

  it('refuses to place an empty order', async () => {
    await expect(useOrderStore.getState().place([])).rejects.toBeInstanceOf(AppError);
    expect(getPendingTasks()).toHaveLength(0);
  });

  it('snapshots the price paid rather than referencing the catalogue', async () => {
    const order = await useOrderStore.getState().place([line('a', 250, 2)]);

    expect(order.lines[0]).toMatchObject({productId: 'a', price: 250, quantity: 2});
    expect(order.totals.subtotal).toBe(500);
    // 500 is over the free-delivery threshold.
    expect(order.totals.deliveryFee).toBe(0);
    expect(order.totals.total).toBe(500);
  });

  it('charges delivery on a small order, matching the cart', async () => {
    const order = await useOrderStore.getState().place([line('a', 100, 1)]);
    expect(order.totals.deliveryFee).toBe(49);
    expect(order.totals.total).toBe(149);
  });

  it('keeps orders newest-first', async () => {
    const first = await useOrderStore.getState().place([line('a', 100)]);
    const second = await useOrderStore.getState().place([line('b', 100)]);

    expect(useOrderStore.getState().orders.map(o => o.id)).toEqual([second.id, first.id]);
  });

  it('flips an order to confirmed once its sync task lands', async () => {
    const order = await useOrderStore.getState().place([line('a', 100)]);
    expect(selectPendingOrderCount(useOrderStore.getState())).toBe(1);

    useOrderStore.getState().markSynced(order.id, 'confirmed');

    expect(useOrderStore.getState().orders[0]?.status).toBe('confirmed');
    expect(selectPendingOrderCount(useOrderStore.getState())).toBe(0);
    expect(selectOrderCount(useOrderStore.getState())).toBe(1);
  });

  it('gives each order a distinct sync task', async () => {
    await useOrderStore.getState().place([line('a', 100)]);
    await useOrderStore.getState().place([line('b', 100)]);

    const tasks = getPendingTasks();
    expect(tasks).toHaveLength(2);
    expect(tasks[0]?.idempotencyKey).not.toEqual(tasks[1]?.idempotencyKey);
  });
});
