import {create} from 'zustand';
import {createLogger} from '@core/logging/logger';
import {SECURE_KEYS, secureStorage} from '@core/storage/secureStorage';

const log = createLogger('session');

export interface Session {
  readonly accessToken: string;
  readonly refreshToken: string;
  /** Epoch ms. Used to refresh proactively rather than waiting for a 401. */
  readonly expiresAt: number;
  readonly userId: string;
}

export type SessionStatus = 'unknown' | 'authenticated' | 'expired' | 'signed-out';

interface SessionState {
  readonly session: Session | null;
  readonly status: SessionStatus;
  hydrate(): Promise<void>;
  signIn(session: Session): Promise<void>;
  /** Marks the session dead without clearing storage — the UI can prompt. */
  expire(): void;
  signOut(): Promise<void>;
}

/**
 * Tokens live in secure storage, never in the query cache or AsyncStorage.
 * The store holds them in memory for the request path and mirrors the
 * lifecycle so screens can react to expiry.
 */
export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,
  status: 'unknown',

  async hydrate() {
    const [accessToken, refreshToken] = await Promise.all([
      secureStorage.get(SECURE_KEYS.accessToken),
      secureStorage.get(SECURE_KEYS.refreshToken),
    ]);

    if (!accessToken || !refreshToken) {
      set({session: null, status: 'signed-out'});
      return;
    }

    set({
      session: {accessToken, refreshToken, expiresAt: 0, userId: 'me'},
      status: 'authenticated',
    });
    log.info('Session restored from secure storage');
  },

  async signIn(session) {
    await Promise.all([
      secureStorage.set(SECURE_KEYS.accessToken, session.accessToken),
      secureStorage.set(SECURE_KEYS.refreshToken, session.refreshToken),
    ]);
    set({session, status: 'authenticated'});
  },

  expire() {
    if (get().status !== 'expired') {
      log.warn('Session expired');
      set({status: 'expired'});
    }
  },

  async signOut() {
    await Promise.all([
      secureStorage.remove(SECURE_KEYS.accessToken),
      secureStorage.remove(SECURE_KEYS.refreshToken),
    ]);
    set({session: null, status: 'signed-out'});
  },
}));

export const getAccessToken = (): string | null =>
  useSessionStore.getState().session?.accessToken ?? null;
