import {createLogger} from '@core/logging/logger';
import {AppError} from '@core/errors/AppError';
import {STORAGE_KEYS, createTypedStore} from '@core/storage/storage';
import {createId} from '@core/utils/id';

const log = createLogger('sync-queue');

export type SyncTaskType = 'booking.create' | 'booking.cancel' | 'order.create' | 'cart.sync';

export interface SyncTask<TPayload = unknown> {
  readonly id: string;
  readonly type: SyncTaskType;
  readonly payload: TPayload;
  readonly createdAt: number;
  readonly attempts: number;
  /** Server-side idempotency key so a replayed task cannot double-book. */
  readonly idempotencyKey: string;
}

export type SyncHandler<TPayload = never> = (payload: TPayload) => Promise<void>;

const MAX_ATTEMPTS = 5;

const store = createTypedStore<SyncTask[]>(STORAGE_KEYS.syncQueue, raw =>
  Array.isArray(raw) ? (raw as SyncTask[]) : [],
);

const handlers = new Map<SyncTaskType, SyncHandler<never>>();
let queue: SyncTask[] = [];
let hydrated = false;
let draining = false;

export const registerSyncHandler = <TPayload>(
  type: SyncTaskType,
  handler: SyncHandler<TPayload>,
): void => {
  handlers.set(type, handler as SyncHandler<never>);
};

const persist = (): Promise<void> => store.write(queue);

export const hydrateSyncQueue = async (): Promise<void> => {
  if (hydrated) {
    return;
  }
  queue = (await store.read()) ?? [];
  hydrated = true;
  log.info('Sync queue hydrated', {pending: queue.length});
};

export const enqueueSyncTask = async <TPayload>(
  type: SyncTaskType,
  payload: TPayload,
): Promise<SyncTask<TPayload>> => {
  await hydrateSyncQueue();
  const task: SyncTask<TPayload> = {
    id: createId('task'),
    type,
    payload,
    createdAt: Date.now(),
    attempts: 0,
    idempotencyKey: createId('idem'),
  };
  queue = [...queue, task as SyncTask];
  await persist();
  log.debug('Task enqueued', {type, id: task.id});
  return task;
};

export const getPendingTasks = (): readonly SyncTask[] => queue;

/**
 * Drains FIFO. A task that fails with a retryable error stays at the head and
 * is retried on the next drain; a permanent failure is dropped after
 * MAX_ATTEMPTS so a poison message cannot block the queue forever.
 */
export const drainSyncQueue = async (): Promise<{synced: number; failed: number}> => {
  await hydrateSyncQueue();
  if (draining) {
    return {synced: 0, failed: 0};
  }
  draining = true;
  let synced = 0;
  let failed = 0;

  try {
    while (queue.length > 0) {
      const [task, ...rest] = queue as [SyncTask, ...SyncTask[]];
      const handler = handlers.get(task.type);

      if (!handler) {
        log.warn('No handler registered; dropping task', {type: task.type});
        queue = rest;
        failed += 1;
        continue;
      }

      try {
        await (handler as SyncHandler<unknown>)(task.payload);
        queue = rest;
        synced += 1;
      } catch (error) {
        const appError = AppError.from(error);
        const attempts = task.attempts + 1;

        if (!appError.retryable || attempts >= MAX_ATTEMPTS) {
          log.warn('Dropping task after permanent failure', {
            type: task.type,
            attempts,
            kind: appError.kind,
          });
          queue = rest;
          failed += 1;
          continue;
        }

        queue = [{...task, attempts}, ...rest];
        break; // preserve ordering; retry on the next drain
      }
    }
  } finally {
    await persist();
    draining = false;
  }

  log.info('Drain complete', {synced, failed, remaining: queue.length});
  return {synced, failed};
};

/** Test seam. */
export const resetSyncQueue = async (): Promise<void> => {
  queue = [];
  hydrated = false;
  await store.clear();
};
