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
    primaryTo: '/shop?category=electronics',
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
    primaryTo: '/shop?category=home-living',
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

  const { data: categories = [] } = useCategoriesQuery();
  const { data: catalogData } = useProductsQuery({ limit: 50 });
  const allProducts = catalogData?.products || [];

  const activeSlide = HERO_SLIDES[heroIndex];
  const homeCategories = useMemo(
    () => categories.filter((cat) => cat.showInHomeRow),
    [categories]
  );

  const featuredProducts = useMemo(() => {
    if (featuredTab === 'best-sellers') {
      return allProducts.filter((p) => p.isBestSeller).slice(0, 4);
    }
    if (featuredTab === 'new-arrivals') {
      return allProducts.filter((p) => p.isNewArrival).slice(0, 4);
    }
    return allProducts.filter((p) => p.isFeatured).slice(0, 4);
  }, [featuredTab, allProducts]);

  const trendingProducts = useMemo(() => {
    const base = allProducts.filter((p) => p.isTrending);
    if (trendingTab === 'all') return base.slice(0, 4);
    return base.filter((p) => p.categorySlug === trendingTab).slice(0, 4);
  }, [trendingTab, allProducts]);

  return (
    <main className="pb-14">
      {/* B. Hero Section */}
      <section className="w-full">
        <div
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="relative w-full overflow-hidden border-b border-sv-border-subtle bg-gradient-to-br from-sv-bg via-sv-surface to-sv-bg"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch lg:min-h-[calc(100svh-4.5rem)]">
            <div className="lg:col-span-6 flex flex-col justify-center px-5 py-10 sm:px-10 sm:py-14 lg:pl-14 lg:pr-10 xl:pl-24 xl:pr-14">
              <div key={activeSlide.id} className="space-y-4 sm:space-y-5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sv-card/90 border border-sv-border-strong px-3 py-1 text-xs font-semibold text-sv-accent w-fit">
                  <span>{activeSlide.badge}</span>
                </span>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-bold leading-[1.1] tracking-tight text-sv-offwhite text-balance">
                  {activeSlide.headlineStart}
                  <span className="text-sv-accent">{activeSlide.headlineAccent}</span>
                </h1>

                <p className="max-w-lg text-sm sm:text-base lg:text-lg leading-relaxed text-sv-muted">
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
            </div>

            <div className="lg:col-span-6 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[calc(100svh-4.5rem)] overflow-hidden bg-sv-surface">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.id}
                  src={slide.imageSrc}
                  alt={slide.imageAlt}
                  referrerPolicy="no-referrer"
                  aria-hidden={idx !== heroIndex}
                  className={cn(
                    'absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out',
                    idx === heroIndex
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-105 pointer-events-none'
                  )}
                />
              ))}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-sv-surface to-transparent hidden lg:block z-10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* C. Benefits Strip */}
      <section className="pt-5">
        <Container>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 sm:p-5">
            {BENEFITS.map((item) => {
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

          <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
            {homeCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                name={cat.name}
                to={`/shop?category=${cat.slug}`}
                imageSrc={cat.imageSrc}
                visualType={cat.visualType}
                variant="compact"
                className="min-w-[132px] sm:min-w-[155px] lg:min-w-0 shrink-0"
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

          <ProductGrid products={featuredProducts} columns={4} />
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
                    onClick={() => navigate('/shop?category=electronics')}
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
                    onClick={() => navigate('/shop?category=home-living')}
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
                  { id: 'electronics', label: 'Electronics' },
                  { id: 'fashion', label: 'Fashion' },
                  { id: 'home-living', label: 'Home & Living' },
                  { id: 'beauty', label: 'Beauty' },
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

          <ProductGrid products={trendingProducts} columns={4} />
        </Container>
      </section>
    </main>
  );
}
