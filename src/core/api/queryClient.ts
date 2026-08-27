import {QueryClient} from '@tanstack/react-query';
import {isAppError} from '@core/errors/AppError';

/**
 * Server state lives here; client state lives in Zustand. Defaults are tuned
 * for an offline-first app: cached data is served immediately, revalidated in
 * the background, and never retried on errors that retrying cannot fix.
 */
export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 24 * 60 * 60 * 1000, // survive an app session for offline reads
        retry: (failureCount, error) =>
          isAppError(error) ? error.retryable && failureCount < 2 : failureCount < 2,
        refetchOnReconnect: true,
        refetchOnWindowFocus: false,
        networkMode: 'offlineFirst',
      },
      mutations: {
        retry: 0,
        networkMode: 'offlineFirst',
      },
    },
  });

/** Centralised key factory — prevents typo-driven cache misses across modules. */
export const queryKeys = {
  doctors: {
    all: ['doctors'] as const,
    list: (filters: unknown) => ['doctors', 'list', filters] as const,
    detail: (id: string) => ['doctors', 'detail', id] as const,
    slots: (id: string, date: string) => ['doctors', id, 'slots', date] as const,
  },
  products: {
    all: ['products'] as const,
    list: (filters: unknown) => ['products', 'list', filters] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },
  records: {
    all: ['records'] as const,
    list: (filters: unknown) => ['records', 'list', filters] as const,
    detail: (id: string) => ['records', 'detail', id] as const,
  },
  bookings: {
    upcoming: ['bookings', 'upcoming'] as const,
  },
} as const;
