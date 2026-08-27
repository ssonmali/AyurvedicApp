import React, {memo, useCallback} from 'react';
import {Pressable, ScrollView} from 'react-native';
import {Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';

export interface DateStripProps {
  readonly dates: readonly string[];
  readonly selected: string;
  readonly onSelect: (date: string) => void;
}

const dayLabel = (iso: string): {weekday: string; day: string} => {
  const date = new Date(`${iso}T00:00:00`);
  return {
    weekday: date.toLocaleDateString('en-IN', {weekday: 'short'}),
    day: String(date.getDate()),
  };
};

/** Horizontal day selector above the slot grid. */
export const DateStrip = memo<DateStripProps>(({dates, selected, onSelect}) => {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel="Choose a date"
      contentContainerStyle={{gap: theme.spacing.sm}}>
      {dates.map((date, index) => (
        <DateCell
          key={date}
          date={date}
          index={index}
          selected={date === selected}
          onSelect={onSelect}
        />
      ))}
    </ScrollView>
  );
});

DateStrip.displayName = 'DateStrip';

const DateCell = memo(
  ({
    date,
    index,
    selected,
    onSelect,
  }: {
    readonly date: string;
    readonly index: number;
    readonly selected: boolean;
    readonly onSelect: (date: string) => void;
  }) => {
    const theme = useTheme();
    const {weekday, day} = dayLabel(date);
    const handlePress = useCallback(() => onSelect(date), [date, onSelect]);
    const label = index === 0 ? 'Today' : weekday;

    return (
      <Pressable
        testID={`date-${date}`}
        accessibilityRole="radio"
        accessibilityState={{selected}}
        accessibilityLabel={`${label} ${day}`}
        onPress={handlePress}
        style={{
          minWidth: 60,
          minHeight: 64,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: selected ? theme.colors.accent : theme.colors.border,
          backgroundColor: selected ? theme.colors.accentMuted : theme.colors.surface,
        }}>
        <Text variant="label" color={selected ? 'accent' : 'textSecondary'}>
          {label}
        </Text>
        <Text variant="subtitle" color={selected ? 'accent' : 'textPrimary'}>
          {day}
        </Text>
      </Pressable>
    );
  },
);

DateCell.displayName = 'DateCell';
