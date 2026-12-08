import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Product } from '../../data/catalog';
import { formatPaiseToINR } from '../../lib/money';
import { calculateAuthoritativeOrderTotals, PromoRecord } from '../../shared/contracts';
import { PrimaryButton } from '../ui/Buttons';
import { ProductVisual } from './ProductVisual';

export interface SummaryLineItem {
  product: Product;
  variantName: string;
  quantity: number;
}

export interface OrderSummaryProps {
  items: SummaryLineItem[];
  showLineItems?: boolean;
  appliedPromo?: PromoRecord | null;
  ctaLabel: string;
  onCtaClick?: () => void;
  ctaType?: 'button' | 'submit';
  ctaForm?: string;
  disabled?: boolean;
  showRazorpayNote?: boolean;
}

export function OrderSummary({
  items,
  showLineItems = false,
  appliedPromo,
  ctaLabel,
  onCtaClick,
  ctaType = 'button',
  ctaForm,
  disabled = false,
  showRazorpayNote = false,
}: OrderSummaryProps) {
  const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const totals = calculateAuthoritativeOrderTotals(
    items.map((entry) => ({
      unitPricePaise: entry.product.pricePaise,
      quantity: entry.quantity,
    })),
    appliedPromo
  );

  return (
    <aside className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-5 sm:p-6 space-y-5">
      <h2 className="text-lg font-bold text-sv-offwhite">Order Summary</h2>

      {showLineItems && items.length > 0 && (
        <div className="space-y-3 border-b border-sv-border-subtle pb-4">
          {items.map((entry) => (
            <div
              key={`${entry.product.id}-${entry.variantName}`}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-12 shrink-0 overflow-hidden rounded-lg border border-sv-border-subtle">
                  <ProductVisual
                    imageSrc={entry.product.imageSrc}
                    visualType={entry.product.visualType}
                    alt={entry.product.title}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-sv-offwhite truncate">
                    {entry.product.title}
                  </p>
                  <p className="text-[11px] text-sv-muted tabular-nums">
                    {entry.variantName} · ×{entry.quantity}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-sv-offwhite tabular-nums shrink-0">
                {formatPaiseToINR(entry.product.pricePaise * entry.quantity)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-sv-muted">
          <span>
            Subtotal ({itemCount} {itemCount === 1 ? 'Item' : 'Items'})
          </span>
          <span className="font-semibold text-sv-offwhite tabular-nums">
            {formatPaiseToINR(totals.subtotalPaise)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sv-muted">
          <span>Shipping</span>
          <span className="font-medium text-sv-offwhite tabular-nums">
            {totals.shippingPaise === 0 ? 'Free' : formatPaiseToINR(totals.shippingPaise)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sv-muted">
          <span>Taxes</span>
          <span className="text-xs text-sv-muted">GST Included</span>
        </div>

        {totals.discountPaise > 0 && totals.appliedPromoCode && (
          <div className="flex items-center justify-between text-sv-accent">
            <span>Discount ({totals.appliedPromoCode})</span>
            <span className="font-semibold tabular-nums">
              -{formatPaiseToINR(totals.discountPaise)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-sv-border-subtle pt-4">
        <span className="text-base font-bold text-sv-offwhite">Total</span>
        <span className="text-xl font-bold text-sv-offwhite tabular-nums">
          {formatPaiseToINR(totals.totalPaise)}
        </span>
      </div>

      <PrimaryButton
        type={ctaType}
        form={ctaForm}
        size="lg"
        shape="rounded"
        fullWidth
        disabled={disabled || items.length === 0}
        onClick={onCtaClick}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        {ctaLabel}
      </PrimaryButton>

      {showRazorpayNote && (
        <div className="flex items-center justify-center gap-2 text-xs text-sv-muted pt-1">
          <ShieldCheck className="h-4 w-4 text-sv-accent shrink-0" />
          <span>Prepaid Razorpay Checkout (UPI, Cards, Net Banking)</span>
        </div>
      )}
    </aside>
  );
}
