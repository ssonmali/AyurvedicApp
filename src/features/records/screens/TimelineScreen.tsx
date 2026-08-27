import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {DataList, Screen, SearchInput} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/useDebouncedValue';
import {TimelineRowView} from '../components/TimelineRowView';
import {useTimeline} from '../hooks/useTimeline';
import {DEFAULT_RECORD_FILTERS, type TimelineRow} from '../types';

const ESTIMATED_ROW_HEIGHT = 120;

export const TimelineScreen = () => {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);

  const filters = useMemo(
    () => ({...DEFAULT_RECORD_FILTERS, query: debouncedQuery}),
    [debouncedQuery],
  );

  const {rows, isLoading, isRefreshing, refresh, loadMore} = useTimeline(filters);

  const openRecord = useCallback((recordId: string) => {
    // Navigates to RecordDetail once that screen is implemented.
    void recordId;
  }, []);

  const renderItem = useCallback<ListRenderItem<TimelineRow>>(
    ({item}) => <TimelineRowView row={item} onPress={openRecord} />,
    [openRecord],
  );

  const keyExtractor = useCallback((item: TimelineRow) => item.id, []);

  return (
    <Screen testID="timeline-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="record-search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search records, tags or practitioners"
          accessibilityLabel="Search health records"
        />
      </View>
      <DataList
        testID="timeline-list"
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={ESTIMATED_ROW_HEIGHT}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No health records yet"
        emptyDescription="Reports, prescriptions and vaccinations will appear here."
      />
    </Screen>
  );
};
