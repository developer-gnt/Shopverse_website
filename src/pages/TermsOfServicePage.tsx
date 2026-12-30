import React from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  CreditCard,
  FileText,
  Gavel,
  Package,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Container } from '../components/layout/Container';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs } from '../components/ui/Controls';
import { LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api } from '../lib/api';

interface TermsInfoResponse {
  storeName: string;
  legalEntityName?: string;
  gstin?: string;
  supportEmail: string;
  supportPhone: string;
  businessAddress: string;
  returns: {
    returnWindowDays: number;
  };
}

export function TermsOfServicePage() {
  const navigate = useNavigate();

  const { data: info, isLoading } = useQuery({
    queryKey: ['support-info'],
    queryFn: () => api.get('support/info').json<TermsInfoResponse>(),
  });

  const storeName = info?.storeName || 'Drop-O-Shop';
  const legalEntity = info?.legalEntityName || 'Drop-O-Shop Retail Pvt. Ltd.';

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Terms of Service' }]} />

        {/* Header */}
        <SurfaceCard variant="surface" padding="lg" className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sv-card px-3 py-1 text-xs font-medium text-sv-accent border border-sv-border-subtle">
                <FileText className="h-3.5 w-3.5" />
                <span>Legal &amp; Storefront Terms</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-sv-offwhite">Terms of Service</h1>
              <p className="text-sm sm:text-base leading-relaxed text-sv-muted">
                These Terms of Service govern your access to and purchases made on {storeName},
                operated by <span className="text-sv-offwhite font-medium">{legalEntity}</span>. By
                browsing or placing an order, you agree to the terms below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SecondaryButton onClick={() => navigate('/privacy')}>Privacy Policy</SecondaryButton>
              <PrimaryButton onClick={() => navigate('/shop')}>Continue Shopping</PrimaryButton>
            </div>
          </div>

          {info && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-sv-border-subtle">
              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">Legal Entity</p>
                <p className="text-sm font-bold text-sv-offwhite">{legalEntity}</p>
                {info.gstin && (
                  <p className="text-xs font-mono text-sv-muted">GSTIN: {info.gstin}</p>
                )}
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">Payment Model</p>
                <p className="text-sm font-bold text-sv-accent">Prepaid Razorpay Checkout</p>
                <p className="text-xs text-sv-muted">UPI, Cards &amp; Net Banking (INR)</p>
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">Governing Law</p>
                <p className="text-sm font-bold text-sv-offwhite">Republic of India</p>
                <p className="text-xs text-sv-muted">Bengaluru, Karnataka jurisdiction</p>
              </div>
            </div>
          )}
        </SurfaceCard>

        {isLoading && !info ? (
          <LoadingState label="Loading terms of service..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <UserCheck className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  1. Account &amp; Eligibility
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                You must provide accurate, complete registration and shipping details. You are responsible for maintaining the confidentiality of your account credentials and all activity conducted under your session.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <Package className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  2. Pricing, Availability &amp; Orders
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                All prices are listed in Indian Rupees (INR) inclusive of applicable GST. Authoritative product pricing, promotional eligibility, and variant stock availability are verified server-side at checkout prior to order confirmation.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <CreditCard className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  3. Payments &amp; Security
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Orders placed on {storeName} use encrypted prepaid checkout via Razorpay. Orders are confirmed only upon verified payment capture; failed or cancelled payment attempts do not result in shipment.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <ShieldCheck className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  4. Shipping, Returns &amp; Refunds
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                Fulfillment timelines and return eligibility ({info?.returns.returnWindowDays ?? 7}-day window) are governed by our{' '}
                <button
                  type="button"
                  onClick={() => navigate('/shipping')}
                  className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                >
                  Shipping Policy
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => navigate('/returns')}
                  className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                >
                  Returns &amp; Refunds Policy
                </button>
                .
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <Scale className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  5. Intellectual Property &amp; Acceptable Use
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                All trademarks, product photography, descriptions, and storefront UI on {storeName} belong to {legalEntity} or its verified suppliers. Automated scraping, fraudulent orders, or abuse of promo codes is prohibited.
              </p>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-sv-accent">
                <Gavel className="h-4 w-4" />
                <h2 className="text-sm font-semibold text-sv-offwhite">
                  6. Limitation of Liability &amp; Contact
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-sv-muted">
                {legalEntity}&apos;s maximum liability for any order shall not exceed the total amount paid for that order. For legal or order inquiries, contact{' '}
                <a
                  href={`mailto:${info?.supportEmail || 'support@droposhop.store'}`}
                  className="text-sv-accent underline"
                >
                  {info?.supportEmail || 'support@droposhop.store'}
                </a>{' '}
                or write to {info?.businessAddress || 'Bengaluru, Karnataka'}.
              </p>
            </SurfaceCard>
          </div>
        )}
      </Container>
    </main>
  );
}
