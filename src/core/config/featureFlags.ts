import {env} from './env';

/**
 * Local flag defaults. `useFeatureFlag` reads these, then lets a remote-config
 * payload override them at runtime — so shipping a kill switch never needs a
 * new build.
 */
export const FEATURE_FLAGS = {
  shopWishlist: true,
  offlineBookingQueue: true,
  biometricUnlock: false,
  recordsAttachmentPreview: true,
  darkMode: true,
  devTools: !env.name.startsWith('prod'),
} as const;

export type FeatureFlag = keyof typeof FEATURE_FLAGS;
export type FeatureFlagOverrides = Partial<Record<FeatureFlag, boolean>>;

let overrides: FeatureFlagOverrides = {};

export const setFeatureFlagOverrides = (next: FeatureFlagOverrides): void => {
  overrides = next;
};

export const isFeatureEnabled = (flag: FeatureFlag): boolean =>
  overrides[flag] ?? FEATURE_FLAGS[flag];
