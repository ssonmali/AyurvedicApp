import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Button, Chip, FilterSection, Sheet, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {RecordFilters, RecordType} from '../types';
import type {useRecordFilters} from '../hooks/useRecordFilters';

const RECORD_TYPES: readonly RecordType[] = [
  'lab-report',
  'prescription',
  'consultation',
  'vaccination',
  'allergy',
];

const TAGS = ['stress', 'digestion', 'immunity', 'sleep', 'skin', 'hair-fall', 'joints'] as const;

const RANGES: readonly {label: string; months: number | null}[] = [
  {label: 'Last 6 months', months: 6},
  {label: 'Last year', months: 12},
  {label: 'Last 3 years', months: 36},
  {label: 'All time', months: null},
];

const titleCase = (value: string): string =>
  value.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());

/**
 * Truncated to midnight UTC on purpose: the returned string is compared against
 * the stored filter to decide which chip is selected, so it has to be stable
 * across renders rather than moving with the clock.
 */
const isoMonthsAgo = (months: number): string => {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return `${date.toISOString().slice(0, 10)}T00:00:00.000Z`;
};

export interface RecordFilterSheetProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly filters: RecordFilters;
  readonly actions: ReturnType<typeof useRecordFilters>['actions'];
  readonly resultCount: number;
}

export const RecordFilterSheet = memo<RecordFilterSheetProps>(
  ({visible, onClose, filters, actions, resultCount}) => {
    const theme = useTheme();

    const selectRange = useCallback(
      (months: number | null) => {
        if (months == null) {
          actions.setRange(null, null);
          return;
        }
        const from = isoMonthsAgo(months);
        // Tapping the active range clears it.
        actions.setRange(filters.from === from ? null : from, null);
      },
      [actions, filters.from],
    );

    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title="Filter records"
        testID="record-filter-sheet"
        footer={
          <>
            <Button
              label="Reset"
              variant="ghost"
              onPress={actions.reset}
              style={{flex: 1}}
              testID="record-filter-reset"
            />
            <Button
              label={`Show ${resultCount.toLocaleString('en-IN')}`}
              onPress={onClose}
              style={{flex: 2}}
              testID="record-filter-apply"
            />
          </>
        }>
        <FilterSection
          title="Record type"
          options={RECORD_TYPES}
          selected={filters.types}
          onToggle={actions.toggleType}
          labelFor={titleCase}
        />

        <FilterSection
          title="Tags"
          options={TAGS}
          selected={filters.tags}
          onToggle={actions.toggleTag}
          labelFor={titleCase}
        />

        <View style={{marginBottom: theme.spacing.lg}}>
          <Text
            variant="label"
            color="textSecondary"
            accessibilityRole="header"
            style={{marginBottom: theme.spacing.sm}}>
            PERIOD
          </Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {RANGES.map(range => (
              <Chip
                key={range.label}
                label={range.label}
                selected={
                  range.months == null
                    ? filters.from == null
                    : filters.from === isoMonthsAgo(range.months)
                }
                onPress={() => selectRange(range.months)}
                testID={`range-${range.months ?? 'all'}`}
              />
            ))}
          </View>
        </View>
      </Sheet>
    );
  },
);

RecordFilterSheet.displayName = 'RecordFilterSheet';
