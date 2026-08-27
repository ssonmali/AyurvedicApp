import {createLogger} from '@core/logging/logger';
import {type Session, useSessionStore} from './sessionStore';

const log = createLogger('session/refresh');

export type RefreshFn = (refreshToken: string) => Promise<Session>;

let refresh: RefreshFn | null = null;

/** Injected at bootstrap so this module does not depend on a feature's API. */
export const setRefreshFn = (fn: RefreshFn): void => {
  refresh = fn;
};

/**
 * Concurrent 401s must produce exactly one refresh request, not one per
 * in-flight call. Everyone awaits the same promise, and it is cleared once
 * settled so a later expiry can refresh again.
 */
let inFlight: Promise<boolean> | null = null;

export const refreshSession = (): Promise<boolean> => {
  if (inFlight) {
    return inFlight;
  }

  inFlight = (async (): Promise<boolean> => {
    const {session, signIn, expire} = useSessionStore.getState();

    if (!session || !refresh) {
      expire();
      return false;
    }

    try {
      const next = await refresh(session.refreshToken);
      await signIn(next);
      log.info('Session refreshed');
      return true;
    } catch (error) {
      log.warn('Refresh failed; session is dead', {error: String(error)});
      expire();
      return false;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
};

/** Test seam. */
export const resetRefreshState = (): void => {
  inFlight = null;
  refresh = null;
};
