import AsyncStorage from '@react-native-async-storage/async-storage';
import {createLogger} from '@core/logging/logger';

const log = createLogger('storage');

/**
 * Thin key-value port. Everything persistent goes through this interface so the
 * backing engine (AsyncStorage today, MMKV or SQLite later) is a one-file swap.
 */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  multiRemove(keys: readonly string[]): Promise<void>;
}

export const asyncStorageAdapter: KeyValueStore = {
  getItem: key => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: key => AsyncStorage.removeItem(key),
  multiRemove: keys => AsyncStorage.multiRemove([...keys]),
};

let store: KeyValueStore = asyncStorageAdapter;

export const setKeyValueStore = (next: KeyValueStore): void => {
  store = next;
};

/**
 * JSON-typed accessor. Corrupt payloads are dropped rather than thrown — a bad
 * cache entry must never brick app start.
 */
export const createTypedStore = <T>(key: string, parse: (raw: unknown) => T) => ({
  key,
  async read(): Promise<T | null> {
    try {
      const raw = await store.getItem(key);
      return raw == null ? null : parse(JSON.parse(raw) as unknown);
    } catch (error) {
      log.warn('Dropping unreadable cache entry', {key, error: String(error)});
      await store.removeItem(key).catch(() => undefined);
      return null;
    }
  },
  async write(value: T): Promise<void> {
    try {
      await store.setItem(key, JSON.stringify(value));
    } catch (error) {
      log.warn('Failed to persist value', {key, error: String(error)});
    }
  },
  clear: (): Promise<void> => store.removeItem(key),
});

export const STORAGE_KEYS = {
  queryCache: 'amrutam.query-cache.v1',
  cart: 'amrutam.shop.cart.v1',
  wishlist: 'amrutam.shop.wishlist.v1',
  bookings: 'amrutam.consultation.bookings.v1',
  syncQueue: 'amrutam.sync.queue.v1',
  themeMode: 'amrutam.theme.mode.v1',
  locale: 'amrutam.locale.v1',
} as const;
