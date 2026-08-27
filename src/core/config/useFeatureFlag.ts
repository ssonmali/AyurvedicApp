import {useSyncExternalStore} from 'react';
import {
  type FeatureFlag,
  type FeatureFlagOverrides,
  isFeatureEnabled,
  setFeatureFlagOverrides,
} from './featureFlags';

const listeners = new Set<() => void>();

/**
 * Applies a remote-config payload. Notifying subscribers means a kill switch
 * takes effect on the next render rather than the next app launch.
 */
export const applyRemoteFlags = (overrides: FeatureFlagOverrides): void => {
  setFeatureFlagOverrides(overrides);
  listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useFeatureFlag = (flag: FeatureFlag): boolean =>
  useSyncExternalStore(
    subscribe,
    () => isFeatureEnabled(flag),
    () => isFeatureEnabled(flag),
  );
