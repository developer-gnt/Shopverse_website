import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowRight,
  Award,
  Headphones,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Container } from '../components/layout/Container';
import { CategoryCard } from '../components/shared/CategoryCard';
import { ProductGrid } from '../components/shared/ProductGrid';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Tabs } from '../components/ui/Controls';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';
import { cn } from '../lib/cn';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    badge: 'New Collection',
    headlineStart: 'Shop Anything From ',
    headlineAccent: 'Anywhere.',
    description:
      'A wide range of products across electronics, fashion, home, beauty, sports and more.',
    primaryTo: '/shop',
    imageSrc: '/src/assets/images/hero_headphones_watch_1796635676176.jpg',
    imageAlt: 'Wireless headphones and smartwatch hero composition',
  },
  {
    id: 'slide-2',
    badge: 'Audio & Tech',
    headlineStart: 'Pure Sound For ',
    headlineAccent: 'Every Day.',
    description:
      'Studio-grade noise cancelling headphones, smart wearables, and true wireless earbuds built for focus and travel.',
    primaryTo: '/categories/electronics-gadgets',
    imageSrc: '/src/assets/images/hero_tech_collection_hd_1796639136410.jpg',
    imageAlt: 'Wireless headphones, smartwatch, and true wireless earbuds collection',
  },
  {
    id: 'slide-3',
    badge: 'Home & Living',
    headlineStart: 'Calm Design For ',
    headlineAccent: 'Your Space.',
    description:
      'Thoughtfully crafted furniture, lighting, and everyday essentials tailored for modern homes.',
    primaryTo: '/categories/home-decor-lighting',
    imageSrc: '/src/assets/images/banner_home_living_1796635678804.jpg',
    imageAlt: 'Minimalist Scandinavian oatmeal sofa in sunlit living space',
  },
];

const BENEFITS = [
  { icon: Truck, title: 'Fast Delivery', subtitle: 'Pan India' },
  { icon: ShieldCheck, title: 'Secure Payments', subtitle: 'Razorpay' },
  { icon: Award, title: 'Quality Products', subtitle: 'Verified Suppliers' },
  { icon: Headphones, title: 'Easy Support', subtitle: 'Dedicated Help' },
];

