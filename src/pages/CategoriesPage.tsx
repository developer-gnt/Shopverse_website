import React from 'react';
import { Container } from '../components/layout/Container';
import { CategoryCard } from '../components/shared/CategoryCard';
import { Breadcrumbs } from '../components/ui/Controls';
import { LoadingState } from '../components/ui/SurfaceAndStates';
import { useCategoriesQuery } from '../hooks/useCatalog';

export function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategoriesQuery();

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-6 sm:space-y-8">
        <div className="space-y-2">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Categories' },
            ]}
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
            Shop by Category
          </h1>
          <p className="text-sm text-sv-muted max-w-xl">
            Explore a wide range of products across multiple categories.
          </p>
        </div>

        {isLoading && categories.length === 0 ? (
          <LoadingState label="Loading categories..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                variant="detailed"
                name={category.name}
                descriptor={category.descriptor}
                to={`/shop?category=${category.slug}`}
                imageSrc={category.imageSrc}
                visualType={category.visualType}
              />
            ))}

            <CategoryCard
              variant="detailed"
              name="More Categories"
              descriptor="Explore All Products"
              to="/shop"
              visualType="more-grid"
            />
          </div>
        )}
      </Container>
    </main>
  );
}
