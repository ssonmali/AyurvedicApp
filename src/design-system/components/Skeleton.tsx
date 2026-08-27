import React, {memo, useEffect, useRef} from 'react';
import {Animated, Easing, type ViewStyle} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';

export interface SkeletonProps {
  readonly width?: ViewStyle['width'];
  readonly height?: number;
  readonly style?: ViewStyle;
}

/** Native-driven pulse so loading placeholders cost nothing on the JS thread. */
export const Skeleton = memo<SkeletonProps>(({width = '100%', height = 16, style}) => {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {width, height, borderRadius: theme.radius.sm, backgroundColor: theme.colors.skeleton, opacity},
        style,
      ]}
    />
  );
});

Skeleton.displayName = 'Skeleton';
