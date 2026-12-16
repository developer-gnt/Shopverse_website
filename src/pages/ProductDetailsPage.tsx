import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { ProductGrid } from '../components/shared/ProductGrid';
import { ProductVisual } from '../components/shared/ProductVisual';
import { SeoHead } from '../components/shared/SeoHead';
import {
  PriceDisplay,
  ProductRating,
  WishlistButton,
} from '../components/ui/BadgesAndPricing';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { BackButton } from '../components/ui/BackButton';
import {
  Breadcrumbs,
  QuantitySelector,
  Tabs,
} from '../components/ui/Controls';
import { EmptyState, LoadingState } from '../components/ui/SurfaceAndStates';
import { useCategoriesQuery, useProductDetailQuery, useProductsQuery } from '../hooks/useCatalog';
import { api, extractApiError } from '../lib/api';
import { cn } from '../lib/cn';
import { useAuthStore } from '../store/useAuthStore';
import { useShopStore } from '../store/useStore';

const TRUST_BENEFITS = [
  { icon: Truck, title: 'Free Delivery', subtitle: 'Pan India' },
  { icon: RotateCcw, title: '7-Day Returns', subtitle: 'Hassle Free' },
  { icon: ShieldCheck, title: '1 Year Warranty', subtitle: 'Brand Support' },
  { icon: ShoppingBag, title: 'Secure Payment', subtitle: 'Razorpay' },
];

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useProductDetailQuery(slug);
  const { data: parentCategories = [] } = useCategoriesQuery(true);
  const authUser = useAuthStore((s) => s.user);

  const [selectedThumb, setSelectedThumb] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState('Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const addToCart = useShopStore((s) => s.addToCart);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wishlistIds = useShopStore((s) => s.wishlistIds);

  const { data: relatedSameCat } = useProductsQuery({
    category: product?.categorySlug,
    limit: 5,
  });
  const { data: relatedFallback } = useProductsQuery({ limit: 5 });

  React.useEffect(() => {
    if (product) {
      const urlColor = searchParams.get('color');
      const matchedFromUrl = product.variants.find(
        (v) => v.name.toLowerCase() === urlColor?.toLowerCase(),
      );
      setSelectedVariant(matchedFromUrl?.name || product.variants[0]?.name || 'Standard');
      setSelectedThumb(0);
      setQuantity(1);
      setZoomOpen(false);
    }
  }, [product?.id]);

  if (isLoading && !product) {
    return (
      <main className="py-12">
        <Container>
          <LoadingState label="Loading product details..." />
        </Container>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="py-12">
        <Container>
          <EmptyState
            title="Product not found"
            description="The product you are looking for is currently unavailable."
            actionLabel="Browse Shop"
            onAction={() => navigate('/shop')}
          />
        </Container>
      </main>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  type VariantDetail = {
    id: string;
    sku: string;
    color: string;
    size: string;
    mrpPaise: number;
    sellingPricePaise: number;
    isAvailable: boolean;
    stockQuantity: number;
    imageUrl: string | null;
  };
  const variantDetails =
    (product as typeof product & { variantDetails?: VariantDetail[] }).variantDetails ?? [];
  const activeColorObj = product.variants.find((v) => v.name === selectedVariant);
  const activeVariantDetail = variantDetails.find(
    (v) => v.color.toLowerCase() === selectedVariant.toLowerCase(),
  );
  const effectivePricePaise = activeVariantDetail?.sellingPricePaise ?? product.pricePaise;
  const effectiveMrpPaise = activeVariantDetail?.mrpPaise ?? product.mrpPaise;
  const effectiveInStock = activeVariantDetail
    ? activeVariantDetail.isAvailable && activeVariantDetail.stockQuantity > 0
    : product.inStock;
  const effectiveStockQty = activeVariantDetail?.stockQuantity;
  const effectiveSku = activeVariantDetail?.sku;

  const productImages = (product as typeof product & { images?: string[] }).images;
  const baseImageSrc = activeVariantDetail?.imageUrl || product.imageSrc;
  const galleryImages =
    productImages && productImages.length > 0
      ? activeVariantDetail?.imageUrl
        ? [activeVariantDetail.imageUrl, ...productImages.filter((u) => u !== activeVariantDetail.imageUrl)]
        : productImages
      : baseImageSrc
        ? [baseImageSrc]
        : [];
  const galleryThumbs =
    galleryImages.length > 1
      ? galleryImages.map((src, i) => ({
          id: `thumb-${i}`,
          src,
          label: `${product.title} (${selectedVariant}) view ${i + 1}`,
          isVideo: false,
        }))
      : [
          { id: 'thumb-1', src: baseImageSrc, label: `${product.title} front view`, isVideo: false },
          { id: 'thumb-2', src: baseImageSrc, label: `${product.title} angle view`, isVideo: false },
          { id: 'thumb-3', src: baseImageSrc, label: `${product.title} detail view`, isVideo: false },
          { id: 'thumb-video', src: baseImageSrc, label: `${product.title} studio preview`, isVideo: true },
        ];
  const activeImageSrc = galleryThumbs[selectedThumb]?.src || baseImageSrc;

  const relatedProducts = (() => {
    const sameCat = (relatedSameCat?.products ?? []).filter((p) => p.id !== product.id);
    if (sameCat.length >= 2) return sameCat.slice(0, 4);
    const others = (relatedFallback?.products ?? []).filter(
      (p) => p.id !== product.id && !sameCat.some((s) => s.id === p.id),
    );
    return [...sameCat, ...others].slice(0, 4);
  })();

  const handleSelectVariant = (variantName: string) => {
    setSelectedVariant(variantName);
    setSelectedThumb(0);
    const next = new URLSearchParams(searchParams);
    next.set('color', variantName);
    setSearchParams(next, { replace: true });
  };

  const handleAddToCart = () => {
    if (!effectiveInStock) return;
    addToCart(product.id, selectedVariant, quantity);
    toast.success(`Added ${quantity} × ${product.title} (${selectedVariant}) to cart`);
  };

  const handleBuyNow = () => {
    if (!effectiveInStock) return;
    addToCart(product.id, selectedVariant, quantity);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) {
      toast('Please sign in to leave a review');
      navigate('/account');
      return;
    }
    if (reviewComment.trim().length < 5) {
      toast.error('Review must be at least 5 characters');
      return;
    }

    setSubmittingReview(true);
    try {
      await api
        .post(`products/${product.slug}/reviews`, {
          json: { rating: reviewRating, comment: reviewComment.trim() },
        })
        .json();
      setReviewComment('');
      await queryClient.invalidateQueries({ queryKey: ['product', product.slug] });
      toast.success('Thank you! Your review has been published.');
    } catch (err) {
      toast.error(await extractApiError(err, 'Failed to submit review'));
    } finally {
      setSubmittingReview(false);
    }
  };

  const parentCategoryMatch = parentCategories.find(
    (p) =>
      p.slug === product.categorySlug ||
      p.subcategories?.some((s) => s.slug === product.categorySlug),
  );
  const subcategoryMatch = parentCategoryMatch?.subcategories?.find(
    (s) => s.slug === product.categorySlug,
  );

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Categories', to: '/categories' },
    ...(parentCategoryMatch
      ? [
          {
            label: parentCategoryMatch.name,
            to: `/categories/${parentCategoryMatch.slug}`,
          },
          ...(subcategoryMatch
            ? [
                {
                  label: subcategoryMatch.name,
                  to: `/categories/${parentCategoryMatch.slug}/${subcategoryMatch.slug}`,
                },
              ]
            : []),
        ]
      : [{ label: product.categoryName, to: `/shop?category=${product.categorySlug}` }]),
    { label: product.title },
  ];

  return (
    <main className="py-6 sm:py-10 pb-16">
      <SeoHead
        title={`${product.title} | ${product.brand} | ShopVerse`}
        description={product.subtitle || product.description}
        canonicalPath={`/product/${product.slug}`}
      />
      <Container className="space-y-10">
        <div className="flex flex-wrap items-center gap-3">
          <BackButton
            label="Back"
            fallbackTo={
              parentCategoryMatch && subcategoryMatch
                ? `/categories/${parentCategoryMatch.slug}/${subcategoryMatch.slug}`
                : parentCategoryMatch
                  ? `/categories/${parentCategoryMatch.slug}`
                  : '/shop'
            }
          />
          <Breadcrumbs items={breadcrumbItems} />
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
            <div className="flex sm:flex-col gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar sm:overflow-visible pb-1 sm:pb-0 shrink-0">
              {galleryThumbs.map((thumb, idx) => {
                const isSelected = selectedThumb === idx;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setSelectedThumb(idx)}
                    aria-label={thumb.label}
                    aria-pressed={isSelected}
                    className={cn(
                      'relative h-14 w-14 sm:h-16 sm:w-16 xl:h-20 xl:w-20 shrink-0 overflow-hidden rounded-xl border transition-colors cursor-pointer',
                      isSelected
                        ? 'border-sv-accent ring-1 ring-sv-accent'
                        : 'border-sv-border-subtle hover:border-sv-border-strong'
                    )}
                  >
                    <ProductVisual
                      imageSrc={thumb.src}
                      visualType={product.visualType}
                      alt={thumb.label}
                      imageClassName={
                        galleryImages.length <= 1 && idx === 1
                          ? 'scale-110 object-left'
                          : galleryImages.length <= 1 && idx === 2
                            ? 'scale-110 object-right'
                            : ''
                      }
                    />
                    {thumb.isVideo && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sv-offwhite">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sv-offwhite text-sv-bg">
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="group relative flex-1 aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-2xl bg-sv-surface border border-sv-border-subtle">
              <ProductVisual
                imageSrc={activeImageSrc}
                visualType={product.visualType}
                alt={`${product.title} - ${selectedVariant}`}
                eager
                imageClassName={cn(
                  'transition-transform duration-300 group-hover:scale-[1.04]',
                  galleryImages.length <= 1 && selectedThumb === 1
                    ? 'scale-105 object-left'
                    : galleryImages.length <= 1 && selectedThumb === 2
                      ? 'scale-105 object-right'
                      : '',
                )}
              />
              {activeColorObj && (
                <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-sv-bg/85 border border-sv-border-strong px-3 py-1 text-xs font-medium text-sv-offwhite backdrop-blur-sm">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/30"
                    style={{ backgroundColor: activeColorObj.colorHex }}
                  />
                  <span>{activeColorObj.name}</span>
                </div>
              )}
              {activeImageSrc && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-sv-bg/85 border border-sv-border-strong text-sv-offwhite hover:border-sv-accent hover:text-sv-accent backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              )}
              {galleryImages.length <= 1 && selectedThumb === 3 && (
                <div className="absolute bottom-4 left-4 rounded-full bg-sv-bg/85 border border-sv-border-strong px-3 py-1 text-xs font-medium text-sv-offwhite">
                  360° Studio Preview
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-6 space-y-5 xl:space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  {product.brand && (
                    <span className="inline-block text-xs font-semibold uppercase tracking-wider text-sv-accent">
                      {product.brand}
                    </span>
                  )}
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
                    {product.title}
                  </h1>
                  <p className="text-sm text-sv-muted">{product.subtitle}</p>
                </div>
                <WishlistButton
                  size="md"
                  active={isWishlisted}
                  onToggle={() => {
                    toggleWishlist(product.id);
                    toast(
                      isWishlisted
                        ? `Removed ${product.title} from wishlist`
                        : `Saved ${product.title} to wishlist`
                    );
                  }}
                  productName={product.title}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <ProductRating
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  showReviewsLabel
                />
                {effectiveSku && (
                  <span className="text-[11px] font-mono text-sv-muted border border-sv-border-subtle rounded-md px-2 py-0.5 bg-sv-surface">
                    SKU: {effectiveSku}
                  </span>
                )}
              </div>

              <div className="pt-1">
                <PriceDisplay
                  pricePaise={effectivePricePaise}
                  mrpPaise={effectiveMrpPaise}
                  size="lg"
                />
              </div>
            </div>

            {product.features.length > 0 && (
              <ul className="space-y-2 border-t border-sv-border-subtle pt-4">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5 text-sm text-sv-offwhite/90">
                    <Check className="h-4 w-4 text-sv-accent shrink-0" strokeWidth={2.25} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}

            {product.variants.length > 0 && (
              <div className="space-y-2.5 border-t border-sv-border-subtle pt-4">
                <p className="text-xs font-medium text-sv-muted">
                  Color: <span className="text-sv-offwhite font-semibold">{selectedVariant}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {product.variants.map((variant) => {
                    const isActive = variant.name === selectedVariant;
                    const variantRow = variantDetails.find(
                      (v) => v.color.toLowerCase() === variant.name.toLowerCase(),
                    );
                    const isVariantAvailable = variantRow
                      ? variantRow.isAvailable && variantRow.stockQuantity > 0
                      : product.inStock;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleSelectVariant(variant.name)}
                        aria-label={`Select color ${variant.name}`}
                        aria-pressed={isActive}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer',
                          isActive
                            ? 'border-sv-accent bg-sv-card text-sv-accent ring-1 ring-sv-accent/40'
                            : 'border-sv-border-strong bg-sv-surface text-sv-offwhite hover:border-sv-accent/60',
                          !isVariantAvailable && 'opacity-50',
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/25 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4 border-t border-sv-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-medium text-sv-muted">Quantity:</span>
                <QuantitySelector value={quantity} onChange={setQuantity} />
                {effectiveInStock ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sv-accent">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      In Stock
                      {typeof effectiveStockQty === 'number' ? ` (${effectiveStockQty} available)` : ''}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-red-300">Currently Out of Stock</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PrimaryButton
                  size="lg"
                  shape="rounded"
                  fullWidth
                  disabled={!effectiveInStock}
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </PrimaryButton>
                <SecondaryButton
                  size="lg"
                  shape="rounded"
                  fullWidth
                  disabled={!effectiveInStock}
                  onClick={handleBuyNow}
                >
                  Buy Now
                </SecondaryButton>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-sv-surface border border-sv-border-subtle p-3.5 text-xs">
                <div className="flex items-center gap-2.5 text-sv-offwhite">
                  <Truck className="h-4 w-4 text-sv-accent shrink-0" />
                  <span>
                    <strong className="font-semibold">Pan-India Delivery</strong>{' '}
                    <span className="text-sv-muted">· Verified supplier dispatch</span>
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-sv-offwhite">
                  <RotateCcw className="h-4 w-4 text-sv-accent shrink-0" />
                  <span>
                    <strong className="font-semibold">Easy Returns</strong>{' '}
                    <span className="text-sv-muted">· 7-day return window</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <section className="space-y-5 pt-4">
          <Tabs
            variant="underline"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              { id: 'description', label: 'Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'reviews', label: 'Reviews', count: product.reviewCount },
            ]}
          />

          <div className="py-1">
            {activeTab === 'description' && (
              <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-sv-muted">
                {product.description}
              </p>
            )}

            {activeTab === 'specifications' && (
              <div className="max-w-2xl rounded-2xl bg-sv-surface border border-sv-border-subtle divide-y divide-sv-border-subtle">
                {product.specs.length === 0 ? (
                  <p className="px-4 py-4 text-sm text-sv-muted">
                    Standard manufacturer specifications apply.
                  </p>
                ) : (
                  product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <span className="text-sv-muted">{spec.label}</span>
                      <span className="font-medium text-sv-offwhite text-right">{spec.value}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="max-w-3xl space-y-5">
                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-sv-offwhite">Write a Review</h3>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5 cursor-pointer"
                        >
                          <Star
                            className={cn(
                              'h-4 w-4',
                              star <= reviewRating
                                ? 'fill-sv-accent text-sv-accent'
                                : 'text-sv-muted/40'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={
                      authUser
                        ? 'Share your experience with this product...'
                        : 'Sign in on your Account page to post a verified review...'
                    }
                    className="w-full rounded-xl bg-sv-bg/80 border border-sv-border-strong p-3 text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                  />
                  <div className="flex justify-end">
                    <PrimaryButton
                      type="submit"
                      size="sm"
                      shape="rounded"
                      disabled={submittingReview}
                    >
                      {submittingReview ? 'Posting...' : authUser ? 'Submit Review' : 'Sign In to Review'}
                    </PrimaryButton>
                  </div>
                </form>

                {product.reviews.length === 0 ? (
                  <p className="text-sm text-sv-muted">No reviews yet. Be the first to review this item.</p>
                ) : (
                  product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-sv-offwhite">{rev.author}</span>
                        <span className="text-sv-muted">{rev.date}</span>
                      </div>
                      <ProductRating rating={rev.rating} />
                      <p className="text-sm text-sv-muted leading-relaxed pt-1">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 sm:p-5">
          {TRUST_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sv-card text-sv-accent border border-sv-border-subtle">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-sv-offwhite truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-sv-muted truncate">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {relatedProducts.length > 0 && (
          <section className="space-y-5 pt-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl sm:text-2xl font-bold text-sv-offwhite">
                Related Products
              </h2>
            </div>
            <ProductGrid products={relatedProducts} columns={4} />
          </section>
        )}
      </Container>

      {zoomOpen && activeImageSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} enlarged image`}
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoomed image"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-sv-surface border border-sv-border-strong text-sv-offwhite hover:border-sv-accent hover:text-sv-accent cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImageSrc}
            alt={product.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-2xl border border-sv-border-strong object-contain bg-sv-surface"
          />
        </div>
      )}
    </main>
  );
}
