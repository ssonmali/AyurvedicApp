import {AppError} from '@core/errors/AppError';
import {resetSyncQueue} from '@core/offline/syncQueue';
import {useBookingStore} from '@features/consultation/store/bookingStore';
import type {Slot} from '@features/consultation/types';

const HOUR = 60 * 60 * 1000;

const futureSlot = (overrides: Partial<Slot> = {}): Slot => {
  const start = new Date(Date.now() + 24 * HOUR);
  return {
    id: 'doc_1_slot_0',
    doctorId: 'doc_1',
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 0.5 * HOUR).toISOString(),
    mode: 'video',
    isBooked: false,
    ...overrides,
  };
};

describe('bookingStore conflict rules', () => {
  beforeEach(async () => {
    useBookingStore.setState({bookings: [], hydrated: true});
    await resetSyncQueue();
  });

  it('books a free future slot and queues it for sync', async () => {
    const booking = await useBookingStore.getState().book(futureSlot(), 'Dr. Iyer');
    expect(booking.status).toBe('pending-sync');
    expect(useBookingStore.getState().bookings).toHaveLength(1);
  });

  it('rejects an expired slot', async () => {
    const past = new Date(Date.now() - 2 * HOUR);
    const slot = futureSlot({
      startsAt: past.toISOString(),
      endsAt: new Date(past.getTime() + 0.5 * HOUR).toISOString(),
    });
    await expect(useBookingStore.getState().book(slot, 'Dr. Iyer')).rejects.toBeInstanceOf(
      AppError,
    );
  });

  it('rejects booking the same slot twice', async () => {
    const slot = futureSlot();
    await useBookingStore.getState().book(slot, 'Dr. Iyer');
    await expect(useBookingStore.getState().book(slot, 'Dr. Iyer')).rejects.toMatchObject({
      kind: 'conflict',
    });
  });

  it('rejects a slot that overlaps an existing booking with another doctor', async () => {
    const first = futureSlot();
    await useBookingStore.getState().book(first, 'Dr. Iyer');

    const overlapping = futureSlot({
      id: 'doc_2_slot_0',
      doctorId: 'doc_2',
      startsAt: new Date(new Date(first.startsAt).getTime() + 10 * 60_000).toISOString(),
      endsAt: new Date(new Date(first.startsAt).getTime() + 40 * 60_000).toISOString(),
    });

    await expect(useBookingStore.getState().book(overlapping, 'Dr. Nair')).rejects.toMatchObject({
      kind: 'conflict',
    });
  });

  it('allows a back-to-back slot that only touches at the boundary', async () => {
    const first = futureSlot();
    await useBookingStore.getState().book(first, 'Dr. Iyer');

    const adjacent = futureSlot({
      id: 'doc_1_slot_1',
      startsAt: first.endsAt,
      endsAt: new Date(new Date(first.endsAt).getTime() + 0.5 * HOUR).toISOString(),
    });

    await expect(useBookingStore.getState().book(adjacent, 'Dr. Iyer')).resolves.toBeDefined();
  });

  it('drops a cancelled booking out of the upcoming list', async () => {
    const booking = await useBookingStore.getState().book(futureSlot(), 'Dr. Iyer');
    await useBookingStore.getState().cancel(booking.id);
    const cancelled = useBookingStore.getState().bookings.find(b => b.id === booking.id);
    expect(cancelled?.status).toBe('cancelled');
  });
});
