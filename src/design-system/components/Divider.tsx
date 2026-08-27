import React, {memo} from 'react';
import {View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';

export const Divider = memo<{readonly spacing?: number}>(({spacing}) => {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: spacing ?? theme.spacing.md,
      }}
    />
  );
});

Divider.displayName = 'Divider';
