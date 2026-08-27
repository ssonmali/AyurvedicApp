import {createLogger} from '@core/logging/logger';
import {isOnline, startConnectivityMonitor} from './connectivity';
import {drainSyncQueue, hydrateSyncQueue} from './syncQueue';

const log = createLogger('sync-manager');

const POLL_INTERVAL_MS = 5_000;

/**
 * Owns the "when do we sync" policy: on app start, and on every offline→online
 * transition. Feature code only enqueues tasks; it never decides timing.
 *
 * NetInfo events are supplemented with a slow poll because on Android a
 * transition can be reported before the interface is actually usable.
 */
export const startSyncManager = (): (() => void) => {
  let wasOnline = isOnline();

  void hydrateSyncQueue().then(() => drainSyncQueue());

  const stopMonitor = startConnectivityMonitor();

  const poll = setInterval(() => {
    const online = isOnline();
    if (online && !wasOnline) {
      log.info('Connection restored — draining queue');
      void drainSyncQueue();
    }
    wasOnline = online;
  }, POLL_INTERVAL_MS);

  return () => {
    clearInterval(poll);
    stopMonitor();
  };
};
