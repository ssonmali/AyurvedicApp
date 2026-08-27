import React, {useCallback, useState} from 'react';
import {View} from 'react-native';
import {Button, EmptyState, Screen, Sheet, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useShallow} from 'zustand/react/shallow';
import {BookingCard} from '../components/BookingCard';
import {useBooking} from '../hooks/useBooking';
import {selectUpcomingBookings, useBookingStore} from '../store/bookingStore';

export const UpcomingConsultationsScreen = () => {
  const theme = useTheme();
  // useShallow is required: the selector builds a new array each call, so
  // Zustand's default reference equality would never match.
  const bookings = useBookingStore(useShallow(selectUpcomingBookings));
  const {cancelBooking} = useBooking();
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  const confirmCancel = useCallback(async () => {
    if (pendingCancelId) {
      await cancelBooking(pendingCancelId);
      setPendingCancelId(null);
    }
  }, [cancelBooking, pendingCancelId]);

  const dismiss = useCallback(() => setPendingCancelId(null), []);

  if (bookings.length === 0) {
    return (
      <Screen testID="upcoming-consultations-screen">
        <EmptyState
          title="No upcoming consultations"
          description="Book a doctor and your appointments will appear here."
        />
      </Screen>
    );
  }

  return (
    <Screen padded testID="upcoming-consultations-screen">
      <Text variant="caption" color="textSecondary" style={{marginBottom: theme.spacing.md}}>
        {bookings.length} scheduled
      </Text>

      <View>
        {bookings.map(booking => (
          <BookingCard key={booking.id} booking={booking} onCancel={setPendingCancelId} />
        ))}
      </View>

      {/* Cancellation is destructive and cannot be undone, so it is confirmed. */}
      <Sheet
        visible={pendingCancelId !== null}
        onClose={dismiss}
        title="Cancel consultation?"
        testID="cancel-confirm-sheet"
        footer={
          <>
            <Button label="Keep it" variant="ghost" onPress={dismiss} style={{flex: 1}} />
            <Button
              testID="cancel-confirm"
              label="Cancel booking"
              variant="danger"
              onPress={confirmCancel}
              style={{flex: 1}}
            />
          </>
        }>
        <Text variant="body">
          This frees the slot for someone else. You will need to book again if you change your
          mind.
        </Text>
      </Sheet>
    </Screen>
  );
};
