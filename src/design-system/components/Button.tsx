import React, {memo} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, type ViewStyle} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: ButtonVariant;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly accessibilityHint?: string;
  readonly testID?: string;
  readonly style?: ViewStyle;
}

export const Button = memo<ButtonProps>(
  ({label, onPress, variant = 'primary', disabled, loading, accessibilityHint, testID, style}) => {
    const theme = useTheme();
    const isInactive = disabled === true || loading === true;

    const background: Record<ButtonVariant, string> = {
      primary: theme.colors.accent,
      secondary: theme.colors.surfaceMuted,
      ghost: 'transparent',
      danger: theme.colors.danger,
    };
    const foreground: Record<ButtonVariant, Parameters<typeof Text>[0]['color']> = {
      primary: 'textInverse',
      secondary: 'textPrimary',
      ghost: 'accent',
      danger: 'textInverse',
    };

    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{disabled: isInactive, busy: loading}}
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        disabled={isInactive}
        onPress={onPress}
        style={({pressed}) => [
          styles.base,
          {
            backgroundColor: background[variant],
            borderRadius: theme.radius.md,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            borderWidth: variant === 'ghost' ? 1 : 0,
            borderColor: theme.colors.border,
            opacity: isInactive ? 0.5 : pressed ? 0.85 : 1,
          },
          style,
        ]}>
        {loading ? (
          <ActivityIndicator color={theme.colors.onAccent} />
        ) : (
          <Text variant="subtitle" color={foreground[variant]}>
            {label}
          </Text>
        )}
      </Pressable>
    );
  },
);

Button.displayName = 'Button';

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48, // WCAG touch-target minimum
  },
});
