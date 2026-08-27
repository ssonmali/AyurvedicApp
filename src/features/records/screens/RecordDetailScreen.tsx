import React from 'react';
import {ScrollView, View} from 'react-native';
import {useQuery} from '@tanstack/react-query';
import {useRoute, type RouteProp} from '@react-navigation/native';
import {Badge, Card, Chip, Divider, EmptyState, Screen, Skeleton, Text} from '@ds/components';
import {queryKeys} from '@core/api/queryClient';
import {useFeatureFlag} from '@core/config/useFeatureFlag';
import {AppError} from '@core/errors/AppError';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {RecordsStackParamList} from '@app/navigation/types';
import {AttachmentPreview} from '../components/AttachmentPreview';
import {recordApi} from '../api/recordApi';
import type {RecordType} from '../types';

const TYPE_TONE: Record<RecordType, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  'lab-report': 'accent',
  prescription: 'neutral',
  consultation: 'neutral',
  vaccination: 'success',
  allergy: 'danger',
};

const titleCase = (value: string): string =>
  value.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());

export const RecordDetailScreen = () => {
  const theme = useTheme();
  const attachmentsEnabled = useFeatureFlag('recordsAttachmentPreview');
  const {params} = useRoute<RouteProp<RecordsStackParamList, 'RecordDetail'>>();
  const {recordId} = params;

  const query = useQuery({
    queryKey: queryKeys.records.detail(recordId),
    queryFn: () => recordApi.detail(recordId),
  });

  if (query.isPending) {
    return (
      <Screen padded testID="record-detail-screen">
        <Skeleton height={28} style={{marginBottom: theme.spacing.md}} />
        <Skeleton height={18} width="55%" style={{marginBottom: theme.spacing.xl}} />
        <Skeleton height={120} />
      </Screen>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Screen testID="record-detail-screen">
        <EmptyState
          title="Could not load this record"
          description={AppError.from(query.error).userMessage}
          actionLabel="Retry"
          onAction={() => {
            void query.refetch();
          }}
        />
      </Screen>
    );
  }

  const record = query.data;
  const occurred = new Date(record.occurredAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Screen testID="record-detail-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        <Badge label={titleCase(record.type)} tone={TYPE_TONE[record.type]} />
        <Text variant="display" style={{marginTop: theme.spacing.sm}}>
          {record.title}
        </Text>
        <Text variant="body" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
          {occurred}
          {record.practitioner ? ` · ${record.practitioner}` : ''}
        </Text>

        <Card style={{marginTop: theme.spacing.lg}}>
          <Text variant="label" color="textSecondary">
            SUMMARY
          </Text>
          <Text variant="body" style={{marginTop: theme.spacing.xs}}>
            {record.summary}
          </Text>

          {record.tags.length > 0 ? (
            <>
              <Divider />
              <Text variant="label" color="textSecondary" style={{marginBottom: theme.spacing.sm}}>
                TAGS
              </Text>
              <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                {record.tags.map(tag => (
                  <Chip key={tag} label={tag} />
                ))}
              </View>
            </>
          ) : null}
        </Card>

        {attachmentsEnabled ? (
          <>
            <Text
              variant="title"
              accessibilityRole="header"
              style={{marginTop: theme.spacing.xl, marginBottom: theme.spacing.md}}>
              Attachments
            </Text>
            <AttachmentPreview attachments={record.attachments} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
};
