import React from 'react';
import {RefreshControl, View} from 'react-native';
import {FlashList, type ListRenderItem} from '@shopify/flash-list';
import {useTheme} from '@ds/theme/ThemeProvider';
import {EmptyState} from './EmptyState';
import {Skeleton} from './Skeleton';

export interface DataListProps<T> {
  readonly data: readonly T[];
  readonly renderItem: ListRenderItem<T>;
  readonly keyExtractor: (item: T, index: number) => string;
  /**
   * Row height used to size the loading skeletons. FlashList v2 measures real
   * rows itself, so this is presentational only — it no longer feeds the
   * recycling pool.
   */
  readonly skeletonItemHeight: number;
  readonly isLoading?: boolean;
  readonly isRefreshing?: boolean;
  readonly onRefresh?: () => void;
  readonly onEndReached?: () => void;
  readonly ListHeaderComponent?: React.ReactElement | null;
  readonly ListFooterComponent?: React.ReactElement | null;
  /** Indices of rows that should pin while scrolling (timeline group headers). */
  readonly stickyHeaderIndices?: readonly number[];
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly testID?: string;
}

/**
 * The single list primitive. Centralising it means the virtualization config
 * (recycling, window size, refresh, pagination trigger) is tuned once and every
 * module — 5k doctors, 20k products, 10k records — inherits it.
 */
export function DataList<T>({
  data,
  renderItem,
  keyExtractor,
  skeletonItemHeight,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onEndReached,
  ListHeaderComponent,
  ListFooterComponent,
  stickyHeaderIndices,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  testID,
}: DataListProps<T>) {
  const theme = useTheme();

  if (isLoading && data.length === 0) {
    return (
      <View style={{padding: theme.spacing.lg}} testID={`${testID ?? 'list'}-skeleton`}>
        {Array.from({length: 8}, (_, index) => (
          <Skeleton
            key={index}
            height={skeletonItemHeight - theme.spacing.md}
            style={{marginBottom: theme.spacing.md}}
          />
        ))}
      </View>
    );
  }

  return (
    <FlashList
      testID={testID}
      data={data as T[]}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.6}
      ListHeaderComponent={ListHeaderComponent}
      stickyHeaderIndices={stickyHeaderIndices as number[] | undefined}
      ListFooterComponent={ListFooterComponent}
      ListEmptyComponent={
        <EmptyState title={emptyTitle} description={emptyDescription} />
      }
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.accent}
          />
        ) : undefined
      }
      contentContainerStyle={{padding: theme.spacing.lg}}
      keyboardShouldPersistTaps="handled"
      removeClippedSubviews
    />
  );
}
