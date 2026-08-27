import {useCallback, useState} from 'react';
import {AppError} from '@core/errors/AppError';
import {useToast} from '@ds/components/Toast';
import {useBookingStore} from '../store/bookingStore';
import type {Slot} from '../types';

/**
 * Wraps the booking mutation with the user-facing concerns: in-flight state,
 * conflict messaging, and the offline confirmation copy.
 */
export const useBooking = () => {
  const book = useBookingStore(state => state.book);
  const cancel = useBookingStore(state => state.cancel);
  const toast = useToast();
  const [isSubmitting, setSubmitting] = useState(false);

  const confirmBooking = useCallback(
    async (slot: Slot, doctorName: string): Promise<boolean> => {
      setSubmitting(true);
      try {
        const booking = await book(slot, doctorName);
        toast.show({
          tone: 'success',
          message:
            booking.status === 'pending-sync'
              ? 'Booked. We will confirm with the clinic once you are back online.'
              : 'Consultation confirmed.',
        });
        return true;
      } catch (error) {
        toast.showError(AppError.from(error));
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [book, toast],
  );

  const cancelBooking = useCallback(
    async (bookingId: string): Promise<void> => {
      await cancel(bookingId);
      toast.show({tone: 'info', message: 'Consultation cancelled.'});
    },
    [cancel, toast],
  );

  return {confirmBooking, cancelBooking, isSubmitting};
};
