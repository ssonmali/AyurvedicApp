import {httpClient} from '@core/api/httpClient';
import {parseResponse} from '@core/api/schema';
import {type Session} from '@core/auth/sessionStore';
import {env} from '@core/config/env';
import {z} from 'zod';

const sessionSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresAt: z.number(),
  userId: z.string(),
});

/** Mock refresh: issues a fresh token pair one hour out. */
const mockRefresh = async (refreshToken: string): Promise<Session> => {
  await new Promise(resolve => setTimeout(resolve, 120));
  return {
    accessToken: `mock_access_${Date.now().toString(36)}`,
    refreshToken,
    expiresAt: Date.now() + 60 * 60 * 1000,
    userId: 'me',
  };
};

export const authApi = {
  async refresh(refreshToken: string): Promise<Session> {
    if (env.enableMockServer) {
      return mockRefresh(refreshToken);
    }
    // `anonymous` so the interceptor does not attach the dead access token.
    const data = await httpClient.post<unknown>(
      '/auth/refresh',
      {refreshToken},
      {anonymous: true, retries: 0},
    );
    return parseResponse(sessionSchema, data, 'auth.refresh');
  },
};
