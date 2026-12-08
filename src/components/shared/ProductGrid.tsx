import React from 'react';
import { Product } from '../../data/catalog';
import { cn } from '../../lib/cn';
import { ProductCard } from './ProductCard';

export interface ProductGridProps {
  products: Product[];
  columns?: 2 | 3 | 4;
  viewMode?: 'grid' | 'list';
  className?: string;
}

export function ProductGrid({
  products,
  columns = 4,
  viewMode = 'grid',
  className,
}: ProductGridProps) {
  if (viewMode === 'list') {
    return (
      <div className={cn('flex flex-col gap-4', className)}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} layout="list" />
        ))}
      </div>
    );
  }

  const colClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  }[columns];

  return (
    <div className={cn('grid gap-3 sm:gap-4 lg:gap-5', colClasses, className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} layout="grid" />
      ))}
    </div>
  );
}
