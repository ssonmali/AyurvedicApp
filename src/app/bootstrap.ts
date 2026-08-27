import {createLogger} from '@core/logging/logger';
import {installAuthInterceptors, setRefreshFn, useSessionStore} from '@core/auth';
import {authApi} from '@features/auth/api/authApi';
import {startSyncManager} from '@core/offline/syncManager';
import {registerSyncHandler} from '@core/offline/syncQueue';
import {doctorApi} from '@features/consultation/api/doctorApi';
import {useBookingStore} from '@features/consultation/store/bookingStore';
import {orderApi} from '@features/shop/api/productApi';
import {useCartStore} from '@features/shop/store/cartStore';
import {useOrderStore} from '@features/shop/store/orderStore';
import {useWishlistStore} from '@features/shop/store/wishlistStore';

const log = createLogger('bootstrap');

/**
 * One place that knows the app's start-up order: hydrate persisted state,
 * register what the sync queue knows how to replay, then start the sync
 * manager. Called once from `App`.
 */
export const bootstrap = async (): Promise<() => void> => {
  // Auth first: the HTTP client must be able to attach a token and refresh a
  // dead session before any feature fires its first request.
  setRefreshFn(authApi.refresh);
  installAuthInterceptors();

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

  registerSyncHandler<{orderId: string}>('order.create', async payload => {
    await orderApi.create({
      orderId: payload.orderId,
      idempotencyKey: payload.orderId,
    });
    useOrderStore.getState().markSynced(payload.orderId, 'confirmed');
  });

  registerSyncHandler<{bookingId: string}>('booking.cancel', async payload => {
    log.debug('Cancelling booking on server', {bookingId: payload.bookingId});
  });

  await Promise.all([
    useSessionStore.getState().hydrate(),
    useCartStore.getState().hydrate(),
    useOrderStore.getState().hydrate(),
    useWishlistStore.getState().hydrate(),
    useBookingStore.getState().hydrate(),
  ]);

  log.info('Bootstrap complete');
  return startSyncManager();
};
