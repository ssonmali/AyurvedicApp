import {AppError} from '@core/errors/AppError';
import type {KeyValueStore} from './storage';

/**
 * Port for secrets (auth tokens, biometric material). Backed by Keychain /
 * EncryptedSharedPreferences in a native build; the in-memory implementation
 * below keeps tests and Metro-only runs working without native modules.
 */
export interface SecureStore extends KeyValueStore {
  readonly isSecure: boolean;
}

const memory = new Map<string, string>();

export const inMemorySecureStore: SecureStore = {
  isSecure: false,
  getItem: async key => memory.get(key) ?? null,
  setItem: async (key, value) => {
    memory.set(key, value);
  },
  removeItem: async key => {
    memory.delete(key);
  },
  multiRemove: async keys => keys.forEach(key => memory.delete(key)),
};

let secure: SecureStore = inMemorySecureStore;

export const setSecureStore = (next: SecureStore): void => {
  secure = next;
};

export const secureStorage = {
  get: (key: string) => secure.getItem(key),
  set: (key: string, value: string) => secure.setItem(key, value),
  remove: (key: string) => secure.removeItem(key),
  assertSecure(): void {
    if (!secure.isSecure) {
      throw new AppError({
        kind: 'unknown',
        message: 'Secure storage backend is not installed',
      });
    }
  },
};

export const SECURE_KEYS = {
  accessToken: 'amrutam.auth.access',
  refreshToken: 'amrutam.auth.refresh',
} as const;
