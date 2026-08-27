import {AppError} from '@core/errors/AppError';

export const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new AppError({kind: 'cancelled', message: 'Aborted'}));
    });
  });

export interface BackoffOptions {
  readonly attempt: number;
  readonly baseMs?: number;
  readonly maxMs?: number;
  /** Deterministic jitter source — injected so tests stay reproducible. */
  readonly random?: () => number;
}

/** Exponential backoff with full jitter, capped. */
export const backoffDelay = ({
  attempt,
  baseMs = 300,
  maxMs = 15_000,
  random = Math.random,
}: BackoffOptions): number => {
  const exponential = Math.min(maxMs, baseMs * 2 ** Math.max(0, attempt));
  return Math.round(exponential * (0.5 + random() * 0.5));
};

/** Rejects with a `timeout` AppError if the promise outlives `ms`. */
export const withTimeout = async <T>(
  promise: Promise<T>,
  ms: number,
  label = 'operation',
): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () =>
            reject(
              new AppError({kind: 'timeout', message: `${label} timed out after ${ms}ms`}),
            ),
          ms,
        );
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};
