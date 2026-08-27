import {env} from '@core/config/env';
import {AppError} from '@core/errors/AppError';
import {createLogger} from '@core/logging/logger';
import {backoffDelay, sleep} from '@core/utils/async';

const log = createLogger('http');

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface RequestOptions<TBody = unknown> {
  readonly method?: HttpMethod;
  readonly path: string;
  readonly query?: Record<string, string | number | boolean | undefined>;
  readonly body?: TBody;
  readonly headers?: Record<string, string>;
  readonly timeoutMs?: number;
  readonly retries?: number;
  readonly signal?: AbortSignal;
  /** Skip auth header injection (login/refresh endpoints). */
  readonly anonymous?: boolean;
}

export interface Interceptors {
  /** Mutate/augment the request just before it goes out. */
  onRequest?: (options: RequestOptions) => Promise<RequestOptions> | RequestOptions;
  /** Return `true` to retry the request once (used by token refresh). */
  onUnauthorized?: () => Promise<boolean>;
}

const interceptors: Interceptors = {};

export const setInterceptors = (next: Interceptors): void => {
  Object.assign(interceptors, next);
};

const buildUrl = (path: string, query?: RequestOptions['query']): string => {
  const base = `${env.apiBaseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  if (!query) {
    return base;
  }
  const params = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return params.length ? `${base}?${params.join('&')}` : base;
};

const toAppError = (error: unknown, path: string): AppError => {
  if (error instanceof AppError) {
    return error;
  }
  if (error instanceof Error && error.name === 'AbortError') {
    return new AppError({kind: 'cancelled', message: 'Request cancelled', context: {path}});
  }
  return new AppError({
    kind: 'network',
    message: error instanceof Error ? error.message : 'Network request failed',
    cause: error,
    context: {path},
  });
};

const errorKindForStatus = (status: number): AppError['kind'] => {
  if (status === 401 || status === 403) {
    return 'unauthorized';
  }
  if (status === 409) {
    return 'conflict';
  }
  if (status >= 500) {
    return 'server';
  }
  return 'client';
};

/**
 * Parses the body defensively: an empty 200 and a malformed JSON payload are
 * both real production cases and must surface as typed errors, not `undefined`
 * leaking into feature code.
 */
const parseBody = async <T>(response: Response, path: string): Promise<T> => {
  const text = await response.text();
  if (text.trim().length === 0) {
    throw new AppError({
      kind: 'parse',
      message: 'Empty response body',
      status: response.status,
      context: {path},
    });
  }
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new AppError({
      kind: 'parse',
      message: 'Invalid JSON in response',
      status: response.status,
      cause: error,
      context: {path, preview: text.slice(0, 120)},
    });
  }
};

const executeOnce = async <T>(options: RequestOptions): Promise<T> => {
  const {path, method = 'GET', body, headers, timeoutMs = env.apiTimeoutMs} = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  options.signal?.addEventListener('abort', () => controller.abort());

  try {
    const response = await fetch(buildUrl(path, options.query), {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : {'Content-Type': 'application/json'}),
        ...headers,
      },
      ...(body === undefined ? {} : {body: JSON.stringify(body)}),
    });

    if (!response.ok) {
      throw new AppError({
        kind: errorKindForStatus(response.status),
        message: `Request failed with status ${response.status}`,
        status: response.status,
        context: {path},
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }
    return await parseBody<T>(response, path);
  } catch (error) {
    if (controller.signal.aborted && !options.signal?.aborted) {
      throw new AppError({
        kind: 'timeout',
        message: `Request to ${path} timed out after ${timeoutMs}ms`,
        context: {path},
      });
    }
    throw toAppError(error, path);
  } finally {
    clearTimeout(timer);
  }
};

/**
 * The only place the app talks to the network. Owns timeouts, retry with
 * jittered backoff, error normalisation and the 401-refresh handshake.
 */
export const request = async <T>(options: RequestOptions): Promise<T> => {
  const maxRetries = options.retries ?? (options.method && options.method !== 'GET' ? 0 : 2);
  let refreshed = false;

  for (let attempt = 0; ; attempt += 1) {
    const prepared = (await interceptors.onRequest?.(options)) ?? options;
    try {
      return await executeOnce<T>(prepared);
    } catch (error) {
      const appError = AppError.from(error);

      if (appError.kind === 'unauthorized' && !refreshed && interceptors.onUnauthorized) {
        refreshed = true;
        if (await interceptors.onUnauthorized()) {
          continue;
        }
      }

      if (!appError.retryable || attempt >= maxRetries) {
        log.warn('Request failed', {
          path: options.path,
          kind: appError.kind,
          attempt,
        });
        throw appError;
      }

      const delay = backoffDelay({attempt});
      log.debug('Retrying request', {path: options.path, attempt, delay});
      await sleep(delay);
    }
  }
};

export const httpClient = {
  get: <T>(path: string, options: Omit<RequestOptions, 'path' | 'method'> = {}) =>
    request<T>({...options, path, method: 'GET'}),
  post: <T>(path: string, body?: unknown, options: Omit<RequestOptions, 'path' | 'method' | 'body'> = {}) =>
    request<T>({...options, path, method: 'POST', body}),
  patch: <T>(path: string, body?: unknown, options: Omit<RequestOptions, 'path' | 'method' | 'body'> = {}) =>
    request<T>({...options, path, method: 'PATCH', body}),
  delete: <T>(path: string, options: Omit<RequestOptions, 'path' | 'method'> = {}) =>
    request<T>({...options, path, method: 'DELETE'}),
};
