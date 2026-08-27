import React, {memo} from 'react';
import {View} from 'react-native';
import {Button, FilterSection, SegmentedControl, Sheet, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ConsultationMode, DoctorFilters, Specialization} from '../types';
import type {useDoctorFilters} from '../hooks/useDoctorFilters';

const SPECIALIZATIONS: readonly Specialization[] = [
  'panchakarma',
  'general',
  'dermatology',
  'gynaecology',
  'paediatrics',
  'orthopaedics',
  'mental-health',
];

const MODES: readonly ConsultationMode[] = ['video', 'audio', 'in-clinic'];

const FEE_CAPS = [500, 1000, 1500] as const;
const RATINGS = [4, 4.5] as const;

const SORT_OPTIONS = [
  {value: 'rating' as const, label: 'Rating'},
  {value: 'experience' as const, label: 'Experience'},
  {value: 'fee-asc' as const, label: 'Fee' as const},
];

const titleCase = (value: string): string =>
  value.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());

export interface DoctorFilterSheetProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly filters: DoctorFilters;
  readonly actions: ReturnType<typeof useDoctorFilters>['actions'];
  readonly resultCount: number;
}

export const DoctorFilterSheet = memo<DoctorFilterSheetProps>(
  ({visible, onClose, filters, actions, resultCount}) => {
    const theme = useTheme();

    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title="Filter doctors"
        testID="doctor-filter-sheet"
        footer={
          <>
            <Button
              label="Reset"
              variant="ghost"
              onPress={actions.reset}
              style={{flex: 1}}
              testID="filter-reset"
            />
            <Button
              label={`Show ${resultCount}`}
              onPress={onClose}
              style={{flex: 2}}
              testID="filter-apply"
            />
          </>
        }>
        <View style={{marginBottom: theme.spacing.lg}}>
          <Text
            variant="label"
            color="textSecondary"
            accessibilityRole="header"
            style={{marginBottom: theme.spacing.sm}}>
            SORT BY
          </Text>
          <SegmentedControl
            options={SORT_OPTIONS}
            value={filters.sortBy}
            onChange={actions.setSort}
            accessibilityLabel="Sort doctors by"
            testID="doctor-sort"
          />
        </View>

        <FilterSection
          title="Speciality"
          options={SPECIALIZATIONS}
          selected={filters.specializations}
          onToggle={actions.toggleSpecialization}
          labelFor={titleCase}
        />

        <FilterSection
          title="Mode"
          options={MODES}
          selected={filters.modes}
          onToggle={actions.toggleMode}
          labelFor={titleCase}
        />

        <FilterSection
          title="Minimum rating"
          options={RATINGS.map(String)}
          selected={filters.minRating > 0 ? [String(filters.minRating)] : []}
          onToggle={value =>
            actions.setMinRating(filters.minRating === Number(value) ? 0 : Number(value))
          }
          labelFor={value => `${value}+ ★`}
        />

        <FilterSection
          title="Maximum fee"
          options={FEE_CAPS.map(String)}
          selected={filters.maxFee != null ? [String(filters.maxFee)] : []}
          onToggle={value =>
            actions.setMaxFee(filters.maxFee === Number(value) ? null : Number(value))
          }
          labelFor={value => `Up to ₹${value}`}
        />
      </Sheet>
    );
  },
);

DoctorFilterSheet.displayName = 'DoctorFilterSheet';
