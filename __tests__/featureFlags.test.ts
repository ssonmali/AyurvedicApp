import {isFeatureEnabled, setFeatureFlagOverrides} from '@core/config/featureFlags';
import {applyRemoteFlags, useFeatureFlag} from '@core/config/useFeatureFlag';
import {act, renderHook} from '@testing-library/react-native';

describe('feature flags', () => {
  afterEach(() => setFeatureFlagOverrides({}));

  it('falls back to the local default when nothing overrides it', () => {
    expect(isFeatureEnabled('shopWishlist')).toBe(true);
    expect(isFeatureEnabled('biometricUnlock')).toBe(false);
  });

  it('lets a remote payload turn a feature off', () => {
    applyRemoteFlags({shopWishlist: false});
    expect(isFeatureEnabled('shopWishlist')).toBe(false);
  });

  it('lets a remote payload turn a feature on', () => {
    applyRemoteFlags({biometricUnlock: true});
    expect(isFeatureEnabled('biometricUnlock')).toBe(true);
  });

  it('leaves unlisted flags at their defaults', () => {
    applyRemoteFlags({shopWishlist: false});
    expect(isFeatureEnabled('offlineBookingQueue')).toBe(true);
  });

  it('re-renders subscribed components so a kill switch applies without a relaunch', () => {
    const {result} = renderHook(() => useFeatureFlag('shopWishlist'));
    expect(result.current).toBe(true);

    act(() => applyRemoteFlags({shopWishlist: false}));

    expect(result.current).toBe(false);
  });

  it('stops re-rendering a component once it unmounts', () => {
    const {result, unmount} = renderHook(() => useFeatureFlag('shopWishlist'));
    unmount();
    act(() => applyRemoteFlags({shopWishlist: false}));
    // No throw, and the unmounted hook keeps its last value.
    expect(result.current).toBe(true);
  });
});
