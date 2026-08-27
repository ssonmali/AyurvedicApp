import {setInterceptors} from '@core/api/httpClient';
import {createLogger} from '@core/logging/logger';
import {refreshSession} from './refreshSession';
import {getAccessToken} from './sessionStore';

const log = createLogger('auth/interceptors');

/**
 * Connects the session layer to the HTTP client. This is the only place the
 * two know about each other: `httpClient` exposes hooks, the auth module fills
 * them in, and no feature module touches either.
 *
 * On a 401 the client calls `onUnauthorized` once per request. Returning true
 * tells it to replay the request with the refreshed token; false lets the
 * `unauthorized` error surface so the UI can prompt for sign-in.
 */
export const installAuthInterceptors = (): void => {
  setInterceptors({
    onRequest: options => {
      if (options.anonymous) {
        return options;
      }
      const token = getAccessToken();
      if (!token) {
        return options;
      }
      return {
        ...options,
        headers: {...options.headers, Authorization: `Bearer ${token}`},
      };
    },

    onUnauthorized: async () => {
      log.info('Got 401 — attempting refresh');
      return refreshSession();
    },
  });
};
