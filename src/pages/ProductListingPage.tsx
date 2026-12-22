import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { Container } from '../components/layout/Container';
import {
  FilterOption,
  FilterSidebar,
  ProductFilterState,
} from '../components/shared/FilterSidebar';
import { ProductGrid } from '../components/shared/ProductGrid';
import { SortDropdown, SortOptionValue } from '../components/shared/SortDropdown';
import { SecondaryButton } from '../components/ui/Buttons';
import { BackButton } from '../components/ui/BackButton';
import { Breadcrumbs } from '../components/ui/Controls';
import { EmptyState, LoadingState } from '../components/ui/SurfaceAndStates';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';
import { cn } from '../lib/cn';

const DEFAULT_MIN_PRICE_PAISE = 50000;
const DEFAULT_MAX_PRICE_PAISE = 5000000;

export function ProductListingPage() {
  const { categorySlug: paramCategorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const categorySlug = paramCategorySlug || searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';
  const sortParam = (searchParams.get('sort') as SortOptionValue) || 'popular';
  const subcategoriesParam = searchParams.get('subcategories') || '';
  const brandsParam = searchParams.get('brands') || '';
  const maxPriceParamRaw = searchParams.get('maxPrice');
  const maxPriceParam = maxPriceParamRaw ? Number(maxPriceParamRaw) : 0;
  const minRatingParam = Number(searchParams.get('minRating') || 0);
  const inStockParam = searchParams.get('inStock') === 'true';
  const pageParam = Math.max(1, Number(searchParams.get('page') || 1));

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data: categories = [] } = useCategoriesQuery();
  const { data: facetPoolData } = useProductsQuery({
    category: categorySlug || undefined,
    limit: 500,
  });

  const {
    subcategoryOptions,
    brandOptions,
    inStockCount,
    minCatalogPricePaise,
    maxCatalogPricePaise,
    priceStepPaise,
  } = useMemo(() => {
    const basePool = facetPoolData?.products || [];
    const subMap = new Map<string, number>();
    const brandMap = new Map<string, number>();
    let stockTotal = 0;
    let rawMin = Infinity;
    let rawMax = 0;

    for (const prod of basePool) {
      subMap.set(prod.subcategory, (subMap.get(prod.subcategory) || 0) + 1);
      brandMap.set(prod.brand, (brandMap.get(prod.brand) || 0) + 1);
      if (prod.inStock) stockTotal += 1;
      if (prod.pricePaise < rawMin) rawMin = prod.pricePaise;
      if (prod.pricePaise > rawMax) rawMax = prod.pricePaise;
    }

    const currentCategory = categorySlug
      ? categories.find((c) => c.slug === categorySlug)
      : undefined;
    if (currentCategory) {
      for (const cat of categories) {
        if (cat.parentId === currentCategory.id && !subMap.has(cat.name)) {
          subMap.set(cat.name, cat.productCount ?? 0);
        }
      }
    }

    const subOpts: FilterOption[] = Array.from(subMap.entries()).map(([label, count]) => ({
      label,
      value: label,
      count,
    }));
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
      subcategoryOptions: subOpts,
      brandOptions: brOpts,
      inStockCount: stockTotal,
      minCatalogPricePaise: minPrice,
      maxCatalogPricePaise: maxPrice,
      priceStepPaise: step,
    };
  }, [facetPoolData, categories, categorySlug]);

  const filters: ProductFilterState = useMemo(
    () => ({
      categories: categorySlug ? [categorySlug] : [],
      subcategories: subcategoriesParam ? subcategoriesParam.split(',').filter(Boolean) : [],
      brands: brandsParam ? brandsParam.split(',').filter(Boolean) : [],
      maxPricePaise:
        maxPriceParam > 0
          ? Math.min(Math.max(maxPriceParam, minCatalogPricePaise), maxCatalogPricePaise)
          : maxCatalogPricePaise,
      minRating: minRatingParam,
      inStockOnly: inStockParam,
    }),
    [
      categorySlug,
      subcategoriesParam,
      brandsParam,
      maxPriceParam,
      minCatalogPricePaise,
      maxCatalogPricePaise,
      minRatingParam,
      inStockParam,
    ]
  );

  const { data: listingData, isFetching } = useProductsQuery({
    category: categorySlug || undefined,
    q: searchQuery || undefined,
    sort: sortParam,
    subcategories: filters.subcategories,
    brands: filters.brands,
    maxPrice:
      filters.maxPricePaise < maxCatalogPricePaise ? filters.maxPricePaise : undefined,
    minRating: filters.minRating > 0 ? filters.minRating : undefined,
    inStock: filters.inStockOnly || undefined,
    page: pageParam,
    limit: 9,
  });

  const activeCategory = categories.find((c) => c.slug === categorySlug);
  const pageTitle = activeCategory
    ? activeCategory.name
    : searchQuery
      ? `Search: "${searchQuery}"`
      : 'All Products';

  const updateFiltersInUrl = (next: ProductFilterState) => {
    const params = new URLSearchParams(searchParams);
    if (next.subcategories.length > 0) {
      params.set('subcategories', next.subcategories.join(','));
    } else {
      params.delete('subcategories');
    }
    if (next.brands.length > 0) {
      params.set('brands', next.brands.join(','));
    } else {
      params.delete('brands');
    }
    if (next.maxPricePaise < maxCatalogPricePaise) {
      params.set('maxPrice', String(next.maxPricePaise));
    } else {
      params.delete('maxPrice');
    }
    if (next.minRating > 0) {
      params.set('minRating', String(next.minRating));
    } else {
      params.delete('minRating');
    }
    if (next.inStockOnly) {
      params.set('inStock', 'true');
    } else {
      params.delete('inStock');
    }
    params.delete('page');
    setSearchParams(params, { replace: true });
  };

  const handleSortChange = (nextSort: SortOptionValue) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', nextSort);
    params.delete('page');
    setSearchParams(params, { replace: true });
  };

  const handleClearAll = () => {
    const params = new URLSearchParams();
    if (!paramCategorySlug && categorySlug) params.set('category', categorySlug);
    setSearchParams(params, { replace: true });
  };

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const products = listingData?.products || [];
  const totalCount = listingData?.total ?? products.length;
  const totalPages = listingData?.totalPages ?? 1;

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <BackButton label="Back" fallbackTo="/" />
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                ...(activeCategory
                  ? [{ label: 'Categories', to: '/categories' }, { label: activeCategory.name }]
                  : [{ label: 'Shop' }]),
              ]}
            />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pt-1">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
                {pageTitle}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-sv-muted tabular-nums">
                {totalCount} {totalCount === 1 ? 'Product' : 'Products'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex lg:hidden h-9 items-center gap-1.5 sm:gap-2 rounded-xl bg-sv-surface border border-sv-border-strong px-3 sm:px-3.5 text-xs font-semibold text-sv-offwhite cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-sv-accent" />
                <span>Filters</span>
              </button>

              <SortDropdown value={sortParam} onChange={handleSortChange} />

              <div
                className="inline-flex items-center rounded-xl bg-sv-surface border border-sv-border-strong p-0.5"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer',
                    viewMode === 'grid'
                      ? 'bg-sv-card text-sv-accent'
                      : 'text-sv-muted hover:text-sv-offwhite'
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer',
                    viewMode === 'list'
                      ? 'bg-sv-card text-sv-accent'
                      : 'text-sv-muted hover:text-sv-offwhite'
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-5 xl:gap-6">
          <div className="hidden lg:block w-60 xl:w-68 shrink-0">
            <FilterSidebar
              filters={filters}
              subcategoryOptions={subcategoryOptions}
              brandOptions={brandOptions}
              inStockCount={inStockCount}
              minCatalogPricePaise={minCatalogPricePaise}
              maxCatalogPricePaise={maxCatalogPricePaise}
              priceStepPaise={priceStepPaise}
              onChange={updateFiltersInUrl}
              onClearAll={handleClearAll}
            />
          </div>

          <div className="flex-1 w-full min-w-0 space-y-6">
            {isFetching && products.length === 0 ? (
              <LoadingState label="Filtering products..." />
            ) : products.length === 0 ? (
              <EmptyState
                title="No matching products"
                description="Try clearing a few filters or adjusting your price range to explore more items."
                actionLabel="Clear All Filters"
                onAction={handleClearAll}
              />
            ) : (
              <>
                <ProductGrid
                  products={products}
                  columns={3}
                  viewMode={viewMode}
                />

                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="flex items-center justify-center gap-2.5 pt-4"
                  >
                    <SecondaryButton
                      size="sm"
                      disabled={pageParam <= 1}
                      onClick={() => handlePageChange(pageParam - 1)}
                      leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                      className="h-9 px-4 !bg-white !text-black !border-white shadow-sm hover:!bg-neutral-100 disabled:!bg-sv-surface disabled:!text-sv-muted disabled:!border-sv-border-subtle disabled:opacity-50"
                    >
                      Previous
                    </SecondaryButton>

                    <span className="inline-flex h-9 items-center rounded-full border border-sv-border-strong bg-sv-surface px-4 text-xs font-medium text-sv-muted tabular-nums">
                      Page{' '}
                      <span className="mx-1 font-semibold text-sv-offwhite">{pageParam}</span> of{' '}
                      <span className="ml-1 font-semibold text-sv-offwhite">{totalPages}</span>
                    </span>

                    <SecondaryButton
                      size="sm"
                      disabled={pageParam >= totalPages}
                      onClick={() => handlePageChange(pageParam + 1)}
                      rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                      className="h-9 px-4 !bg-white !text-black !border-white shadow-sm hover:!bg-neutral-100 disabled:!bg-sv-surface disabled:!text-sv-muted disabled:!border-sv-border-subtle disabled:opacity-50"
                    >
                      Next
                    </SecondaryButton>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </Container>

      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-full bg-sv-surface border-r border-sv-border-strong shadow-2xl">
            <FilterSidebar
              filters={filters}
              subcategoryOptions={subcategoryOptions}
              brandOptions={brandOptions}
              inStockCount={inStockCount}
              minCatalogPricePaise={minCatalogPricePaise}
              maxCatalogPricePaise={maxCatalogPricePaise}
              priceStepPaise={priceStepPaise}
              onChange={updateFiltersInUrl}
              onClearAll={handleClearAll}
              isDrawer
              onCloseDrawer={() => setMobileFiltersOpen(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
}
