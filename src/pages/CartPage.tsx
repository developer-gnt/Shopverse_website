import React, { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { CartItemRow } from '../components/shared/CartItemRow';
import { OrderSummary, SummaryLineItem } from '../components/shared/OrderSummary';
import { PromoCodeForm } from '../components/shared/PromoCodeForm';
import { EmptyState, LoadingState } from '../components/ui/SurfaceAndStates';
import { useProductsQuery } from '../hooks/useCatalog';
import { getCartTotalCount, useShopStore } from '../store/useStore';

export function CartPage() {
  const navigate = useNavigate();
  const cartItems = useShopStore((s) => s.cartItems);
  const appliedPromo = useShopStore((s) => s.appliedPromo);
  const setAppliedPromo = useShopStore((s) => s.setAppliedPromo);
  const updateCartQty = useShopStore((s) => s.updateCartQty);
  const removeFromCart = useShopStore((s) => s.removeFromCart);

  const { data, isLoading } = useProductsQuery(
    { limit: 500 },
    { enabled: cartItems.length > 0 },
  );
  const catalogProducts = data?.products || [];

  const resolvedItems = useMemo<SummaryLineItem[]>(() => {
    return cartItems
      .map((item) => {
        const product = catalogProducts.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          product,
          variantName: item.variantName,
          quantity: item.quantity,
        };
      })
      .filter((entry): entry is SummaryLineItem => entry !== null);
  }, [cartItems, catalogProducts]);

  const subtotalPaise = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.pricePaise * entry.quantity,
    0
  );
  const totalCount = getCartTotalCount(cartItems);

  useEffect(() => {
    if (appliedPromo && !isLoading && subtotalPaise < appliedPromo.minOrderPaise) {
      setAppliedPromo(null);
    }
  }, [appliedPromo, isLoading, subtotalPaise, setAppliedPromo]);

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite tabular-nums">
            Your Cart ({totalCount} {totalCount === 1 ? 'Item' : 'Items'})
          </h1>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-sv-muted hover:text-sv-accent transition-colors whitespace-nowrap"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {cartItems.length > 0 && isLoading ? (
          <LoadingState label="Loading your cart..." />
        ) : resolvedItems.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Explore our curated collections across electronics, fashion, home, beauty, and more to add items to your cart."
            actionLabel="Browse Products"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-start">
            <div className="lg:col-span-7 xl:col-span-8 space-y-4 min-w-0">
              {resolvedItems.map((entry) => (
                <CartItemRow
                  key={`${entry.product.id}-${entry.variantName}`}
                  product={entry.product}
                  variantName={entry.variantName}
                  quantity={entry.quantity}
                  onQuantityChange={(nextQty) =>
                    updateCartQty(entry.product.id, entry.variantName, nextQty)
                  }
                  onRemove={() => {
                    removeFromCart(entry.product.id, entry.variantName);
                    toast(`Removed ${entry.product.title} from cart`);
                  }}
                />
              ))}

              <PromoCodeForm subtotalPaise={subtotalPaise} />
            </div>

            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 min-w-0">
              <OrderSummary
                items={resolvedItems}
                appliedPromo={appliedPromo}
                ctaLabel="Proceed to Checkout"
                onCtaClick={() => navigate('/checkout')}
              />
            </div>
          </div>
        )}
      </Container>
    </main>
  );
}
