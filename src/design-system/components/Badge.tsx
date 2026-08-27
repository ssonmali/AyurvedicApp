import React, {memo} from 'react';
import {View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  readonly label: string;
  readonly tone?: BadgeTone;
  readonly testID?: string;
}

/** Small status pill — booking state, stock state, record type. */
export const Badge = memo<BadgeProps>(({label, tone = 'neutral', testID}) => {
  const theme = useTheme();
  const background: Record<BadgeTone, string> = {
    neutral: theme.colors.surfaceMuted,
    accent: theme.colors.accentMuted,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };
  const isSolid = tone === 'success' || tone === 'warning' || tone === 'danger';

  return (
    <View
      testID={testID}
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 2,
        borderRadius: theme.radius.sm,
        backgroundColor: background[tone],
      }}>
      <Text variant="label" color={isSolid ? 'textInverse' : 'textSecondary'}>
        {label}
      </Text>
    </View>
  );
});

Badge.displayName = 'Badge';
