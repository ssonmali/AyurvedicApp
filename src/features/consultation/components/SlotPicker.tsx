import React, {memo, useCallback} from 'react';
import {Pressable, View} from 'react-native';
import {Skeleton, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {SlotAvailability} from '../hooks/useSlots';

const BLOCKED_LABEL: Record<NonNullable<SlotAvailability['blockedReason']>, string> = {
  expired: 'Passed',
  taken: 'Booked',
  'already-booked': 'Yours',
  clash: 'Clashes',
};

const formatTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'});

export interface SlotPickerProps {
  readonly slots: readonly SlotAvailability[];
  readonly selectedSlotId: string | null;
  readonly onSelect: (slotId: string) => void;
  readonly isLoading: boolean;
}

export const SlotPicker = memo<SlotPickerProps>(
  ({slots, selectedSlotId, onSelect, isLoading}) => {
    const theme = useTheme();

    if (isLoading) {
      return (
        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm}}>
          {Array.from({length: 8}, (_, index) => (
            <Skeleton key={index} width={92} height={44} />
          ))}
        </View>
      );
    }

    if (slots.length === 0) {
      return (
        <Text variant="caption" color="textSecondary">
          No slots published for this day.
        </Text>
      );
    }

    return (
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Available time slots"
        style={{flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm}}>
        {slots.map(entry => (
          <SlotChip
            key={entry.slot.id}
            entry={entry}
            selected={entry.slot.id === selectedSlotId}
            onSelect={onSelect}
          />
        ))}
      </View>
    );
  },
);

SlotPicker.displayName = 'SlotPicker';

const SlotChip = memo(
  ({
    entry,
    selected,
    onSelect,
  }: {
    readonly entry: SlotAvailability;
    readonly selected: boolean;
    readonly onSelect: (slotId: string) => void;
  }) => {
    const theme = useTheme();
    const disabled = entry.blockedReason !== null;
    const time = formatTime(entry.slot.startsAt);
    const handlePress = useCallback(() => onSelect(entry.slot.id), [onSelect, entry.slot.id]);

    return (
      <Pressable
        testID={`slot-${entry.slot.id}`}
        accessibilityRole="radio"
        accessibilityState={{selected, disabled}}
        accessibilityLabel={
          disabled
            ? `${time}, unavailable: ${BLOCKED_LABEL[entry.blockedReason!].toLowerCase()}`
            : `${time}, ${entry.slot.mode} consultation`
        }
        disabled={disabled}
        onPress={handlePress}
        style={{
          minWidth: 92,
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: selected ? theme.colors.accent : theme.colors.border,
          backgroundColor: selected ? theme.colors.accentMuted : theme.colors.surface,
          opacity: disabled ? 0.45 : 1,
        }}>
        <Text variant="label" color={selected ? 'accent' : 'textPrimary'}>
          {time}
        </Text>
        <Text variant="label" color="textSecondary">
          {disabled ? BLOCKED_LABEL[entry.blockedReason!] : entry.slot.mode}
        </Text>
      </Pressable>
    );
  },
);

SlotChip.displayName = 'SlotChip';
