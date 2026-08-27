import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Badge, Button, DataList, Screen, SearchInput, SegmentedControl, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/useDebouncedValue';
import {useConnectivity} from '@core/offline/connectivity';
import type {RecordsStackParamList} from '@app/navigation/types';
import {RecordFilterSheet} from '../components/RecordFilterSheet';
import {TimelineRowView} from '../components/TimelineRowView';
import {useRecordFilters} from '../hooks/useRecordFilters';
import {useTimeline} from '../hooks/useTimeline';
import type {TimelineRow} from '../types';

const SKELETON_ROW_HEIGHT = 150;

const GROUP_OPTIONS = [
  {value: 'month' as const, label: 'By month'},
  {value: 'year' as const, label: 'By year'},
];

export const TimelineScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RecordsStackParamList>>();
  const {isConnected} = useConnectivity();

  const {filters, actions, activeCount} = useRecordFilters();
  const [sheetOpen, setSheetOpen] = useState(false);

  const debouncedQuery = useDebouncedValue(filters.query, 250);
  const effectiveFilters = useMemo(
    () => ({...filters, query: debouncedQuery}),
    [filters, debouncedQuery],
  );

  const {rows, stickyIndices, total, isLoading, isRefreshing, refresh, loadMore} =
    useTimeline(effectiveFilters);

  const openRecord = useCallback(
    (recordId: string) => navigation.navigate('RecordDetail', {recordId}),
    [navigation],
  );

  // Tapping a tag on a card filters the timeline by it — faster than opening
  // the sheet for the most common narrowing action.
  const handleTagPress = useCallback((tag: string) => actions.toggleTag(tag), [actions]);

  const renderItem = useCallback<ListRenderItem<TimelineRow>>(
    ({item}) => (
      <TimelineRowView row={item} onPress={openRecord} onTagPress={handleTagPress} />
    ),
    [openRecord, handleTagPress],
  );

  const keyExtractor = useCallback((item: TimelineRow) => item.id, []);

  return (
    <Screen testID="timeline-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="record-search"
          value={filters.query}
          onChangeText={actions.setQuery}
          placeholder="Search records, tags or practitioners"
          accessibilityLabel="Search health records"
        />

        <View style={{marginTop: theme.spacing.md}}>
          <SegmentedControl
            options={GROUP_OPTIONS}
            value={filters.groupBy}
            onChange={actions.setGroupBy}
            accessibilityLabel="Group records by"
            testID="group-by"
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Button
            testID="open-record-filters"
            icon="filter"
            label={activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
            variant={activeCount > 0 ? 'primary' : 'ghost'}
            onPress={() => setSheetOpen(true)}
            accessibilityHint="Opens record type, tag and period filters"
          />
          <Text variant="caption" color="textSecondary">
            {isLoading ? 'Loading…' : `${total.toLocaleString('en-IN')} records`}
          </Text>
          {!isConnected ? <Badge label="Offline · cached" tone="warning" /> : null}
        </View>
      </View>

      <DataList
        testID="timeline-list"
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        skeletonItemHeight={SKELETON_ROW_HEIGHT}
        stickyHeaderIndices={stickyIndices}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No health records match"
        emptyDescription="Reports, prescriptions and vaccinations will appear here."
      />

      <RecordFilterSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        actions={actions}
        resultCount={total}
      />
    </Screen>
  );
};
