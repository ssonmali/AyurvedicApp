import {useCallback, useMemo} from 'react';
import {useInfiniteQuery} from '@tanstack/react-query';
import {queryKeys} from '@core/api/queryClient';
import {formatMonthLabel} from '@core/utils/date';
import {recordApi} from '../api/recordApi';
import type {HealthRecord, RecordFilters, TimelineRow} from '../types';

/**
 * Grouping headers are materialised into the same flat array as the records so
 * a single FlashList virtualizes both. A `SectionList` would re-render every
 * section on data change; a flat list with sticky header indices does not.
 */
export const buildTimelineRows = (
  records: readonly HealthRecord[],
  groupBy: RecordFilters['groupBy'],
): {rows: readonly TimelineRow[]; stickyIndices: readonly number[]} => {
  const sorted = records
    .slice()
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

  const rows: TimelineRow[] = [];
  const stickyIndices: number[] = [];
  let currentKey: string | null = null;
  let headerIndex = -1;

  for (const record of sorted) {
    const key = groupBy === 'year' ? record.occurredAt.slice(0, 4) : record.occurredAt.slice(0, 7);
    if (key !== currentKey) {
      currentKey = key;
      headerIndex = rows.length;
      stickyIndices.push(headerIndex);
      rows.push({
        kind: 'header',
        id: `header-${key}`,
        label: groupBy === 'year' ? key : formatMonthLabel(key),
        count: 0,
      });
    }
    const header = rows[headerIndex];
    if (header?.kind === 'header') {
      rows[headerIndex] = {...header, count: header.count + 1};
    }
    rows.push({kind: 'record', id: record.id, record});
  }

  return {rows, stickyIndices};
};

export const useTimeline = (filters: RecordFilters) => {
  const query = useInfiniteQuery({
    queryKey: queryKeys.records.list(filters),
    initialPageParam: null as string | null,
    queryFn: ({pageParam}) => recordApi.list(filters, pageParam),
    getNextPageParam: page => page.nextCursor,
  });

  const records = useMemo<readonly HealthRecord[]>(
    () => query.data?.pages.flatMap(page => page.items) ?? [],
    [query.data],
  );

  // Grouping is O(n) over the loaded window and memoized — it does not re-run
  // while the user scrolls, only when the data or the grouping mode changes.
  const {rows, stickyIndices} = useMemo(
    () => buildTimelineRows(records, filters.groupBy),
    [records, filters.groupBy],
  );

  // Depend on primitives plus the stable `fetchNextPage` reference — depending
  // on `query` itself would hand the list a new callback every render, which
  // re-arms `onEndReached` and walks the whole dataset in a loop.
  const {hasNextPage, isFetchingNextPage, fetchNextPage} = query;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    rows,
    stickyIndices,
    total: query.data?.pages[0]?.total ?? 0,
    isLoading: query.isPending,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    error: query.error,
    refresh: query.refetch,
    loadMore,
  };
};
