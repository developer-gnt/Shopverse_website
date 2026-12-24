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

function syncCartItemToServer(
  productId: string,
  variantName: string,
  quantity: number,
  onErrorRevert?: () => void,
) {
  if (!getInMemoryAuthToken() && !isAuthenticatedSession()) return;
  api
    .put('cart/items', { json: { productId, variantName, quantity } })
    .catch(() => {
      onErrorRevert?.();
    });
}

function syncWishlistToServer(productId: string, add: boolean, onErrorRevert?: () => void) {
  if (!getInMemoryAuthToken() && !isAuthenticatedSession()) return;
  const req = add
    ? api.post('wishlist', { json: { productId } })
    : api.delete(`wishlist/${encodeURIComponent(productId)}`);
  req.catch(() => {
    onErrorRevert?.();
  });
}

export const useShopStore = create<ShopStoreState>()(
  persist(
    (set, get) => ({
      cartItems: [],
      wishlistIds: [],
      appliedPromo: null,

      addToCart: (productId, variantName, quantity = 1) => {
        const prevItems = get().cartItems;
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
        syncCartItemToServer(productId, variantName, nextQty, () => set({ cartItems: prevItems }));
      },

      updateCartQty: (productId, variantName, quantity) => {
        const prevItems = get().cartItems;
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
        syncCartItemToServer(productId, variantName, clamped, () => set({ cartItems: prevItems }));
      },

      removeFromCart: (productId, variantName) => {
        const prevItems = get().cartItems;
        set((state) => ({
          cartItems: state.cartItems.filter(
            (item) => !(item.productId === productId && item.variantName === variantName)
          ),
        }));
        syncCartItemToServer(productId, variantName, 0, () => set({ cartItems: prevItems }));
      },

      replaceCartFromServer: (items) => {
        set({ cartItems: items });
      },

      replaceWishlistFromServer: (productIds) => {
        set({ wishlistIds: productIds });
      },

      clearCart: () => set({ cartItems: [], appliedPromo: null }),

      toggleWishlist: (productId) => {
        const prevIds = get().wishlistIds;
        const exists = prevIds.includes(productId);
        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((id) => id !== productId)
            : [...state.wishlistIds, productId],
        }));
        syncWishlistToServer(productId, !exists, () => set({ wishlistIds: prevIds }));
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
