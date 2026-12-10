import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, getInMemoryAuthToken, isAuthenticatedSession } from '../lib/api';
import { PromoRecord } from '../shared/contracts';

export interface CartLineItem {
  productId: string;
  variantName: string;
  quantity: number;
}

interface ShopStoreState {
  cartItems: CartLineItem[];
  wishlistIds: string[];
  appliedPromo: PromoRecord | null;
  addToCart: (productId: string, variantName: string, quantity?: number) => void;
  updateCartQty: (productId: string, variantName: string, quantity: number) => void;
  removeFromCart: (productId: string, variantName: string) => void;
  replaceCartFromServer: (items: CartLineItem[]) => void;
  replaceWishlistFromServer: (productIds: string[]) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  setAppliedPromo: (promo: PromoRecord | null) => void;
}

const INITIAL_CART: CartLineItem[] = [
  { productId: 'prod-1', variantName: 'Off White', quantity: 1 },
  { productId: 'prod-2', variantName: 'Black', quantity: 1 },
  { productId: 'prod-3', variantName: 'Grey', quantity: 1 },
];

function syncCartItemToServer(productId: string, variantName: string, quantity: number) {
  if (!getInMemoryAuthToken() && !isAuthenticatedSession()) return;
  api
    .put('cart/items', { json: { productId, variantName, quantity } })
    .catch(() => {
      // ignore offline sync error
    });
}

function syncWishlistToServer(productId: string, add: boolean) {
  if (!getInMemoryAuthToken() && !isAuthenticatedSession()) return;
  if (add) {
    api.post('wishlist', { json: { productId } }).catch(() => {});
  } else {
    api.delete(`wishlist/${encodeURIComponent(productId)}`).catch(() => {});
  }
}

export const useShopStore = create<ShopStoreState>()(
  persist(
    (set, get) => ({
      cartItems: INITIAL_CART,
      wishlistIds: ['prod-1', 'prod-7'],
      appliedPromo: null,

      addToCart: (productId, variantName, quantity = 1) => {
        let nextQty = quantity;
        set((state) => {
          const idx = state.cartItems.findIndex(
            (item) => item.productId === productId && item.variantName === variantName
          );
          if (idx >= 0) {
            const next = [...state.cartItems];
            nextQty = Math.min(99, next[idx].quantity + quantity);
            next[idx] = { ...next[idx], quantity: nextQty };
            return { cartItems: next };
          }
          return {
            cartItems: [...state.cartItems, { productId, variantName, quantity: nextQty }],
          };
        });
        syncCartItemToServer(productId, variantName, nextQty);
      },

      updateCartQty: (productId, variantName, quantity) => {
        const clamped = quantity <= 0 ? 0 : Math.min(99, quantity);
        set((state) => {
          if (clamped <= 0) {
            return {
              cartItems: state.cartItems.filter(
                (item) => !(item.productId === productId && item.variantName === variantName)
              ),
            };
          }
          return {
            cartItems: state.cartItems.map((item) =>
              item.productId === productId && item.variantName === variantName
                ? { ...item, quantity: clamped }
                : item
            ),
          };
        });
        syncCartItemToServer(productId, variantName, clamped);
      },

      removeFromCart: (productId, variantName) => {
        set((state) => ({
          cartItems: state.cartItems.filter(
            (item) => !(item.productId === productId && item.variantName === variantName)
          ),
        }));
        syncCartItemToServer(productId, variantName, 0);
      },

      replaceCartFromServer: (items) => {
        set({ cartItems: items });
      },

      replaceWishlistFromServer: (productIds) => {
        set({ wishlistIds: productIds });
      },

      clearCart: () => set({ cartItems: [], appliedPromo: null }),

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((id) => id !== productId)
            : [...state.wishlistIds, productId],
        }));
        syncWishlistToServer(productId, !exists);
      },

      setAppliedPromo: (promo) => set({ appliedPromo: promo }),
    }),
    {
      name: 'shopverse-guest-store-v1',
    }
  )
);

export function getCartTotalCount(items: CartLineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
