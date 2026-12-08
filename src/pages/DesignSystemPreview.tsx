import React, { useState } from 'react';
import { ArrowRight, Search, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import {
  DiscountBadge,
  PriceDisplay,
  ProductRating,
  StatusBadge,
  WishlistButton,
} from '../components/ui/BadgesAndPricing';
import {
  AdminPrimaryButton,
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '../components/ui/Buttons';
import {
  Breadcrumbs,
  FormInput,
  QuantitySelector,
  Tabs,
} from '../components/ui/Controls';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SurfaceCard,
} from '../components/ui/SurfaceAndStates';

interface DesignSystemPreviewProps {
  cartCount: number;
  onCartCountChange: (next: number) => void;
  wishlistCount: number;
  onWishlistCountChange: (next: number) => void;
}

const COLOR_TOKENS = [
  { name: 'Background', hex: '#171B1B', token: 'bg-sv-bg', darkText: false },
  { name: 'Surface', hex: '#222A27', token: 'bg-sv-surface', darkText: false },
  { name: 'Elevated Surface', hex: '#303A34', token: 'bg-sv-card', darkText: false },
  { name: 'Primary Text / Store CTA', hex: '#EAEDE5', token: 'bg-sv-offwhite', darkText: true },
  { name: 'Secondary Text', hex: '#A9B7A5', token: 'bg-sv-muted', darkText: true },
  { name: 'Accent / Admin CTA', hex: '#D9E4A0', token: 'bg-sv-accent', darkText: true },
];

export function DesignSystemPreview({
  cartCount,
  onCartCountChange,
  wishlistCount,
  onWishlistCountChange,
}: DesignSystemPreviewProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [pillTab, setPillTab] = useState('featured');
  const [underlineTab, setUnderlineTab] = useState('description');
  const [sampleName, setSampleName] = useState('John Doe');
  const [samplePromo, setSamplePromo] = useState('');
  const [promoError, setPromoError] = useState('');
  const [statePreview, setStatePreview] = useState<'empty' | 'loading' | 'error'>('empty');

  const handleToggleWishlist = () => {
    const next = !wishlisted;
    setWishlisted(next);
    onWishlistCountChange(next ? Math.max(1, wishlistCount + 1) : Math.max(0, wishlistCount - 1));
    toast(next ? 'Added to wishlist' : 'Removed from wishlist');
  };

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-10">
        {/* Top Context Banner */}
        <div className="flex flex-col gap-4 border-b border-sv-border-subtle pb-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'Phase 1', to: '/' },
                { label: 'Design System' },
              ]}
            />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sv-surface border border-sv-border-subtle px-3 py-1 text-xs font-medium text-sv-accent">
              <span>Phase 1 Visual Preview · Design System & Global Shell</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-sv-offwhite">
              ShopVerse Design System
            </h1>
            <p className="text-sm sm:text-base text-sv-muted">
              Locked theme tokens, typography scale, shared UI primitives, and responsive global header/footer built to match the approved design board.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-sv-muted mr-1">Test Header Cart Badge:</span>
            {[0, 3, 14, 105].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onCartCountChange(count)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${cartCount === count
                  ? 'bg-sv-accent text-sv-bg'
                  : 'bg-sv-surface text-sv-muted border border-sv-border-subtle hover:text-sv-offwhite'
                  }`}
              >
                {count > 99 ? `${count} (99+)` : count}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Color Palette */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold text-sv-offwhite">Color Palette</h2>
            <span className="text-xs text-sv-muted">6 Locked Surface & Accent Tokens</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {COLOR_TOKENS.map((item) => (
              <SurfaceCard key={item.hex} variant="surface" padding="sm" className="space-y-3">
                <div
                  className={`h-20 w-full rounded-xl border border-sv-border-subtle flex items-end p-2.5 ${item.token}`}
                >
                  <span
                    className={`text-[11px] font-bold tracking-wide tabular-nums ${item.darkText ? 'text-sv-bg' : 'text-sv-offwhite'
                      }`}
                  >
                    {item.hex}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-sv-offwhite">{item.name}</p>
                  <p className="text-xs text-sv-muted">{item.token}</p>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>

        {/* 2. Typography & Key Components */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Typography */}
          <SurfaceCard variant="surface" padding="lg" className="space-y-6">
            <div className="flex items-center justify-between border-b border-sv-border-subtle pb-4">
              <h2 className="text-xl font-bold text-sv-offwhite">Typography</h2>
              <span className="text-xs text-sv-muted">Manrope / Inter</span>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sv-card text-3xl font-bold text-sv-offwhite border border-sv-border-subtle">
                Aa
              </div>
              <div>
                <p className="text-base font-bold text-sv-offwhite">Manrope / Inter</p>
                <p className="text-sm text-sv-muted">Clean, modern and highly readable</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-sv-border-subtle">
              <div>
                <span className="text-[11px] text-sv-muted">Hero Headline · 36px–48px Bold</span>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
                  Shop Anything From <span className="text-sv-accent">Anywhere.</span>
                </p>
              </div>
              <div>
                <span className="text-[11px] text-sv-muted">Section Heading · 20px–24px Bold</span>
                <p className="text-xl font-bold text-sv-offwhite">Featured Products</p>
              </div>
              <div>
                <span className="text-[11px] text-sv-muted">Body & Metadata · 14px / 12px Regular</span>
                <p className="text-sm text-sv-muted leading-relaxed">
                  A wide range of products across electronics, fashion, home, beauty, sports and more.
                </p>
              </div>
            </div>
          </SurfaceCard>

          {/* Key Components */}
          <SurfaceCard variant="surface" padding="lg" className="space-y-6">
            <div className="flex items-center justify-between border-b border-sv-border-subtle pb-4">
              <h2 className="text-xl font-bold text-sv-offwhite">Key Components</h2>
              <span className="text-xs text-sv-muted">Buttons, Badges & Interactive Controls</span>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-sv-muted">Primary, Secondary & Icon Buttons</p>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryButton
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => toast.success('Primary action clicked')}
                >
                  Shop Now
                </PrimaryButton>
                <SecondaryButton onClick={() => toast('Secondary action clicked')}>
                  Explore Categories
                </SecondaryButton>
                <WishlistButton active={wishlisted} onToggle={handleToggleWishlist} size="md" />
                <IconButton
                  label="Search catalog"
                  variant="surface"
                  size="md"
                  onClick={() => toast('Search icon clicked')}
                >
                  <Search className="h-4 w-4" strokeWidth={1.75} />
                </IconButton>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <PrimaryButton
                  shape="rounded"
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                  onClick={() => {
                    onCartCountChange(cartCount + 1);
                    toast.success('Added item to cart');
                  }}
                >
                  Add to Cart
                </PrimaryButton>
                <AdminPrimaryButton onClick={() => toast.success('Admin primary action')}>
                  Admin Action
                </AdminPrimaryButton>
                <SecondaryButton shape="rounded">Buy Now</SecondaryButton>
              </div>
            </div>

            {/* Pricing, Rating, Discount, Quantity */}
            <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
              <p className="text-xs font-medium text-sv-muted">Pricing, Badges, Rating & Stepper</p>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4">
                <div className="space-y-1.5">
                  <ProductRating rating={4.8} reviewCount={248} showReviewsLabel />
                  <PriceDisplay pricePaise={249900} mrpPaise={399900} size="lg" />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <DiscountBadge percent={38} />
                  <StatusBadge label="Paid" tone="accent" />
                  <StatusBadge label="Dispatched" tone="elevated" />
                  <QuantitySelector value={quantity} onChange={setQuantity} />
                </div>
              </div>
            </div>
          </SurfaceCard>
        </section>

        {/* 3. Navigation Controls, Inputs & Surfaces */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tabs & Inputs */}
          <SurfaceCard variant="surface" padding="lg" className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-sv-muted">Pill Filter Tabs (Home / Trending)</p>
              <Tabs
                variant="pill"
                activeId={pillTab}
                onChange={setPillTab}
                items={[
                  { id: 'featured', label: 'Featured' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                  { id: 'new-arrivals', label: 'New Arrivals' },
                ]}
              />
            </div>

            <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
              <p className="text-xs font-medium text-sv-muted">Underline Tabs (Product Details)</p>
              <Tabs
                variant="underline"
                activeId={underlineTab}
                onChange={setUnderlineTab}
                items={[
                  { id: 'description', label: 'Description' },
                  { id: 'specifications', label: 'Specifications' },
                  { id: 'reviews', label: 'Reviews', count: 248 },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-sv-border-subtle">
              <FormInput
                label="Full Name"
                required
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                placeholder="John Doe"
              />
              <FormInput
                label="Promo Code"
                value={samplePromo}
                onChange={(e) => {
                  setSamplePromo(e.target.value);
                  setPromoError(
                    e.target.value && e.target.value !== 'SAVE10'
                      ? 'Sample validation: try SAVE10'
                      : ''
                  );
                }}
                placeholder="Enter code"
                error={promoError}
              />
            </div>
          </SurfaceCard>

          {/* Surface Hierarchy & Feedback States */}
          <SurfaceCard variant="surface" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-sv-muted">Feedback States (Empty / Loading / Error)</p>
              <div className="inline-flex items-center gap-1.5">
                {(['empty', 'loading', 'error'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setStatePreview(mode)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors ${statePreview === mode
                      ? 'bg-sv-accent text-sv-bg'
                      : 'bg-sv-card text-sv-muted hover:text-sv-offwhite'
                      }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {statePreview === 'empty' && (
              <EmptyState
                title="Your cart is empty"
                description="Looks like you haven't added any products yet. Explore our categories to find something you love."
                actionLabel="Explore Categories"
                onAction={() => toast('Navigates to Categories in Phase 2')}
              />
            )}

            {statePreview === 'loading' && <LoadingState label="Fetching catalog items..." />}

            {statePreview === 'error' && (
              <ErrorState
                title="Unable to load products"
                description="We encountered a temporary issue while loading this section."
                onRetry={() => toast('Retry triggered')}
              />
            )}
          </SurfaceCard>
        </section>
      </Container>
    </main>
  );
}
