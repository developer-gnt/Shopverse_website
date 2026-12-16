/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { WishlistDrawer } from './components/shared/WishlistDrawer';
import { CustomCursor } from './components/ui/CustomCursor';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DesignSystemPreview } from './pages/DesignSystemPreview';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ProductListingPage } from './pages/ProductListingPage';
import { TrendingPage } from './pages/TrendingPage';
import { useAuthStore } from './store/useAuthStore';
import { getCartTotalCount, useShopStore } from './store/useStore';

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
          <Route
            path="/shipping"
            element={
              <InfoPage
                title="Shipping Policy"
                description="ShopVerse coordinates pan-India fulfillment directly through verified suppliers. Standard delivery timelines and shipping terms are confirmed at checkout."
              />
            }
          />
          <Route
            path="/returns"
            element={
              <InfoPage
                title="Returns & Refunds"
                description="Eligible items may be returned within the configured return window in original packaging. Prepaid Razorpay refunds are processed back to the original payment method."
              />
            }
          />
          <Route
            path="/support"
            element={
              <InfoPage
                title="Help Center"
                description="Need assistance with an order, sizing, or product specifications? Sign in to your account to view live order tracking and support updates."
              />
            }
          />
          <Route
            path="/privacy"
            element={
              <InfoPage
                title="Privacy Policy"
                description="ShopVerse protects customer account data, shipping addresses, and encrypted Razorpay payment sessions in compliance with applicable data protection standards."
              />
            }
          />
          <Route
            path="/terms"
            element={
              <InfoPage
                title="Terms of Service"
                description="All orders placed on ShopVerse use prepaid Razorpay checkout. Authoritative prices and availability are verified server-side at checkout."
              />
            }
          />

          <Route
            path="/design-system"
            element={
              <DesignSystemPreview
                cartCount={cartCount}
                onCartCountChange={() => {}}
                wishlistCount={wishlistCount}
                onWishlistCountChange={() => {}}
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <SiteFooter />
      <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} />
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
