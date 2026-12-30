/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { CustomCursor } from './components/ui/CustomCursor';
import { LoadingState } from './components/ui/SurfaceAndStates';
import { HomePage } from './pages/HomePage';
import { useAuthStore } from './store/useAuthStore';
import { getCartTotalCount, useShopStore } from './store/useStore';

const WishlistDrawer = lazy(() =>
  import('./components/shared/WishlistDrawer').then((m) => ({ default: m.WishlistDrawer })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const CategoryDetailPage = lazy(() =>
  import('./pages/CategoryDetailPage').then((m) => ({ default: m.CategoryDetailPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const HelpCenterPage = lazy(() =>
  import('./pages/HelpCenterPage').then((m) => ({ default: m.HelpCenterPage })),
);
const InfoPage = lazy(() => import('./pages/InfoPage').then((m) => ({ default: m.InfoPage })));
const ReturnsPolicyPage = lazy(() =>
  import('./pages/ReturnsPolicyPage').then((m) => ({ default: m.ReturnsPolicyPage })),
);
const ShippingPolicyPage = lazy(() =>
  import('./pages/ShippingPolicyPage').then((m) => ({ default: m.ShippingPolicyPage })),
);
const TermsOfServicePage = lazy(() =>
  import('./pages/TermsOfServicePage').then((m) => ({ default: m.TermsOfServicePage })),
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage })),
);
const ProductListingPage = lazy(() =>
  import('./pages/ProductListingPage').then((m) => ({ default: m.ProductListingPage })),
);
const TrendingPage = lazy(() =>
  import('./pages/TrendingPage').then((m) => ({ default: m.TrendingPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search]);
  return null;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const cartItems = useShopStore((s) => s.cartItems);
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const cartCount = getCartTotalCount(cartItems);
  const wishlistCount = wishlistIds.length;

  return (
    <div className="min-h-screen flex flex-col bg-sv-bg text-sv-offwhite">
      <ScrollToTop />

      <SiteHeader
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onOpenAccount={() => navigate('/account')}
        onOpenWishlist={() => setWishlistOpen(true)}
      />

      <div className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-12">
              <LoadingState label="Loading page..." />
            </div>
          }
        >
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:parentSlug" element={<CategoryDetailPage />} />
          <Route path="/categories/:parentSlug/:subSlug" element={<CategoryDetailPage />} />
          <Route path="/shop" element={<ProductListingPage />} />
          <Route path="/product/:slug" element={<ProductDetailsPage />} />
          <Route path="/products/:slug" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/account" element={<AccountPage />} />

          {/* Store policy & support pages */}
          <Route path="/shipping" element={<ShippingPolicyPage />} />
          <Route path="/returns" element={<ReturnsPolicyPage />} />
          <Route path="/support" element={<HelpCenterPage />} />
          <Route
            path="/privacy"
            element={
              <InfoPage
                title="Privacy Policy"
                description="Drop-O-Shop protects customer account data, shipping addresses, and encrypted Razorpay payment sessions in compliance with applicable data protection standards."
              />
            }
          />
          <Route path="/terms" element={<TermsOfServicePage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </div>

      <SiteFooter />
      {wishlistOpen && (
        <Suspense fallback={null}>
          <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CustomCursor />
        <AppShell />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#222A27',
              color: '#EAEDE5',
              border: '1px solid rgba(169, 183, 165, 0.25)',
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
