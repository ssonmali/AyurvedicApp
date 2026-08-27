import React, {memo, useCallback} from 'react';
import {Pressable, View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedControlProps<T extends string> {
  readonly options: readonly SegmentOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly accessibilityLabel: string;
  readonly testID?: string;
}

function SegmentedControlComponent<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.radius.md,
        padding: 2,
      }}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Segment
            key={option.value}
            option={option}
            selected={selected}
            onChange={onChange}
          />
        );
      })}
    </View>
  );
}

/** Split out so each segment memoizes on its own selected state. */
function SegmentComponent<T extends string>({
  option,
  selected,
  onChange,
}: {
  readonly option: SegmentOption<T>;
  readonly selected: boolean;
  readonly onChange: (value: T) => void;
}) {
  const theme = useTheme();
  const handlePress = useCallback(() => onChange(option.value), [onChange, option.value]);

  return (
    <Pressable
      testID={`segment-${option.value}`}
      accessibilityRole="radio"
      accessibilityState={{selected}}
      accessibilityLabel={option.label}
      onPress={handlePress}
      style={{
        flex: 1,
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: theme.radius.sm,
        backgroundColor: selected ? theme.colors.surface : 'transparent',
      }}>
      <Text variant="label" color={selected ? 'accent' : 'textSecondary'}>
        {option.label}
      </Text>
    </Pressable>
  );
}

const Segment = memo(SegmentComponent) as typeof SegmentComponent;
export const SegmentedControl = memo(SegmentedControlComponent) as typeof SegmentedControlComponent;
