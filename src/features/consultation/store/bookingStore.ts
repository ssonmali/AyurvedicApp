import {create} from 'zustand';
import {createLogger} from '@core/logging/logger';
import {AppError} from '@core/errors/AppError';
import {enqueueSyncTask} from '@core/offline/syncQueue';
import {STORAGE_KEYS, createTypedStore} from '@core/storage/storage';
import {createId} from '@core/utils/id';
import {isPast, overlaps} from '@core/utils/date';
import type {Booking, Slot} from '../types';

const log = createLogger('booking-store');

const store = createTypedStore<Booking[]>(STORAGE_KEYS.bookings, raw =>
  Array.isArray(raw) ? (raw as Booking[]) : [],
);

interface BookingState {
  readonly bookings: readonly Booking[];
  readonly hydrated: boolean;
  hydrate(): Promise<void>;
  book(slot: Slot, doctorName: string): Promise<Booking>;
  cancel(bookingId: string): Promise<void>;
  markSynced(bookingId: string, status: Booking['status']): void;
}

/**
 * Bookings are client-owned state (they must work offline), so they live in
 * Zustand and persist locally. The server is reconciled through the sync queue.
 */
export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  hydrated: false,

  async hydrate() {
    if (get().hydrated) {
      return;
    }
    const bookings = (await store.read()) ?? [];
    set({bookings, hydrated: true});
  },

  async book(slot, doctorName) {
    const active = get().bookings.filter(b => b.status !== 'cancelled' && b.status !== 'failed');

    // Expired slot — the list may have been cached before the slot lapsed.
    if (isPast(slot.startsAt)) {
      throw new AppError({kind: 'client', message: 'This slot has already passed.'});
    }

    // Double booking of the exact same slot.
    if (active.some(b => b.slotId === slot.id)) {
      throw new AppError({kind: 'conflict', message: 'You have already booked this slot.'});
    }

    // Overlap with any other consultation, even with a different doctor.
    const clash = active.find(b => overlaps(b.startsAt, b.endsAt, slot.startsAt, slot.endsAt));
    if (clash) {
      throw new AppError({
        kind: 'conflict',
        message: `This overlaps your consultation with ${clash.doctorName}.`,
        context: {clashingBookingId: clash.id},
      });
    }

    const booking: Booking = {
      id: createId('booking'),
      doctorId: slot.doctorId,
      doctorName,
      slotId: slot.id,
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      mode: slot.mode,
      status: 'pending-sync',
      createdAt: Date.now(),
    };

    const next = [...get().bookings, booking];
    set({bookings: next});
    await store.write(next);
    await enqueueSyncTask('booking.create', {
      bookingId: booking.id,
      slotId: slot.id,
      doctorId: slot.doctorId,
    });

    log.info('Booking created locally', {id: booking.id, status: booking.status});
    return booking;
  },

  async cancel(bookingId) {
    const next = get().bookings.map(booking =>
      booking.id === bookingId ? {...booking, status: 'cancelled' as const} : booking,
    );
    set({bookings: next});
    await store.write(next);
    await enqueueSyncTask('booking.cancel', {bookingId});
  },

  markSynced(bookingId, status) {
    const next = get().bookings.map(booking =>
      booking.id === bookingId ? {...booking, status} : booking,
    );
    set({bookings: next});
    void store.write(next);
  },
}));

/** Selector: derived, sorted, and excludes anything already in the past. */
export const selectUpcomingBookings = (state: BookingState): readonly Booking[] =>
  state.bookings
    .filter(b => b.status !== 'cancelled' && b.status !== 'failed' && !isPast(b.startsAt))
    .slice()
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
