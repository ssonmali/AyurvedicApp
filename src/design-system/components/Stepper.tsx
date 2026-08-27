import React, {memo, useCallback} from 'react';
import {Pressable, View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export interface StepperProps {
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly label: string;
  readonly testID?: string;
}

/** Quantity control for cart lines. Announces its value to screen readers. */
export const Stepper = memo<StepperProps>(
  ({value, onChange, min = 0, max = 10, label, testID}) => {
    const theme = useTheme();
    const decrement = useCallback(() => onChange(Math.max(min, value - 1)), [min, onChange, value]);
    const increment = useCallback(() => onChange(Math.min(max, value + 1)), [max, onChange, value]);

    const button = (
      symbol: string,
      onPress: () => void,
      disabled: boolean,
      hint: string,
      id: string,
    ) => (
      <Pressable
        testID={id}
        accessibilityRole="button"
        accessibilityLabel={hint}
        accessibilityState={{disabled}}
        disabled={disabled}
        onPress={onPress}
        style={{
          width: 40,
          height: 40,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.sm,
          backgroundColor: theme.colors.surfaceMuted,
          opacity: disabled ? 0.4 : 1,
        }}>
        <Text variant="subtitle">{symbol}</Text>
      </Pressable>
    );

    return (
      <View
        testID={testID}
        accessibilityLabel={`${label}, quantity ${value}`}
        style={{flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm}}>
        {button('−', decrement, value <= min, `Decrease quantity of ${label}`, `${testID}-dec`)}
        <Text variant="subtitle" style={{minWidth: 24, textAlign: 'center'}}>
          {value}
        </Text>
        {button('+', increment, value >= max, `Increase quantity of ${label}`, `${testID}-inc`)}
      </View>
    );
  },
);

Stepper.displayName = 'Stepper';
