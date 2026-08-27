import React, {memo} from 'react';
import {Pressable} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export interface ChipProps {
  readonly label: string;
  readonly selected?: boolean;
  readonly onPress?: () => void;
  readonly testID?: string;
}

/** Used for filters and record tags — selection is exposed to screen readers. */
export const Chip = memo<ChipProps>(({label, selected = false, onPress, testID}) => {
  const theme = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={{checked: selected}}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        paddingVertical: theme.spacing.xs + 2,
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.pill,
        borderWidth: 1,
        borderColor: selected ? theme.colors.accent : theme.colors.border,
        backgroundColor: selected ? theme.colors.accentMuted : 'transparent',
        marginRight: theme.spacing.sm,
        marginBottom: theme.spacing.sm,
      }}>
      <Text variant="label" color={selected ? 'accent' : 'textSecondary'}>
        {label}
      </Text>
    </Pressable>
  );
});

Chip.displayName = 'Chip';
