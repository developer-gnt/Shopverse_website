import React, { useMemo, useState } from 'react';
import { Layers, Search, Sparkles } from 'lucide-react';
import { getParentCategoryImage } from '../data/categoryImages';
import { Container } from '../components/layout/Container';
import { CategoryCard } from '../components/shared/CategoryCard';
import { SeoHead } from '../components/shared/SeoHead';
import { BackButton } from '../components/ui/BackButton';
import { Breadcrumbs } from '../components/ui/Controls';
import { EmptyState, LoadingState } from '../components/ui/SurfaceAndStates';
import { useCategoriesQuery } from '../hooks/useCatalog';

export function CategoriesPage() {
  const {
    data: parentCategories = [],
    isLoading,
    isError,
    refetch,
  } = useCategoriesQuery(true);
  const [searchTerm, setSearchTerm] = useState('');

  const visibleParents = useMemo(() => {
    const parents = parentCategories.filter((cat) => !cat.parentId);
    const term = searchTerm.trim().toLowerCase();
    if (!term) return parents;
    return parents.filter(
      (cat) =>
        cat.name.toLowerCase().includes(term) ||
        cat.descriptor.toLowerCase().includes(term) ||
        cat.subcategories?.some((sub) => sub.name.toLowerCase().includes(term)),
    );
  }, [parentCategories, searchTerm]);

  const totalSubcategories = useMemo(
    () =>
      parentCategories
        .filter((c) => !c.parentId)
        .reduce((sum, c) => sum + (c.subcategories?.length ?? 0), 0),
    [parentCategories],
  );

  return (
    <main className="py-6 sm:py-10 pb-16">
      <SeoHead
        title="Shop by Category | ShopVerse"
        description="Explore all 13 ShopVerse product categories including Electronics & Gadgets, Computers & Office Equipment, Home & Kitchen, Beauty, Sports, and more."
        canonicalPath="/categories"
      />
      <Container className="space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <BackButton label="Back to Home" fallbackTo="/" />
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Categories' },
            ]}
          />
        </div>

        {/* Premium Dark Category Directory Hero */}
        <section className="relative overflow-hidden rounded-2xl bg-sv-surface border border-sv-border-subtle p-5 sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-sv-accent/10 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sv-card border border-sv-border-strong px-3 py-1 text-xs font-semibold text-sv-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Curated Marketplace</span>
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-sv-offwhite">
                Shop by Category
              </h1>
              <p className="text-sm sm:text-base text-sv-muted">
                Explore {parentCategories.filter((c) => !c.parentId).length || 13} departments
                {totalSubcategories > 0 ? ` and ${totalSubcategories} specialized subcategories` : ''} across ShopVerse.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <label htmlFor="category-directory-search" className="sr-only">
                Search categories or subcategories
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sv-muted" />
                <input
                  id="category-directory-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter categories or subcategories..."
                  className="w-full rounded-xl bg-sv-bg border border-sv-border-subtle pl-10 pr-4 py-2.5 text-sm text-sv-offwhite placeholder:text-sv-muted focus:outline-none focus:border-sv-accent transition-colors"
                />
              </div>
            </div>
          </div>
        </section>

        {isLoading && parentCategories.length === 0 ? (
          <LoadingState label="Loading categories..." />
        ) : isError && parentCategories.length === 0 ? (
          <EmptyState
            title="Unable to load categories"
            description="Could not reach the ShopVerse catalog service. Please try again."
            actionLabel="Retry"
            onAction={() => {
              void refetch();
            }}
          />
        ) : visibleParents.length === 0 ? (
          <EmptyState
            title="No matching categories"
            description={`No categories matched "${searchTerm}".`}
            actionLabel="Clear Search"
            onAction={() => setSearchTerm('')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {visibleParents.map((category) => (
              <CategoryCard
                key={category.id}
                variant="detailed"
                name={category.name}
                descriptor={
                  category.subcategories?.length
                    ? `${category.subcategories.length} subcategories · ${category.descriptor}`
                    : category.descriptor
                }
                to={`/categories/${category.slug}`}
                imageSrc={getParentCategoryImage(category.slug, category.imageSrc)}
                visualType={category.visualType}
              />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-sv-muted pt-2">
          <Layers className="h-3.5 w-3.5 text-sv-accent" />
          <span>Select any department to browse its subcategories and products</span>
        </div>
      </Container>
    </main>
  );
}
