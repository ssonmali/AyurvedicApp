import React from 'react';
import {View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Chip} from './Chip';
import {Text} from './Text';

export interface FilterSectionProps<T extends string> {
  readonly title: string;
  readonly options: readonly T[];
  readonly selected: readonly T[];
  readonly onToggle: (value: T) => void;
  /** Maps a raw value to its display label; defaults to the value itself. */
  readonly labelFor?: (value: T) => string;
}

/**
 * A titled group of multi-select chips. Shared by all three filter sheets so
 * the interaction and accessibility semantics are identical everywhere.
 */
export function FilterSection<T extends string>({
  title,
  options,
  selected,
  onToggle,
  labelFor,
}: FilterSectionProps<T>) {
  const theme = useTheme();
  return (
    <View style={{marginBottom: theme.spacing.lg}}>
      <Text
        variant="label"
        color="textSecondary"
        accessibilityRole="header"
        style={{marginBottom: theme.spacing.sm}}>
        {title.toUpperCase()}
      </Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
        {options.map(option => (
          <Chip
            key={option}
            label={labelFor ? labelFor(option) : option}
            selected={selected.includes(option)}
            onPress={() => onToggle(option)}
            testID={`filter-${title.toLowerCase().replace(/\s+/g, '-')}-${option}`}
          />
        ))}
      </View>
    </View>
  );
}
