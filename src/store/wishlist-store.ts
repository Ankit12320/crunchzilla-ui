import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SavedProductItem {
  slug: string;
  name: string;
  price: number;
  variantId: string;
  variantLabel: string;
  image: string;
  viewedAt?: number;
}

interface WishlistState {
  wishlist: SavedProductItem[];
  recentlyViewed: SavedProductItem[];
  toggleWishlist: (item: SavedProductItem) => boolean;
  removeFromWishlist: (slug: string) => void;
  clearWishlist: () => void;
  recordView: (item: SavedProductItem) => void;
}

const MAX_RECENT_ITEMS = 6;

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      wishlist: [],
      recentlyViewed: [],
      toggleWishlist: (item) => {
        let added = false;
        set((state) => {
          const exists = state.wishlist.some((i) => i.slug === item.slug);
          if (exists) {
            return {
              wishlist: state.wishlist.filter((i) => i.slug !== item.slug),
            };
          }
          added = true;
          return {
            wishlist: [{ ...item, viewedAt: Date.now() }, ...state.wishlist],
          };
        });
        return added;
      },
      removeFromWishlist: (slug) =>
        set((state) => ({
          wishlist: state.wishlist.filter((i) => i.slug !== slug),
        })),
      clearWishlist: () => set({ wishlist: [] }),
      recordView: (item) =>
        set((state) => {
          const filtered = state.recentlyViewed.filter((i) => i.slug !== item.slug);
          return {
            recentlyViewed: [
              { ...item, viewedAt: Date.now() },
              ...filtered,
            ].slice(0, MAX_RECENT_ITEMS),
          };
        }),
    }),
    {
      name: "crunchzilla-wishlist-storage",
      partialize: (state) => ({
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
      }),
    }
  )
);
