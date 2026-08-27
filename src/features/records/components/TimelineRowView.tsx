import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Badge, Card, Chip, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {BadgeTone} from '@ds/components/Badge';
import type {RecordType, TimelineRow} from '../types';

const TYPE_TONE: Record<RecordType, BadgeTone> = {
  'lab-report': 'accent',
  prescription: 'neutral',
  consultation: 'neutral',
  vaccination: 'success',
  allergy: 'danger',
};

const titleCase = (value: string): string =>
  value.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());

export interface TimelineRowViewProps {
  readonly row: TimelineRow;
  readonly onPress: (recordId: string) => void;
  readonly onTagPress: (tag: string) => void;
}

const TimelineRowViewComponent = ({row, onPress, onTagPress}: TimelineRowViewProps) => {
  const theme = useTheme();

  if (row.kind === 'header') {
    return (
      <View
        accessibilityRole="header"
        style={{
          paddingVertical: theme.spacing.sm,
          backgroundColor: theme.colors.background,
        }}>
        <Text variant="label" color="textSecondary">
          {row.label.toUpperCase()} · {row.count}
        </Text>
      </View>
    );
  }

  const {record} = row;
  const day = new Date(record.occurredAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <RecordCard
      recordId={record.id}
      onPress={onPress}
      accessibilityLabel={`${titleCase(record.type)}, ${record.title}, ${day}`}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
        <Badge label={titleCase(record.type)} tone={TYPE_TONE[record.type]} />
        <Text variant="label" color="textSecondary">
          {day}
        </Text>
      </View>

      <Text variant="subtitle" style={{marginTop: theme.spacing.sm}}>
        {record.title}
      </Text>
      <Text variant="caption" color="textSecondary" numberOfLines={2}>
        {record.summary}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          marginTop: theme.spacing.sm,
        }}>
        {record.tags.slice(0, 3).map(tag => (
          <Chip
            key={tag}
            label={tag}
            onPress={() => onTagPress(tag)}
            testID={`tag-${record.id}-${tag}`}
          />
        ))}
        {record.attachments.length > 0 ? (
          <Badge
            label={`📎 ${record.attachments.length}`}
            testID={`attachments-${record.id}`}
          />
        ) : null}
      </View>
    </RecordCard>
  );
};

/** Wraps Card so the press handler keeps a stable identity per row. */
const RecordCard = memo(
  ({
    recordId,
    onPress,
    accessibilityLabel,
    children,
  }: {
    readonly recordId: string;
    readonly onPress: (recordId: string) => void;
    readonly accessibilityLabel: string;
    readonly children: React.ReactNode;
  }) => {
    const theme = useTheme();
    const handlePress = useCallback(() => onPress(recordId), [onPress, recordId]);
    return (
      <Card
        testID={`record-${recordId}`}
        onPress={handlePress}
        accessibilityLabel={accessibilityLabel}
        style={{marginBottom: theme.spacing.md}}>
        {children}
      </Card>
    );
  },
);

RecordCard.displayName = 'RecordCard';

export const TimelineRowView = memo(
  TimelineRowViewComponent,
  (prev, next) =>
    prev.row.id === next.row.id &&
    (prev.row.kind === 'header' && next.row.kind === 'header'
      ? prev.row.count === next.row.count
      : true) &&
    prev.onPress === next.onPress &&
    prev.onTagPress === next.onTagPress,
);

TimelineRowView.displayName = 'TimelineRowView';
