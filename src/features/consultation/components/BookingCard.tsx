import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Badge, Button, Card, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {Booking, BookingStatus} from '../types';

const STATUS_TONE: Record<BookingStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  'pending-sync': 'warning',
  confirmed: 'success',
  cancelled: 'neutral',
  failed: 'danger',
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  'pending-sync': 'Awaiting sync',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  failed: 'Failed',
};

const formatWhen = (iso: string): string =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

export interface BookingCardProps {
  readonly booking: Booking;
  readonly onCancel: (bookingId: string) => void;
}

const BookingCardComponent = ({booking, onCancel}: BookingCardProps) => {
  const theme = useTheme();
  const handleCancel = useCallback(() => onCancel(booking.id), [booking.id, onCancel]);

  return (
    <Card
      testID={`booking-${booking.id}`}
      style={{marginBottom: theme.spacing.md}}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
        <View style={{flex: 1, paddingRight: theme.spacing.md}}>
          <Text variant="subtitle">{booking.doctorName}</Text>
          <Text variant="caption" color="textSecondary">
            {formatWhen(booking.startsAt)} · {booking.mode}
          </Text>
        </View>
        <Badge label={STATUS_LABEL[booking.status]} tone={STATUS_TONE[booking.status]} />
      </View>

      <Button
        testID={`cancel-${booking.id}`}
        label="Cancel consultation"
        variant="ghost"
        onPress={handleCancel}
        accessibilityHint={`Cancels your consultation with ${booking.doctorName}`}
        style={{marginTop: theme.spacing.md}}
      />
    </Card>
  );
};

export const BookingCard = memo(
  BookingCardComponent,
  (prev, next) =>
    prev.booking.id === next.booking.id &&
    prev.booking.status === next.booking.status &&
    prev.onCancel === next.onCancel,
);

BookingCard.displayName = 'BookingCard';
