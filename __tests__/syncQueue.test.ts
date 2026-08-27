import {AppError} from '@core/errors/AppError';
import {
  drainSyncQueue,
  enqueueSyncTask,
  getPendingTasks,
  registerSyncHandler,
  resetSyncQueue,
} from '@core/offline/syncQueue';

describe('syncQueue', () => {
  beforeEach(async () => {
    await resetSyncQueue();
  });

  it('drains tasks in FIFO order', async () => {
    const seen: string[] = [];
    registerSyncHandler<{id: string}>('booking.create', async payload => {
      seen.push(payload.id);
    });

    await enqueueSyncTask('booking.create', {id: 'first'});
    await enqueueSyncTask('booking.create', {id: 'second'});

    const result = await drainSyncQueue();

    expect(seen).toEqual(['first', 'second']);
    expect(result.synced).toBe(2);
    expect(getPendingTasks()).toHaveLength(0);
  });

  it('keeps a retryable failure at the head of the queue', async () => {
    let attempts = 0;
    registerSyncHandler<{id: string}>('booking.create', async () => {
      attempts += 1;
      throw new AppError({kind: 'network', message: 'offline'});
    });

    await enqueueSyncTask('booking.create', {id: 'first'});
    await enqueueSyncTask('booking.create', {id: 'second'});

    await drainSyncQueue();

    expect(attempts).toBe(1); // stopped at the head, did not skip ahead
    expect(getPendingTasks()).toHaveLength(2);
    expect(getPendingTasks()[0]?.attempts).toBe(1);
  });

  it('drops a task that fails permanently instead of blocking the queue', async () => {
    const seen: string[] = [];
    registerSyncHandler<{id: string}>('booking.create', async payload => {
      if (payload.id === 'poison') {
        throw new AppError({kind: 'client', message: 'bad request', status: 400});
      }
      seen.push(payload.id);
    });

    await enqueueSyncTask('booking.create', {id: 'poison'});
    await enqueueSyncTask('booking.create', {id: 'good'});

    const result = await drainSyncQueue();

    expect(result).toEqual({synced: 1, failed: 1});
    expect(seen).toEqual(['good']);
    expect(getPendingTasks()).toHaveLength(0);
  });

  it('assigns a distinct idempotency key per task', async () => {
    registerSyncHandler('booking.create', async () => undefined);
    const a = await enqueueSyncTask('booking.create', {id: 'a'});
    const b = await enqueueSyncTask('booking.create', {id: 'b'});
    expect(a.idempotencyKey).not.toEqual(b.idempotencyKey);
  });
});
