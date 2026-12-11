import React from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Container } from '../components/layout/Container';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs } from '../components/ui/Controls';
import { LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api } from '../lib/api';

interface ReturnsPolicyInfo {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  returns: {
    returnWindowDays: number;
    autoApproveDamaged?: boolean;
    restockingFeePct?: number;
    policySummary: string;
  };
}

export function ReturnsPolicyPage() {
  const navigate = useNavigate();

  const { data: info, isLoading } = useQuery({
    queryKey: ['support-info'],
    queryFn: () => api.get('support/info').json<ReturnsPolicyInfo>(),
  });

  const windowDays = info?.returns.returnWindowDays ?? 7;
  const restockingFee = info?.returns.restockingFeePct ?? 0;
  const autoApproveDamaged = info?.returns.autoApproveDamaged ?? true;

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Returns & Refunds' }]} />

        {/* Header */}
        <SurfaceCard variant="surface" padding="lg" className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sv-card px-3 py-1 text-xs font-medium text-sv-accent border border-sv-border-subtle">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Returns, Exchanges &amp; Refunds</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-sv-offwhite">
                Returns &amp; Refunds
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-sv-muted">
                {info?.returns.policySummary ||
                  `Eligible items may be returned within ${windowDays} days of delivery in original packaging. Prepaid Razorpay refunds are processed back to your original payment method.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SecondaryButton onClick={() => navigate('/support')}>
                Request Return / Help
              </SecondaryButton>
              <PrimaryButton onClick={() => navigate('/shop')}>Continue Shopping</PrimaryButton>
            </div>
          </div>

          {info && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-sv-border-subtle">
              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">Return Window</p>
                <p className="text-lg font-bold text-sv-accent tabular-nums">
                  {windowDays} Days
                </p>
                <p className="text-xs text-sv-muted">From date of confirmed delivery</p>
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">Restocking Fee</p>
                <p className="text-lg font-bold text-sv-offwhite tabular-nums">
                  {restockingFee === 0 ? 'Free (0%)' : `${restockingFee}%`}
                </p>
                <p className="text-xs text-sv-muted">No hidden deductions on eligible returns</p>
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">
                  Damaged / Defective
                </p>
                <p className="text-lg font-bold text-sv-offwhite">
                  {autoApproveDamaged ? 'Priority Approval' : 'Standard Inspection'}
                </p>
                <p className="text-xs text-sv-muted">100% replacement or full refund</p>
              </div>
            </div>
          )}
        </SurfaceCard>

        {isLoading && !info ? (
          <LoadingState label="Loading return policy..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <CheckCircle2 className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  1. Return Eligibility &amp; Condition
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Items must be unused, unwashed, and in the same condition you received them, complete with original tags, manuals, accessories, and manufacturer packaging within{' '}
                <span className="text-sv-offwhite font-medium">{windowDays} days</span> of delivery.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <Ban className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  2. Non-Returnable Items
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Personal care, opened beauty/fragrance items, intimate apparel, custom-configured products, and clearance items marked final sale cannot be returned unless damaged or defective upon arrival.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <PackageCheck className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  3. How to Start a Return or Exchange
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Check your order details in{' '}
                <button
                  type="button"
                  onClick={() => navigate('/account')}
                  className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                >
                  My Account
                </button>{' '}
                and submit a request via our{' '}
                <button
                  type="button"
                  onClick={() => navigate('/support')}
                  className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                >
                  Help Center
                </button>{' '}
                with your order number and reason. Our team arranges reverse pickup where serviceable.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <AlertCircle className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  4. Damaged, Defective, or Wrong Item
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Inspect your order upon delivery. If an item is defective, damaged, or incorrect, email{' '}
                <a
                  href={`mailto:${info?.supportEmail || 'support@shopverse.store'}`}
                  className="text-sv-accent underline"
                >
                  {info?.supportEmail || 'support@shopverse.store'}
                </a>{' '}
                within 48 hours with unboxing photos so we can issue an immediate replacement or refund.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <CreditCard className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  5. Refund Processing &amp; Timelines
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Once your return is received and inspected, approved refunds are initiated automatically to your original Razorpay payment method (UPI, Card, or Net Banking). Banks typically reflect credits within <span className="text-sv-offwhite font-medium">5–7 business days</span>.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <ShieldCheck className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  6. Order Cancellations &amp; Return Shipping
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Orders may be cancelled before supplier dispatch via{' '}
                <button
                  type="button"
                  onClick={() => navigate('/support')}
                  className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                >
                  Support
                </button>
                . Original shipping fees are non-refundable unless the return is due to our error or a damaged product.
              </p>
            </SurfaceCard>
          </div>
        )}
      </Container>
    </main>
  );
}
