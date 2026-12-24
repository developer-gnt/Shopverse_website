import { create } from 'zustand';
import { api, setAuthenticatedSession, setInMemoryAuthToken } from '../lib/api';
import { UserRole } from '../shared/contracts';
import { useShopStore } from './useStore';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthStoreState {
  user: AuthUser | null;
  initialized: boolean;
  fetchMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (name: string, email: string, password: string) => Promise<AuthUser>;
  claimAdmin: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

async function mergeGuestCartAfterAuth() {
  const guestItems = useShopStore.getState().cartItems;
  try {
    const res = await api
      .post('cart/merge', { json: { items: guestItems } })
      .json<{ items: Array<{ productId: string; variantName: string; quantity: number }> }>();
    useShopStore.getState().replaceCartFromServer(res.items);
    const guestWishlist = useShopStore.getState().wishlistIds;
    const wlRes = await api.get('wishlist').json<{ productIds: string[] }>();
    const mergedWishlist = Array.from(new Set([...wlRes.productIds, ...guestWishlist]));
    if (mergedWishlist.length > 0) {
      useShopStore.getState().replaceWishlistFromServer(mergedWishlist);
      const missingOnServer = guestWishlist.filter((id) => !wlRes.productIds.includes(id));
      for (const id of missingOnServer) {
        api.post('wishlist', { json: { productId: id } }).catch(() => {});
      }
    }
  } catch {
    // Non-fatal if cart merge fails
  }
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  initialized: false,

  fetchMe: async () => {
    try {
      const res = await api.get('auth/me').json<{ user: AuthUser | null }>();
      setAuthenticatedSession(Boolean(res.user));
      set({ user: res.user, initialized: true });
      if (res.user) {
        try {
          const cartRes = await api
            .get('cart')
            .json<{ items: Array<{ productId: string; variantName: string; quantity: number }> }>();
          useShopStore.getState().replaceCartFromServer(cartRes.items);
          const wlRes = await api.get('wishlist').json<{ productIds: string[] }>();
          useShopStore.getState().replaceWishlistFromServer(wlRes.productIds);
        } catch {
          // ignore
        }
      }
    } catch {
      set({ user: null, initialized: true });
    }
  },

  login: async (email, password) => {
    const res = await api
      .post('auth/login', { json: { email, password } })
      .json<{ user: AuthUser; token: string }>();
    setInMemoryAuthToken(res.token);
    if (res.user.role === 'admin') {
      return res.user;
    }
    set({ user: res.user, initialized: true });
    await mergeGuestCartAfterAuth();
    return res.user;
  },

  signup: async (name, email, password) => {
    const res = await api
      .post('auth/signup', { json: { name, email, password } })
      .json<{ user: AuthUser; token: string }>();
    setInMemoryAuthToken(res.token);
    set({ user: res.user, initialized: true });
    await mergeGuestCartAfterAuth();
    return res.user;
  },

  claimAdmin: async (name, email, password) => {
    const res = await api
      .post('auth/claim-admin', { json: { name, email, password } })
      .json<{ user: AuthUser; token: string }>();
    setInMemoryAuthToken(res.token);
    set({ user: res.user, initialized: true });
    return res.user;
  },

  logout: async () => {
    try {
      await api.post('auth/logout');
    } finally {
      setInMemoryAuthToken(null);
      setAuthenticatedSession(false);
      useShopStore.getState().clearCart();
      useShopStore.getState().setAppliedPromo(null);
      useShopStore.getState().replaceWishlistFromServer([]);
      set({ user: null });
    }
  },
}));
