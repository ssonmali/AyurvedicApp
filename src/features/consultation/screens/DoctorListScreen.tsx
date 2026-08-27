import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Badge, Button, DataList, Screen, SearchInput, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/useDebouncedValue';
import {useConnectivity} from '@core/offline/connectivity';
import type {ConsultationStackParamList} from '@app/navigation/types';
import {DoctorCard} from '../components/DoctorCard';
import {DoctorFilterSheet} from '../components/DoctorFilterSheet';
import {useDoctorFilters} from '../hooks/useDoctorFilters';
import {useDoctors} from '../hooks/useDoctors';
import {selectUpcomingBookingCount, useBookingStore} from '../store/bookingStore';
import type {Doctor} from '../types';

const SKELETON_ROW_HEIGHT = 132;

export const DoctorListScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ConsultationStackParamList>>();
  const {isConnected} = useConnectivity();

  const {filters, actions, activeCount} = useDoctorFilters();
  const [sheetOpen, setSheetOpen] = useState(false);

  // Only the query is debounced — chip taps should apply instantly.
  const debouncedQuery = useDebouncedValue(filters.query, 250);
  const effectiveFilters = useMemo(
    () => ({...filters, query: debouncedQuery}),
    [filters, debouncedQuery],
  );

  const {doctors, total, isLoading, isRefreshing, refresh, loadMore} =
    useDoctors(effectiveFilters);

  const upcomingCount = useBookingStore(selectUpcomingBookingCount);

  const openDoctor = useCallback(
    (doctorId: string) => navigation.navigate('DoctorDetail', {doctorId}),
    [navigation],
  );

  const openUpcoming = useCallback(
    () => navigation.navigate('UpcomingConsultations'),
    [navigation],
  );

  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const renderItem = useCallback<ListRenderItem<Doctor>>(
    ({item}) => <DoctorCard doctor={item} onPress={openDoctor} />,
    [openDoctor],
  );

  const keyExtractor = useCallback((item: Doctor) => item.id, []);

  return (
    <Screen testID="doctor-list-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="doctor-search"
          value={filters.query}
          onChangeText={actions.setQuery}
          placeholder="Search doctors or specialities"
          accessibilityLabel="Search doctors"
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Button
            testID="open-filters"
            icon="filter"
            label={activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
            variant={activeCount > 0 ? 'primary' : 'ghost'}
            onPress={openSheet}
            accessibilityHint="Opens speciality, mode, rating and fee filters"
          />
          <Button
            testID="open-upcoming"
            icon="calendar"
            label={upcomingCount > 0 ? `Upcoming (${upcomingCount})` : 'Upcoming'}
            variant="ghost"
            onPress={openUpcoming}
            accessibilityHint="Shows your scheduled consultations"
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Text variant="caption" color="textSecondary">
            {isLoading ? 'Searching…' : `${total.toLocaleString('en-IN')} doctors`}
          </Text>
          {!isConnected ? <Badge label="Offline · cached" tone="warning" /> : null}
        </View>
      </View>

      <DataList
        testID="doctor-list"
        data={doctors}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        skeletonItemHeight={SKELETON_ROW_HEIGHT}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No doctors match your search"
        emptyDescription="Try a different speciality or clear your filters."
      />

      <DoctorFilterSheet
        visible={sheetOpen}
        onClose={closeSheet}
        filters={filters}
        actions={actions}
        resultCount={total}
      />
    </Screen>
  );
};