export function HomePage() {
  const navigate = useNavigate();
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [featuredTab, setFeaturedTab] = useState('featured');
  const [trendingTab, setTrendingTab] = useState('all');

  useEffect(() => {
    if (heroPaused || HERO_SLIDES.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const { data: categories = [] } = useCategoriesQuery(true);
  const { data: featuredData, isLoading: featuredLoading } = useProductsQuery({
    featured: featuredTab === 'featured' || undefined,
    bestSeller: featuredTab === 'best-sellers' || undefined,
    newArrival: featuredTab === 'new-arrivals' || undefined,
    limit: 4,
  });
  const { data: trendingData, isLoading: trendingLoading } = useProductsQuery({
    trending: true,
    category: trendingTab !== 'all' ? trendingTab : undefined,
    limit: 4,
  });

  const activeSlide = HERO_SLIDES[heroIndex];
  const homeCategories = useMemo(
    () => categories.filter((cat) => !cat.parentId),
    [categories]
  );

  const featuredProducts = useMemo(
    () => (featuredData?.products || []).slice(0, 4),
    [featuredData]
  );

  const trendingProducts = useMemo(
    () => (trendingData?.products || []).slice(0, 4),
    [trendingData]
  );

  const featuredColumns: 2 | 3 | 4 = 4;
  const trendingColumns: 2 | 3 | 4 = 4;

  return (
    <main className="pb-14">
      {/* B. Hero Section */}
      <section className="w-full">
        <div
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="relative w-full overflow-hidden border-b border-sv-border-subtle bg-[#151D1B] min-h-[420px] sm:min-h-[480px] lg:min-h-[calc(100svh-4.5rem)] flex items-center"
        >
          {/* Single Continuous Full-Width Background Image Carousel */}
          <div className="absolute inset-0">
            {HERO_SLIDES.map((slide, idx) => (
              <img
                key={slide.id}
                src={slide.imageSrc}
                alt={slide.imageAlt}
                referrerPolicy="no-referrer"
                decoding="async"
                aria-hidden={idx !== heroIndex}
                className={cn(
                  'absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out',
                  idx === heroIndex
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-105 pointer-events-none'
                )}
              />
            ))}
          </div>

          {/* Smooth Dark Gradient Overlay for Text Readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#151D1B]/95 via-[#151D1B]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151D1B]/80 via-transparent to-[#151D1B]/25"
          />

          {/* Foreground Copy & CTAs Over the Image */}
          <Container className="relative z-10 py-14 sm:py-16 lg:py-20">
            <div key={activeSlide.id} className="space-y-4 sm:space-y-5 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sv-card/90 border border-sv-border-strong px-3 py-1 text-xs font-semibold text-sv-accent w-fit backdrop-blur-sm">
                <span>{activeSlide.badge}</span>
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-bold leading-[1.1] tracking-tight text-sv-offwhite text-balance drop-shadow-sm">
                {activeSlide.headlineStart}
                <span className="text-sv-accent">{activeSlide.headlineAccent}</span>
              </h1>

              <p className="max-w-lg text-sm sm:text-base lg:text-lg leading-relaxed text-sv-offwhite/85">
                {activeSlide.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 sm:pt-2">
                <PrimaryButton
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate(activeSlide.primaryTo)}
                >
                  Shop Now
                </PrimaryButton>
                <SecondaryButton
                  size="lg"
                  onClick={() => navigate('/categories')}
                >
                  Explore Categories
                </SecondaryButton>
              </div>
            </div>

            {/* Slide Indicator Dots */}
            <div className="mt-8 flex items-center gap-2">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slide.badge}`}
                  className={cn(
                    'h-2 rounded-full transition-all cursor-pointer',
                    idx === heroIndex
                      ? 'w-6 bg-sv-accent'
                      : 'w-2 bg-sv-offwhite/40 hover:bg-sv-offwhite/70'
                  )}
                />
              ))}
            </div>
          </Container>
        </div>
      </section>

      {/* C. Benefits Strip */}
      <section className="pt-6">
        <Container>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-sv-border-subtle rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 sm:p-5">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3 min-w-0 lg:px-5 first:lg:pl-2 last:lg:pr-2"
                >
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
          </div>
        </Container>
      </section>

      {/* D. Shop by Category */}
      <section className="pt-10 sm:pt-12">
        <Container className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-sv-offwhite">
              Shop by Category
            </h2>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-sv-muted hover:text-sv-accent transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {homeCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                name={cat.name}
                to={`/categories/${cat.slug}`}
                imageSrc={cat.imageSrc}
                visualType={cat.visualType}
                variant="compact"
              />
            ))}
          </div>
        </Container>
      </section>

      {/* E. Featured Products */}
      <section className="pt-10 sm:pt-12">
        <Container className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-sv-offwhite shrink-0">
                Featured Products
              </h2>
              <Tabs
                variant="pill"
                activeId={featuredTab}
                onChange={setFeaturedTab}
                items={[
                  { id: 'featured', label: 'Featured' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                  { id: 'new-arrivals', label: 'New Arrivals' },
                ]}
              />
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-sv-muted hover:text-sv-accent transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredLoading && featuredProducts.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[340px] rounded-2xl bg-sv-surface border border-sv-border-subtle animate-pulse"
                />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <ProductGrid products={featuredProducts} columns={featuredColumns} />
          ) : (
            <div className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-8 text-center text-sm text-sv-muted">
              No products available in this collection yet.
            </div>
          )}
        </Container>
      </section>

      {/* F. Promotional Banners */}
      <section className="pt-10 sm:pt-12">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <div className="group relative flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4 overflow-hidden rounded-2xl bg-sv-surface border border-sv-border-subtle p-5 sm:p-6 xl:p-7 sm:min-h-[210px]">
              <div className="relative z-10 flex-1 min-w-0 sm:max-w-[58%] space-y-2.5 sm:space-y-3">
                <h3 className="text-lg sm:text-xl xl:text-2xl font-bold leading-snug text-sv-offwhite">
                  Upgrade Your Everyday Life
                </h3>
                <p className="text-xs sm:text-sm text-sv-muted">
                  Smart audio &amp; wearable tech engineered for daily ease.
                </p>
                <div className="pt-1">
                  <PrimaryButton
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() => navigate('/categories/electronics-gadgets')}
                  >
                    Shop Now
                  </PrimaryButton>
                </div>
              </div>
              <div className="h-40 w-full sm:h-36 sm:w-36 xl:h-44 xl:w-44 shrink-0 overflow-hidden rounded-xl border border-sv-border-subtle">
                <img
                  src="/src/assets/images/product_tws_earbuds_1796635680215.jpg"
                  alt="Upgrade Your Everyday Life earbuds"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>

            <div className="group relative flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4 overflow-hidden rounded-2xl bg-[#E6E8E0] text-sv-bg p-5 sm:p-6 xl:p-7 sm:min-h-[210px]">
              <div className="relative z-10 flex-1 min-w-0 sm:max-w-[55%] space-y-2.5 sm:space-y-3">
                <h3 className="text-lg sm:text-xl xl:text-2xl font-bold leading-snug text-sv-bg">
                  Make Your Space Better
                </h3>
                <p className="text-xs sm:text-sm text-[#434D45]">
                  Sculptural furniture, task lighting, and calm home accents.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/categories/home-decor-lighting')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sv-bg px-4 py-2 text-xs font-semibold text-sv-offwhite hover:bg-sv-surface transition-colors cursor-pointer"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-40 w-full sm:h-36 sm:w-36 xl:h-44 xl:w-44 shrink-0 overflow-hidden rounded-xl border border-black/10">
                <img
                  src="/src/assets/images/banner_home_living_1796635678804.jpg"
                  alt="Make Your Space Better sofa"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* G. Trending Products */}
      <section className="pt-10 sm:pt-12">
        <Container className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-sv-offwhite shrink-0">
                Trending Products
              </h2>
              <Tabs
                variant="pill"
                activeId={trendingTab}
                onChange={setTrendingTab}
                items={[
                  { id: 'all', label: 'All' },
                  { id: 'electronics-gadgets', label: 'Electronics & Gadgets' },
                  { id: 'fashion-bags-travel', label: 'Fashion & Travel' },
                  { id: 'home-decor-lighting', label: 'Home & Lighting' },
                  { id: 'beauty-personal-care', label: 'Beauty & Care' },
                ]}
              />
            </div>

            <Link
              to="/trending"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-sv-muted hover:text-sv-accent transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {trendingLoading && trendingProducts.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[340px] rounded-2xl bg-sv-surface border border-sv-border-subtle animate-pulse"
                />
              ))}
            </div>
          ) : trendingProducts.length > 0 ? (
            <ProductGrid products={trendingProducts} columns={trendingColumns} />
          ) : (
            <div className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-8 text-center text-sm text-sv-muted">
              No trending products found for this category.
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}
