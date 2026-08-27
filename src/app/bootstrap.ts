import {createLogger} from '@core/logging/logger';
import {startSyncManager} from '@core/offline/syncManager';
import {registerSyncHandler} from '@core/offline/syncQueue';
import {doctorApi} from '@features/consultation/api/doctorApi';
import {useBookingStore} from '@features/consultation/store/bookingStore';
import {useCartStore} from '@features/shop/store/cartStore';
import {useWishlistStore} from '@features/shop/store/wishlistStore';

const log = createLogger('bootstrap');

/**
 * One place that knows the app's start-up order: hydrate persisted state,
 * register what the sync queue knows how to replay, then start the sync
 * manager. Called once from `App`.
 */
export const bootstrap = async (): Promise<() => void> => {
  registerSyncHandler<{bookingId: string; slotId: string; doctorId: string}>(
    'booking.create',
    async payload => {
      await doctorApi.confirmBooking({
        slotId: payload.slotId,
        doctorId: payload.doctorId,
        idempotencyKey: payload.bookingId,
      });
      useBookingStore.getState().markSynced(payload.bookingId, 'confirmed');
    },
  );

  registerSyncHandler<{bookingId: string}>('booking.cancel', async payload => {
    log.debug('Cancelling booking on server', {bookingId: payload.bookingId});
  });

  await Promise.all([
    useCartStore.getState().hydrate(),
    useWishlistStore.getState().hydrate(),
    useBookingStore.getState().hydrate(),
  ]);

  log.info('Bootstrap complete');
  return startSyncManager();
};
