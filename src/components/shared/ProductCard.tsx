import React from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Product } from '../../data/catalog';
import { cn } from '../../lib/cn';
import { useShopStore } from '../../store/useStore';
import { PriceDisplay, ProductRating, WishlistButton } from '../ui/BadgesAndPricing';
import { PrimaryButton } from '../ui/Buttons';
import { ProductVisual } from './ProductVisual';

export interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
  className?: string;
}

export function ProductCard({ product, layout = 'grid', className }: ProductCardProps) {
  const navigate = useNavigate();
  const addToCart = useShopStore((s) => s.addToCart);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wishlistIds = useShopStore((s) => s.wishlistIds);

  const isWishlisted = wishlistIds.includes(product.id);
  const defaultVariant = product.variants[0]?.name || 'Standard';
  const productHref = `/product/${product.slug || product.id}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product.id, defaultVariant, 1);
    toast.success(`Added ${product.title} to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    toast(isWishlisted ? `Removed ${product.title} from wishlist` : `Saved ${product.title} to wishlist`);
  };

  if (layout === 'list') {
    return (
      <article
        onClick={() => navigate(productHref)}
        className={cn(
          'group flex flex-col sm:flex-row gap-4 rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 cursor-pointer',
          'hover:border-sv-border-strong transition-colors duration-150',
          className
        )}
      >
        <Link
          to={productHref}
          onClick={(e) => e.stopPropagation()}
          className="relative aspect-square w-full sm:w-44 shrink-0 overflow-hidden rounded-xl"
        >
          <ProductVisual
            imageSrc={product.imageSrc}
            visualType={product.visualType}
            alt={product.title}
            fit="contain"
            imageClassName="group-hover:scale-[1.03]"
          />
          <div className="absolute right-2.5 top-2.5 z-10">
            <WishlistButton
              active={isWishlisted}
              onToggle={handleWishlist}
              productName={product.title}
            />
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div className="space-y-1.5">
            {product.brand && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-sv-accent/90">
                {product.brand}
              </p>
            )}
            <div className="flex items-start justify-between gap-2">
              <Link
                to={productHref}
                onClick={(e) => e.stopPropagation()}
                className="text-base font-bold text-sv-offwhite hover:text-sv-accent transition-colors"
              >
                {product.title}
              </Link>
              {!product.inStock && (
                <span className="text-xs font-medium text-sv-muted shrink-0">Out of Stock</span>
              )}
            </div>
            <p className="text-xs text-sv-muted">{product.subtitle}</p>
            <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sv-border-subtle">
            <PriceDisplay pricePaise={product.pricePaise} mrpPaise={product.mrpPaise} size="md" />
            <PrimaryButton
              size="sm"
              shape="rounded"
              disabled={!product.inStock}
              onClick={handleAddToCart}
            >
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </PrimaryButton>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => navigate(productHref)}
      className={cn(
        'group flex flex-col rounded-2xl bg-sv-surface border border-sv-border-subtle p-2.5 sm:p-3.5 cursor-pointer',
        'hover:border-sv-border-strong transition-colors duration-150',
        className
      )}
    >
      <Link
        to={productHref}
        onClick={(e) => e.stopPropagation()}
        className="relative aspect-square w-full overflow-hidden rounded-xl mb-2.5 sm:mb-3"
      >
        <ProductVisual
          imageSrc={product.imageSrc}
          visualType={product.visualType}
          alt={product.title}
          fit="contain"
          imageClassName="group-hover:scale-[1.03]"
        />
        <div className="absolute right-2 top-2 sm:right-2.5 sm:top-2.5 z-10">
          <WishlistButton
            active={isWishlisted}
            onToggle={handleWishlist}
            productName={product.title}
            className="h-7 w-7 sm:h-8 sm:w-8"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-2.5 sm:gap-3">
        <div className="space-y-1 min-w-0">
          {product.brand && (
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-sv-accent/90 truncate">
              {product.brand}
            </p>
          )}
          <Link
            to={productHref}
            onClick={(e) => e.stopPropagation()}
            className="block text-[13px] sm:text-[15px] font-semibold text-sv-offwhite hover:text-sv-accent transition-colors line-clamp-2 min-h-[2.4rem] leading-snug"
            title={product.title}
          >
            {product.title}
          </Link>
          <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
          <PriceDisplay
            pricePaise={product.pricePaise}
            mrpPaise={product.mrpPaise}
            size="sm"
            className="pt-0.5"
          />
        </div>

        <PrimaryButton
          size="sm"
          shape="rounded"
          fullWidth
          disabled={!product.inStock}
          onClick={handleAddToCart}
        >
          {product.inStock ? 'Add to Cart' : 'Out of Stock'}
        </PrimaryButton>
      </div>
    </article>
  );
}
