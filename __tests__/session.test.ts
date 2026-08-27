import {refreshSession, resetRefreshState, setRefreshFn} from '@core/auth/refreshSession';
import {useSessionStore, type Session} from '@core/auth/sessionStore';

const session = (accessToken: string): Session => ({
  accessToken,
  refreshToken: 'refresh_1',
  expiresAt: Date.now() + 3_600_000,
  userId: 'me',
});

describe('refreshSession', () => {
  beforeEach(() => {
    resetRefreshState();
    useSessionStore.setState({session: session('access_1'), status: 'authenticated'});
  });

  it('swaps in the new token on success', async () => {
    setRefreshFn(async () => session('access_2'));

    await expect(refreshSession()).resolves.toBe(true);
    expect(useSessionStore.getState().session?.accessToken).toBe('access_2');
    expect(useSessionStore.getState().status).toBe('authenticated');
  });

  it('coalesces concurrent refreshes into a single request', async () => {
    let calls = 0;
    setRefreshFn(async () => {
      calls += 1;
      await new Promise(resolve => setTimeout(resolve, 20));
      return session('access_2');
    });

    // Three requests hit a 401 at once — only one refresh should go out.
    const results = await Promise.all([refreshSession(), refreshSession(), refreshSession()]);

    expect(calls).toBe(1);
    expect(results).toEqual([true, true, true]);
  });

  it('allows a later refresh after the first one settles', async () => {
    let calls = 0;
    setRefreshFn(async () => {
      calls += 1;
      return session(`access_${calls + 1}`);
    });

    await refreshSession();
    await refreshSession();

    expect(calls).toBe(2);
  });

  it('expires the session when refresh fails', async () => {
    setRefreshFn(async () => {
      throw new Error('refresh token rejected');
    });

    await expect(refreshSession()).resolves.toBe(false);
    expect(useSessionStore.getState().status).toBe('expired');
  });

  it('expires immediately when there is no session to refresh', async () => {
    useSessionStore.setState({session: null, status: 'signed-out'});
    setRefreshFn(async () => session('access_2'));

    await expect(refreshSession()).resolves.toBe(false);
    expect(useSessionStore.getState().status).toBe('expired');
  });

  it('does not retry a failed refresh from the same in-flight promise', async () => {
    let calls = 0;
    setRefreshFn(async () => {
      calls += 1;
      throw new Error('nope');
    });

    await Promise.all([refreshSession(), refreshSession()]);
    expect(calls).toBe(1);
  });
});
