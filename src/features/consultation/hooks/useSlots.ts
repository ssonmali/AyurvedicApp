import {useMemo} from 'react';
import {useQuery} from '@tanstack/react-query';
import {queryKeys} from '@core/api/queryClient';
import {isPast} from '@core/utils/date';
import {doctorApi} from '../api/doctorApi';
import {useBookingStore} from '../store/bookingStore';
import type {Slot} from '../types';

export interface SlotAvailability {
  readonly slot: Slot;
  /** Why the slot cannot be booked, or null when it can. */
  readonly blockedReason: 'expired' | 'taken' | 'already-booked' | 'clash' | null;
}

/**
 * Slots come from the server, but bookability also depends on what this device
 * has queued offline. Merging both here means the UI has one list to render and
 * the disabled reason is decided in one place rather than per component.
 */
export const useSlots = (doctorId: string, date: string) => {
  const query = useQuery({
    queryKey: queryKeys.doctors.slots(doctorId, date),
    queryFn: () => doctorApi.slots(doctorId, date),
  });

  const bookings = useBookingStore(state => state.bookings);

  const slots = useMemo<readonly SlotAvailability[]>(() => {
    const active = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'failed');

    return (query.data ?? []).map(slot => {
      if (isPast(slot.startsAt)) {
        return {slot, blockedReason: 'expired' as const};
      }
      if (active.some(b => b.slotId === slot.id)) {
        return {slot, blockedReason: 'already-booked' as const};
      }
      if (slot.isBooked) {
        return {slot, blockedReason: 'taken' as const};
      }
      const clashes = active.some(
        b =>
          new Date(b.startsAt).getTime() < new Date(slot.endsAt).getTime() &&
          new Date(slot.startsAt).getTime() < new Date(b.endsAt).getTime(),
      );
      return {slot, blockedReason: clashes ? ('clash' as const) : null};
    });
  }, [query.data, bookings]);

  const availableCount = useMemo(
    () => slots.filter(entry => entry.blockedReason === null).length,
    [slots],
  );

  return {
    slots,
    availableCount,
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
  };
};

/** The next `count` days, as ISO date strings, for the date strip. */
export const useUpcomingDates = (count = 7): readonly string[] =>
  useMemo(() => {
    const today = new Date();
    return Array.from({length: count}, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      return date.toISOString().slice(0, 10);
    });
  }, [count]);
