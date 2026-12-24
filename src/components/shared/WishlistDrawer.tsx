import React from 'react';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useProductsQuery } from '../../hooks/useCatalog';
import { useShopStore } from '../../store/useStore';
import { PriceDisplay } from '../ui/BadgesAndPricing';
import { PrimaryButton } from '../ui/Buttons';
import { EmptyState } from '../ui/SurfaceAndStates';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function WishlistDrawer({ open, onClose }: WishlistDrawerProps) {
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addToCart = useShopStore((s) => s.addToCart);
  const { data: catalogData } = useProductsQuery(
    { limit: 500 },
    { enabled: open && wishlistIds.length > 0 },
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const allProducts = catalogData?.products ?? [];
  const savedProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist items"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-sv-bg border-l border-sv-border-strong shadow-2xl">
        <div className="flex items-center justify-between border-b border-sv-border-subtle px-5 py-4">
          <h2 className="text-base font-bold text-sv-offwhite">
            Wishlist ({savedProducts.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sv-surface text-sv-muted hover:text-sv-offwhite cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {savedProducts.length === 0 ? (
            <EmptyState
              title="Your wishlist is empty"
              description="Tap the heart icon on any product to save it for later."
              actionLabel="Explore Products"
              onAction={onClose}
            />
          ) : (
            savedProducts.map((product) => {
              const defaultVariant = product.variants[0]?.name || 'Standard';
              return (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-2xl bg-sv-surface border border-sv-border-subtle p-3"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={onClose}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-sv-border-subtle"
                  >
                    <ProductVisual
                      imageSrc={product.imageSrc}
                      visualType={product.visualType}
                      alt={product.title}
                      fit="contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={onClose}
                      className="block text-sm font-semibold text-sv-offwhite hover:text-sv-accent truncate"
                    >
                      {product.title}
                    </Link>
                    <PriceDisplay
                      pricePaise={product.pricePaise}
                      mrpPaise={product.mrpPaise}
                      size="sm"
                    />
                    <div className="pt-1 flex items-center gap-2">
                      <PrimaryButton
                        size="sm"
                        shape="rounded"
                        disabled={!product.inStock}
                        onClick={() => {
                          addToCart(product.id, defaultVariant, 1);
                          toast.success(`Added ${product.title} to cart`);
                        }}
                      >
                        {product.inStock ? 'Move to Cart' : 'Out of Stock'}
                      </PrimaryButton>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.title} from wishlist`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sv-muted hover:text-red-300 hover:bg-sv-card cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
