import {act, renderHook} from '@testing-library/react-native';
import {useShallow} from 'zustand/react/shallow';
import {
  selectUpcomingBookingCount,
  selectUpcomingBookings,
  useBookingStore,
} from '@features/consultation/store/bookingStore';
import type {Booking} from '@features/consultation/types';

const HOUR = 60 * 60 * 1000;

const booking = (id: string, offsetHours: number, status: Booking['status'] = 'confirmed'): Booking => {
  const startsAt = new Date(Date.now() + offsetHours * HOUR);
  return {
    id,
    doctorId: `doc_${id}`,
    doctorName: `Dr. ${id}`,
    slotId: `slot_${id}`,
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + 0.5 * HOUR).toISOString(),
    mode: 'video',
    status,
    createdAt: Date.now(),
  };
};

describe('booking selectors', () => {
  beforeEach(() => {
    useBookingStore.setState({bookings: [], hydrated: true});
  });

  it('sorts upcoming bookings soonest-first', () => {
    useBookingStore.setState({bookings: [booking('late', 48), booking('soon', 2)]});
    const result = selectUpcomingBookings(useBookingStore.getState());
    expect(result.map(b => b.id)).toEqual(['soon', 'late']);
  });

  it('excludes past, cancelled and failed bookings', () => {
    useBookingStore.setState({
      bookings: [
        booking('past', -3),
        booking('cancelled', 5, 'cancelled'),
        booking('failed', 5, 'failed'),
        booking('good', 5),
      ],
    });
    expect(selectUpcomingBookings(useBookingStore.getState()).map(b => b.id)).toEqual(['good']);
  });

  it('counts without allocating a filtered array', () => {
    useBookingStore.setState({bookings: [booking('a', 5), booking('b', -1)]});
    expect(selectUpcomingBookingCount(useBookingStore.getState())).toBe(1);
  });

  /**
   * Regression: selectUpcomingBookings allocates a new array per call, so
   * subscribing with Zustand's default reference equality re-rendered forever
   * ("Maximum update depth exceeded"). It must be read through useShallow.
   */
  it('settles instead of re-rendering forever when read through useShallow', () => {
    useBookingStore.setState({bookings: [booking('a', 5)]});

    let renders = 0;
    const {result} = renderHook(() => {
      renders += 1;
      return useBookingStore(useShallow(selectUpcomingBookings));
    });

    expect(result.current).toHaveLength(1);
    const rendersAfterMount = renders;

    // An unrelated store write must not re-render this subscriber.
    act(() => useBookingStore.setState({hydrated: true}));

    expect(renders).toBe(rendersAfterMount);
  });

  it('re-renders once when the upcoming set genuinely changes', () => {
    let renders = 0;
    const {result} = renderHook(() => {
      renders += 1;
      return useBookingStore(useShallow(selectUpcomingBookings));
    });

    expect(result.current).toHaveLength(0);
    const before = renders;

    act(() => useBookingStore.setState({bookings: [booking('a', 5)]}));

    expect(result.current).toHaveLength(1);
    expect(renders).toBe(before + 1);
  });

  /**
   * Guards the reason `useShallow` is mandatory here rather than stylistic:
   * subscribing to the raw selector genuinely loops. If someone "simplifies"
   * the screen by dropping useShallow, this documents what happens.
   */
  it('loops when the same selector is subscribed to without useShallow', () => {
    useBookingStore.setState({bookings: [booking('a', 5)]});

    expect(() =>
      renderHook(() => useBookingStore(selectUpcomingBookings)),
    ).toThrow(/Maximum update depth|too many re-renders/i);
  });

  it('keeps the count subscription stable across unrelated writes', () => {
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useBookingStore(selectUpcomingBookingCount);
    });

    const before = renders;
    act(() => useBookingStore.setState({hydrated: true}));
    expect(renders).toBe(before);
  });
});
