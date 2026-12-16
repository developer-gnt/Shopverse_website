import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  getParentCategoryImage,
  getSubcategoryImage,
} from '../data/categoryImages';
import { Container } from '../components/layout/Container';
import {
  FilterOption,
  FilterSidebar,
  ProductFilterState,
} from '../components/shared/FilterSidebar';
import { ProductGrid } from '../components/shared/ProductGrid';
import { ProductVisual } from '../components/shared/ProductVisual';
import { SeoHead } from '../components/shared/SeoHead';
import { SortDropdown, SortOptionValue } from '../components/shared/SortDropdown';
import { SecondaryButton, PrimaryButton } from '../components/ui/Buttons';
import { BackButton } from '../components/ui/BackButton';
import { Breadcrumbs } from '../components/ui/Controls';
import { EmptyState, LoadingState } from '../components/ui/SurfaceAndStates';
import { useCategoryDetailQuery, useProductsQuery } from '../hooks/useCatalog';
import { cn } from '../lib/cn';

const DEFAULT_MIN_PRICE_PAISE = 50000;
const DEFAULT_MAX_PRICE_PAISE = 5000000;

export function CategoryDetailPage() {
  const navigate = useNavigate();
  const { parentSlug, subSlug } = useParams<{ parentSlug: string; subSlug?: string }>();

  const [sort, setSort] = useState<SortOptionValue>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [productSearch, setProductSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number>(0);
  const [selectedMinRating, setSelectedMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);

  const { data: parentCategory, isLoading: parentLoading } = useCategoryDetailQuery(parentSlug);
  const { data: subCategory, isLoading: subLoading } = useCategoryDetailQuery(subSlug);

  const activeSlug = subSlug || parentSlug || '';

  useEffect(() => {
    setSelectedBrands([]);
    setSelectedMaxPrice(0);
    setSelectedMinRating(0);
    setInStockOnly(false);
    setProductSearch('');
  }, [activeSlug]);

  // Facet pool for dynamic brand & price filters
  const { data: facetPoolData } = useProductsQuery({
    category: activeSlug || undefined,
    limit: 50,
  });

  // Real parent-category products to display when a subcategory currently has 0 assigned items
  const { data: parentProductsData } = useProductsQuery({
    category: subSlug && parentSlug ? parentSlug : undefined,
    limit: 8,
  });

  const {
    brandOptions,
    inStockCount,
    minCatalogPricePaise,
    maxCatalogPricePaise,
    priceStepPaise,
  } = useMemo(() => {
    const basePool = facetPoolData?.products || [];
    const brandMap = new Map<string, number>();
    let stockTotal = 0;
    let rawMin = Infinity;
    let rawMax = 0;

    for (const prod of basePool) {
      brandMap.set(prod.brand, (brandMap.get(prod.brand) || 0) + 1);
      if (prod.inStock) stockTotal += 1;
      if (prod.pricePaise < rawMin) rawMin = prod.pricePaise;
      if (prod.pricePaise > rawMax) rawMax = prod.pricePaise;
    }

    const brOpts: FilterOption[] = Array.from(brandMap.entries()).map(([label, count]) => ({
      label,
      value: label,
      count,
    }));

    const hasPrices = basePool.length > 0 && Number.isFinite(rawMin) && rawMax > 0;
    const minPrice = hasPrices
      ? Math.max(10000, Math.floor(rawMin / 10000) * 10000)
      : DEFAULT_MIN_PRICE_PAISE;
    const maxPrice = hasPrices
      ? Math.max(minPrice + 10000, Math.ceil(rawMax / 50000) * 50000)
      : DEFAULT_MAX_PRICE_PAISE;
    const span = maxPrice - minPrice;
    const step = span <= 500000 ? 10000 : span <= 2000000 ? 25000 : 50000;

    return {
      brandOptions: brOpts,
      inStockCount: stockTotal,
      minCatalogPricePaise: minPrice,
      maxCatalogPricePaise: maxPrice,
      priceStepPaise: step,
    };
  }, [facetPoolData]);

  const effectiveMaxPrice =
    selectedMaxPrice > 0
      ? Math.min(Math.max(selectedMaxPrice, minCatalogPricePaise), maxCatalogPricePaise)
      : maxCatalogPricePaise;

  const filters: ProductFilterState = {
    categories: activeSlug ? [activeSlug] : [],
    subcategories: [],
    brands: selectedBrands,
    maxPricePaise: effectiveMaxPrice,
    minRating: selectedMinRating,
    inStockOnly,
  };

  const { data: productsData, isFetching: productsFetching } = useProductsQuery({
    category: activeSlug || undefined,
    q: productSearch.trim() || undefined,
    brands: selectedBrands.length > 0 ? selectedBrands : undefined,
    maxPrice: effectiveMaxPrice < maxCatalogPricePaise ? effectiveMaxPrice : undefined,
    minRating: selectedMinRating > 0 ? selectedMinRating : undefined,
    inStock: inStockOnly || undefined,
    sort,
    limit: 50,
  });

  const activeCategory = subSlug ? subCategory : parentCategory;
  const subcategories = parentCategory?.subcategories ?? [];
  const filteredSubcategories = useMemo(() => {
    const term = subSearch.trim().toLowerCase();
    if (!term) return subcategories;
    return subcategories.filter((s) => s.name.toLowerCase().includes(term));
  }, [subcategories, subSearch]);

  const products = productsData?.products ?? [];
  const isLoading = parentLoading || (Boolean(subSlug) && subLoading);

  const canonicalPath = subSlug
    ? `/categories/${parentSlug}/${subSlug}`
    : `/categories/${parentSlug}`;

  const pageTitle = activeCategory
    ? subSlug && parentCategory
      ? `${activeCategory.name} — ${parentCategory.name} | ShopVerse`
      : `${activeCategory.name} | ShopVerse`
    : 'Category | ShopVerse';

  const pageDescription =
    activeCategory?.description ||
    activeCategory?.descriptor ||
    'Browse curated products on ShopVerse.';

  const jsonLd = useMemo(() => {
    if (!parentCategory) return undefined;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://shopverse.in';
    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Categories', item: `${origin}/categories` },
      {
        '@type': 'ListItem',
        position: 3,
        name: parentCategory.name,
        item: `${origin}/categories/${parentCategory.slug}`,
      },
    ];
    if (subSlug && subCategory) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 4,
        name: subCategory.name,
        item: `${origin}/categories/${parentCategory.slug}/${subCategory.slug}`,
      });
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: activeCategory?.name || parentCategory.name,
        description: pageDescription,
        url: `${origin}${canonicalPath}`,
      },
    ];
  }, [parentCategory, subSlug, subCategory, activeCategory, pageDescription, canonicalPath]);

  const handleFilterChange = (next: ProductFilterState) => {
    setSelectedBrands(next.brands);
    setSelectedMaxPrice(next.maxPricePaise < maxCatalogPricePaise ? next.maxPricePaise : 0);
    setSelectedMinRating(next.minRating);
    setInStockOnly(next.inStockOnly);
  };

  const handleClearFilters = () => {
    setSelectedBrands([]);
    setSelectedMaxPrice(0);
    setSelectedMinRating(0);
    setInStockOnly(false);
    setProductSearch('');
  };

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    (selectedMaxPrice > 0 && selectedMaxPrice < maxCatalogPricePaise) ||
    selectedMinRating > 0 ||
    inStockOnly ||
    productSearch.trim().length > 0;

  if (isLoading && !parentCategory) {
    return (
      <main className="py-8 sm:py-12">
        <Container>
          <LoadingState label="Loading category..." />
        </Container>
      </main>
    );
  }

  if (!parentCategory) {
    return (
      <main className="py-8 sm:py-12">
        <Container>
          <EmptyState
            title="Category not found"
            description="The category you requested is not available or has moved."
            actionLabel="Browse All Categories"
            onAction={() => navigate('/categories')}
          />
        </Container>
      </main>
    );
  }

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Categories', to: '/categories' },
    subSlug && subCategory
      ? { label: parentCategory.name, to: `/categories/${parentCategory.slug}` }
      : { label: parentCategory.name },
    ...(subSlug && subCategory ? [{ label: subCategory.name }] : []),
  ];

  return (
    <main className="min-h-screen bg-[#151D1B] py-6 sm:py-10 pb-16 text-[#F1F3EC]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        canonicalPath={canonicalPath}
        jsonLd={jsonLd}
      />

      <Container className="space-y-8 sm:space-y-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <BackButton
              label={subSlug ? `Back to ${parentCategory.name}` : 'Back to Categories'}
              fallbackTo={subSlug ? `/categories/${parentCategory.slug}` : '/categories'}
            />
            <Breadcrumbs items={breadcrumbItems} />
          </div>

          {/* Premium Full-Width Dark Category Hero Section */}
          <section className="relative overflow-hidden rounded-2xl bg-[#1E2925] border border-[#35413B] min-h-[260px] sm:min-h-[300px] flex items-center">
            {/* Continuous Full-Width Background Image */}
            <div className="absolute inset-0">
              <ProductVisual
                imageSrc={
                  subSlug
                    ? getSubcategoryImage(subSlug, parentCategory.slug, activeCategory?.imageSrc)
                    : getParentCategoryImage(parentCategory.slug, parentCategory.imageSrc)
                }
                visualType={activeCategory?.visualType || parentCategory.visualType}
                alt={`${activeCategory?.name || parentCategory.name} category`}
                eager
              />
            </div>

            {/* Dark Gradient Overlay for Readability */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#151D1B] via-[#151D1B]/85 to-[#151D1B]/25" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151D1B]/70 via-transparent to-[#151D1B]/30" />

            {/* Foreground Text & CTAs */}
            <div className="relative z-10 max-w-2xl p-5 sm:p-8 lg:p-10 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {subSlug ? (
                  <Link
                    to={`/categories/${parentCategory.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151D1B]/90 border border-[#35413B] px-3 py-1 text-xs font-semibold text-[#D9E99A] hover:border-[#D9E99A]/60 backdrop-blur-sm transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{parentCategory.name}</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#151D1B]/90 border border-[#35413B] px-3 py-1 text-xs font-semibold text-[#D9E99A] backdrop-blur-sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>ShopVerse Department</span>
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#151D1B]/85 border border-[#35413B] px-3 py-1 text-xs text-[#F1F3EC]/90 backdrop-blur-sm">
                  <Layers className="h-3.5 w-3.5 text-[#D9E99A]" />
                  <span>
                    {subSlug
                      ? `${products.length} ${products.length === 1 ? 'Product' : 'Products'}`
                      : `${subcategories.length} Subcategories · ${facetPoolData?.total ?? products.length} Products`}
                  </span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F1F3EC] text-balance drop-shadow-sm">
                {activeCategory?.name || parentCategory.name}
              </h1>

              <p className="text-sm sm:text-base text-[#A6B0A9] max-w-xl leading-relaxed">
                {pageDescription}
              </p>

              {subSlug && brandOptions.length > 0 && (
                <p className="text-xs text-[#A6B0A9]">
                  <span className="font-semibold text-[#F1F3EC]">Brands: </span>
                  {brandOptions.slice(0, 5).map((b) => b.label).join(', ')}
                </p>
              )}

              {subSlug && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <PrimaryButton
                    size="sm"
                    onClick={() => {
                      document
                        .getElementById('category-products')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Shop {activeCategory?.name || 'Subcategory'}
                  </PrimaryButton>
                  <SecondaryButton
                    size="sm"
                    onClick={() => navigate(`/categories/${parentCategory.slug}`)}
                  >
                    View {parentCategory.name}
                  </SecondaryButton>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Design 3 Visual Subcategory Cards Section — Parent Category Pages Only */}
        {!subSlug && subcategories.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#F1F3EC]">
                  {subSlug ? `${parentCategory.name} Subcategories` : 'Browse Subcategories'}
                </h2>
                {!subSlug && (
                  <p className="text-xs sm:text-sm text-[#A6B0A9]">
                    Select a subcategory to browse specialized products
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                {subcategories.length > 8 && !subSlug && (
                  <div className="relative w-full sm:w-60">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A6B0A9]" />
                    <input
                      type="search"
                      value={subSearch}
                      onChange={(e) => setSubSearch(e.target.value)}
                      placeholder="Filter subcategories..."
                      aria-label="Filter subcategories"
                      className="w-full rounded-xl bg-[#1E2925] border border-[#35413B] pl-8 pr-3 py-1.5 text-xs text-[#F1F3EC] placeholder:text-[#A6B0A9] focus:outline-none focus:border-[#D9E99A]"
                    />
                  </div>
                )}
                {subSlug && (
                  <Link
                    to={`/categories/${parentCategory.slug}`}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#D9E99A] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>View All Subcategories</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            <div
              className={cn(
                subSlug
                  ? 'flex gap-3.5 overflow-x-auto no-scrollbar pb-2'
                  : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4',
              )}
            >
              {filteredSubcategories.map((sub) => {
                const isSelected = sub.slug === subSlug;
                return (
                  <Link
                    key={sub.id}
                    to={`/categories/${parentCategory.slug}/${sub.slug}`}
                    className={cn(
                      'group flex flex-col justify-between rounded-2xl border overflow-hidden transition-all duration-200',
                      'hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9E99A]',
                      subSlug && 'w-[190px] sm:w-[215px] shrink-0',
                      isSelected
                        ? 'bg-[#1E2925] border-[#D9E99A] ring-1 ring-[#D9E99A]/40 shadow-lg shadow-black/30'
                        : 'bg-[#1E2925] border-[#35413B] hover:border-[#D9E99A]/60 hover:shadow-md hover:shadow-black/20',
                    )}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#151D1B]">
                      <ProductVisual
                        imageSrc={getSubcategoryImage(sub.slug, parentCategory.slug, sub.imageSrc)}
                        visualType={sub.visualType || parentCategory.visualType}
                        alt={`${sub.name} subcategory`}
                        imageClassName="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151D1B]/60 via-transparent to-transparent" />
                      {sub.productCount > 0 && (
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#151D1B]/85 border border-[#35413B] px-2 py-0.5 text-[11px] font-semibold text-[#D9E99A] backdrop-blur-sm">
                          {sub.productCount}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-2 p-3 sm:p-3.5">
                      <div className="min-w-0 flex-1">
                        <h3
                          className={cn(
                            'text-sm font-semibold leading-snug break-words transition-colors',
                            isSelected
                              ? 'text-[#D9E99A]'
                              : 'text-[#F1F3EC] group-hover:text-[#D9E99A]',
                          )}
                        >
                          {sub.name}
                        </h3>
                        <p className="mt-1 text-[11px] text-[#A6B0A9]">
                          {sub.productCount > 0
                            ? `${sub.productCount} ${sub.productCount === 1 ? 'product' : 'products'}`
                            : 'Explore items'}
                        </p>
                      </div>
                      <ChevronRight
                        className={cn(
                          'mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5',
                          isSelected ? 'text-[#D9E99A]' : 'text-[#A6B0A9]',
                        )}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Product Listing with Filters, Search, Sort & View Mode — Subcategory Pages Only */}
        {Boolean(subSlug) && (
          <section id="category-products" className="space-y-5 pt-2 scroll-mt-24">
            {productsFetching && products.length === 0 ? (
              <LoadingState label="Loading products..." />
            ) : (facetPoolData?.total ?? products.length) === 0 && !hasActiveFilters ? (
              <div className="space-y-8">
                <EmptyState
                  title="No products in this subcategory yet"
                  description={`Products assigned to ${activeCategory?.name || 'this subcategory'} will appear here automatically.`}
                  actionLabel={`Browse ${parentCategory.name}`}
                  onAction={() => navigate(`/categories/${parentCategory.slug}`)}
                />

                {(parentProductsData?.products?.length ?? 0) > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 border-b border-[#35413B] pb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-[#F1F3EC]">
                        More in {parentCategory.name}
                      </h3>
                      <span className="text-xs text-[#A6B0A9]">
                        {parentProductsData!.products.length} products available
                      </span>
                    </div>
                    <ProductGrid products={parentProductsData!.products} columns={4} />
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#35413B] pb-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg sm:text-xl font-bold text-[#F1F3EC]">
                      {`${activeCategory?.name || 'Subcategory'} Products`}
                    </h2>
                    <span className="rounded-full bg-[#1E2925] border border-[#35413B] px-2.5 py-0.5 text-xs font-medium text-[#A6B0A9]">
                      {products.length} {products.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* In-category Search */}
                    <div className="relative flex-1 sm:flex-initial sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-sv-muted" />
                      <input
                        type="search"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search in category..."
                        aria-label="Search products in category"
                        className="w-full rounded-xl bg-sv-surface border border-sv-border-subtle pl-8 pr-3 py-2 text-xs text-sv-offwhite placeholder:text-sv-muted focus:outline-none focus:border-sv-accent"
                      />
                    </div>

                    <SecondaryButton
                      size="sm"
                      leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                      onClick={() => setMobileFiltersOpen((prev) => !prev)}
                      className="lg:hidden"
                    >
                      Filters
                    </SecondaryButton>

                    <SortDropdown value={sort} onChange={setSort} />

                    <div className="hidden sm:flex items-center rounded-xl bg-sv-surface border border-sv-border-subtle p-1">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        aria-label="Grid view"
                        className={cn(
                          'rounded-lg p-1.5 transition-colors cursor-pointer',
                          viewMode === 'grid'
                            ? 'bg-sv-card text-sv-accent'
                            : 'text-sv-muted hover:text-sv-offwhite',
                        )}
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        aria-label="List view"
                        className={cn(
                          'rounded-lg p-1.5 transition-colors cursor-pointer',
                          viewMode === 'list'
                            ? 'bg-sv-card text-sv-accent'
                            : 'text-sv-muted hover:text-sv-offwhite',
                        )}
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Desktop Filter Sidebar */}
                  <div className="hidden lg:block lg:col-span-3 sticky top-24">
                    <FilterSidebar
                      filters={filters}
                      onChange={handleFilterChange}
                      onClearAll={handleClearFilters}
                      subcategoryOptions={[]}
                      brandOptions={brandOptions}
                      inStockCount={inStockCount}
                      minCatalogPricePaise={minCatalogPricePaise}
                      maxCatalogPricePaise={maxCatalogPricePaise}
                      priceStepPaise={priceStepPaise}
                    />
                  </div>

                  {/* Mobile Filter Drawer */}
                  {mobileFiltersOpen && (
                    <div className="lg:hidden">
                      <FilterSidebar
                        filters={filters}
                        onChange={handleFilterChange}
                        onClearAll={handleClearFilters}
                        isDrawer
                        onCloseDrawer={() => setMobileFiltersOpen(false)}
                        subcategoryOptions={[]}
                        brandOptions={brandOptions}
                        inStockCount={inStockCount}
                        minCatalogPricePaise={minCatalogPricePaise}
                        maxCatalogPricePaise={maxCatalogPricePaise}
                        priceStepPaise={priceStepPaise}
                      />
                    </div>
                  )}

                  {/* Product Results */}
                  <div className="lg:col-span-9">
                    {products.length === 0 ? (
                      <EmptyState
                        title="No products match your filters"
                        description="Try clearing your search or filter selections to see more products."
                        actionLabel="Clear Filters"
                        onAction={handleClearFilters}
                      />
                    ) : (
                      <ProductGrid
                        products={products}
                        viewMode={viewMode}
                        columns={3}
                      />
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
        )}
      </Container>
    </main>
  );
}
