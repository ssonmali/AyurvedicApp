import React, {useCallback, useMemo, useState} from 'react';
import {ScrollView, View} from 'react-native';
import {useRoute, type RouteProp} from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  Screen,
  Skeleton,
  Text,
} from '@ds/components';
import {useConnectivity} from '@core/offline/connectivity';
import {AppError} from '@core/errors/AppError';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ConsultationStackParamList} from '@app/navigation/types';
import {DateStrip} from '../components/DateStrip';
import {SlotPicker} from '../components/SlotPicker';
import {useBooking} from '../hooks/useBooking';
import {useDoctor} from '../hooks/useDoctor';
import {useSlots, useUpcomingDates} from '../hooks/useSlots';

export const DoctorDetailScreen = () => {
  const theme = useTheme();
  const {params} = useRoute<RouteProp<ConsultationStackParamList, 'DoctorDetail'>>();
  const {doctorId} = params;

  const dates = useUpcomingDates(7);
  const [selectedDate, setSelectedDate] = useState(() => dates[0] ?? '');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const doctorQuery = useDoctor(doctorId);
  const {slots, availableCount, isLoading: slotsLoading} = useSlots(doctorId, selectedDate);
  const {confirmBooking, isSubmitting} = useBooking();
  const {isConnected} = useConnectivity();

  // Changing the day must clear a selection made on the previous day.
  const handleSelectDate = useCallback((date: string) => {
    setSelectedDate(date);
    setSelectedSlotId(null);
  }, []);

  const selectedSlot = useMemo(
    () => slots.find(entry => entry.slot.id === selectedSlotId)?.slot ?? null,
    [slots, selectedSlotId],
  );

  const handleBook = useCallback(async () => {
    if (!selectedSlot || !doctorQuery.data) {
      return;
    }
    const booked = await confirmBooking(selectedSlot, doctorQuery.data.name);
    if (booked) {
      setSelectedSlotId(null);
    }
  }, [confirmBooking, doctorQuery.data, selectedSlot]);

  if (doctorQuery.isPending) {
    return (
      <Screen padded testID="doctor-detail-screen">
        <Skeleton height={28} style={{marginBottom: theme.spacing.md}} />
        <Skeleton height={18} width="60%" style={{marginBottom: theme.spacing.xl}} />
        <Skeleton height={120} />
      </Screen>
    );
  }

  if (doctorQuery.isError || !doctorQuery.data) {
    return (
      <Screen testID="doctor-detail-screen">
        <EmptyState
          title="Could not load this doctor"
          description={AppError.from(doctorQuery.error).userMessage}
          actionLabel="Retry"
          onAction={() => {
            void doctorQuery.refetch();
          }}
        />
      </Screen>
    );
  }

  const doctor = doctorQuery.data;

  return (
    <Screen testID="doctor-detail-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        <Text variant="display">{doctor.name}</Text>
        <Text variant="body" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
          {doctor.specializations.map(s => s.replace(/-/g, ' ')).join(' · ')}
        </Text>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Badge label={`★ ${doctor.rating.toFixed(1)} (${doctor.reviewCount})`} />
          <Badge label={`${doctor.experienceYears} yrs experience`} />
          <Badge label={doctor.city} />
          <Badge label={`₹${doctor.consultationFee}`} tone="accent" />
        </View>

        <Card style={{marginTop: theme.spacing.lg}}>
          <Text variant="label" color="textSecondary">
            SPEAKS
          </Text>
          <Text variant="body">{doctor.languages.join(', ')}</Text>
          <Divider />
          <Text variant="label" color="textSecondary">
            CONSULTS VIA
          </Text>
          <Text variant="body">{doctor.modes.join(', ')}</Text>
        </Card>

        <Text
          variant="title"
          accessibilityRole="header"
          style={{marginTop: theme.spacing.xl, marginBottom: theme.spacing.md}}>
          Pick a slot
        </Text>

        <DateStrip dates={dates} selected={selectedDate} onSelect={handleSelectDate} />

        <View style={{marginTop: theme.spacing.lg}}>
          <Text
            variant="caption"
            color="textSecondary"
            style={{marginBottom: theme.spacing.md}}>
            {slotsLoading
              ? 'Loading availability…'
              : `${availableCount} of ${slots.length} slots available`}
          </Text>
          <SlotPicker
            slots={slots}
            selectedSlotId={selectedSlotId}
            onSelect={setSelectedSlotId}
            isLoading={slotsLoading}
          />
        </View>

        {!isConnected ? (
          <Text
            variant="caption"
            color="textSecondary"
            style={{marginTop: theme.spacing.lg}}>
            You are offline. Bookings are queued and confirmed automatically once you
            reconnect.
          </Text>
        ) : null}
      </ScrollView>

      <View
        style={{
          padding: theme.spacing.lg,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}>
        <Button
          testID="confirm-booking"
          label={selectedSlot ? `Book for ₹${doctor.consultationFee}` : 'Select a slot'}
          onPress={handleBook}
          disabled={!selectedSlot}
          loading={isSubmitting}
          accessibilityHint="Confirms your consultation booking"
        />
      </View>
    </Screen>
  );
};
