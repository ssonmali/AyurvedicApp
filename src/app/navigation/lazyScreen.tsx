import React, {Suspense, lazy, type ComponentType} from 'react';
import {View} from 'react-native';
import {Skeleton} from '@ds/components/Skeleton';
import {useTheme} from '@ds/theme/ThemeProvider';

const ScreenFallback = () => {
  const theme = useTheme();
  return (
    <View
      accessibilityLabel="Loading screen"
      style={{flex: 1, padding: theme.spacing.lg, backgroundColor: theme.colors.background}}>
      <Skeleton height={28} style={{marginBottom: theme.spacing.md}} />
      <Skeleton height={18} width="60%" style={{marginBottom: theme.spacing.xl}} />
      <Skeleton height={120} />
    </View>
  );
};

/**
 * Defers a screen's module evaluation until it is first navigated to.
 *
 * Metro ships one bundle, so this is not code splitting — but it does keep a
 * screen's module graph (its hooks, its API client, its heavy children) out of
 * the work done during app start. Only the first tab's list screen is
 * evaluated before the first frame; detail, cart and checkout screens pay
 * their cost when the user actually opens them.
 */
export const lazyScreen = <P extends object>(
  loader: () => Promise<{default: ComponentType<P>}>,
): ComponentType<P> => {
  const Lazy = lazy(loader);
  const Wrapped = (props: P) => (
    <Suspense fallback={<ScreenFallback />}>
      <Lazy {...props} />
    </Suspense>
  );
  Wrapped.displayName = 'LazyScreen';
  return Wrapped;
};
