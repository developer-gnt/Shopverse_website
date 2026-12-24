import React from 'react';
import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import { Product } from '../../data/catalog';
import { PriceDisplay } from '../ui/BadgesAndPricing';
import { QuantitySelector } from '../ui/Controls';
import { ProductVisual } from './ProductVisual';

export interface CartItemRowProps {
  product: Product;
  variantName: string;
  quantity: number;
  onQuantityChange: (nextQty: number) => void;
  onRemove: () => void;
}

export function CartItemRow({
  product,
  variantName,
  quantity,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-sv-surface border border-sv-border-subtle p-4">
      <div className="flex items-center gap-4 min-w-0">
        <Link
          to={`/product/${product.slug}`}
          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sv-border-subtle"
        >
          <ProductVisual
            imageSrc={product.imageSrc}
            visualType={product.visualType}
            alt={product.title}
            fit="contain"
          />
        </Link>

        <div className="min-w-0 space-y-1">
          <Link
            to={`/product/${product.slug}`}
            className="block text-sm sm:text-base font-bold text-sv-offwhite hover:text-sv-accent transition-colors truncate"
          >
            {product.title}
          </Link>
          <p className="text-xs text-sv-muted">Color: {variantName}</p>
          <PriceDisplay
            pricePaise={product.pricePaise}
            mrpPaise={product.mrpPaise}
            size="sm"
            className="pt-0.5"
          />
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-sv-border-subtle">
        <QuantitySelector
          size="sm"
          value={quantity}
          onChange={onQuantityChange}
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product.title} from cart`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sv-muted hover:text-red-300 hover:bg-sv-card transition-colors cursor-pointer"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
