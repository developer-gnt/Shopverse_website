import React, { useMemo, useState } from 'react';
import { Container } from '../components/layout/Container';
import { ProductGrid } from '../components/shared/ProductGrid';
import { SortDropdown, SortOptionValue } from '../components/shared/SortDropdown';
import { Breadcrumbs, Tabs } from '../components/ui/Controls';
import { EmptyState } from '../components/ui/SurfaceAndStates';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';

export function TrendingPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOptionValue>('popular');

  const { data: categories = [] } = useCategoriesQuery();
  const trendingTabs = useMemo(
    () => [
      { id: 'all', label: 'All Products' },
      ...categories
        .filter((c) => !c.parentId)
        .map((c) => ({ id: c.slug, label: c.name })),
    ],
    [categories]
  );

  const { data } = useProductsQuery({
    trending: true,
    category: activeCategory === 'all' ? undefined : activeCategory,
    sort: sortBy,
    limit: 24,
  });

  const filteredProducts = useMemo(() => {
    return data?.products || [];
  }, [data]);

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-6">
        <div className="space-y-2">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Trending' },
            ]}
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
            Trending Now
          </h1>
          <p className="text-sm text-sv-muted max-w-xl">
            Discover what&apos;s popular and in demand right now.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <Tabs
              variant="pill"
              activeId={activeCategory}
              onChange={setActiveCategory}
              items={trendingTabs}
            />
          </div>
          <SortDropdown value={sortBy} onChange={setSortBy} className="self-start sm:self-auto shrink-0" />
        </div>

        {filteredProducts.length === 0 ? (
          <EmptyState
            title="No trending items in this category yet"
            description="Check back soon or switch back to All Products."
            actionLabel="View All Trending"
            onAction={() => setActiveCategory('all')}
          />
        ) : (
          <ProductGrid products={filteredProducts} columns={4} />
        )}
      </Container>
    </main>
  );
}
