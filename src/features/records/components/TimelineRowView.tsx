import React, {memo} from 'react';
import {View} from 'react-native';
import {Card, Chip, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {TimelineRow} from '../types';

export interface TimelineRowViewProps {
  readonly row: TimelineRow;
  readonly onPress: (recordId: string) => void;
}

const TimelineRowViewComponent = ({row, onPress}: TimelineRowViewProps) => {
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
  return (
    <Card
      testID={`record-${record.id}`}
      onPress={() => onPress(record.id)}
      accessibilityLabel={`${record.type} ${record.title}`}
      style={{marginBottom: theme.spacing.md}}>
      <Text variant="subtitle">{record.title}</Text>
      <Text variant="caption" color="textSecondary" numberOfLines={2}>
        {record.summary}
      </Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', marginTop: theme.spacing.sm}}>
        {record.tags.slice(0, 3).map(tag => (
          <Chip key={tag} label={tag} />
        ))}
      </View>
    </Card>
  );
};

export const TimelineRowView = memo(
  TimelineRowViewComponent,
  (prev, next) => prev.row.id === next.row.id && prev.onPress === next.onPress,
);

TimelineRowView.displayName = 'TimelineRowView';
