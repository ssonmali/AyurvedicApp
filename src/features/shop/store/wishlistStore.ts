import {create} from 'zustand';
import {STORAGE_KEYS, createTypedStore} from '@core/storage/storage';

const store = createTypedStore<string[]>(STORAGE_KEYS.wishlist, raw =>
  Array.isArray(raw) ? (raw as string[]) : [],
);

interface WishlistState {
  /** A Set keeps `has` O(1) for the 20k-row product list. */
  readonly ids: ReadonlySet<string>;
  readonly hydrated: boolean;
  hydrate(): Promise<void>;
  toggle(productId: string): void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: new Set<string>(),
  hydrated: false,

  async hydrate() {
    if (get().hydrated) {
      return;
    }
    set({ids: new Set((await store.read()) ?? []), hydrated: true});
  },

  toggle(productId) {
    const next = new Set(get().ids);
    if (!next.delete(productId)) {
      next.add(productId);
    }
    set({ids: next});
    void store.write([...next]);
  },
}));

export const selectIsWishlisted =
  (productId: string) =>
  (state: WishlistState): boolean =>
    state.ids.has(productId);
