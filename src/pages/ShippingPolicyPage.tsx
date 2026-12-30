import React from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Clock,
  Globe,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Container } from '../components/layout/Container';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs } from '../components/ui/Controls';
import { LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api } from '../lib/api';
import { formatPaiseToINR } from '../lib/money';

interface ShippingZoneItem {
  id: string;
  name: string;
  zoneType: string;
  regions: string[];
  rateType: string;
  flatRatePaise: number;
  perKgRatePaise: number;
  freeShippingThresholdPaise: number | null;
  estimatedDays: string;
}

interface CourierItem {
  id: string;
  displayName: string;
  defaultService: string;
}

interface ShippingPolicyInfo {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  businessAddress: string;
  shipping: {
    freeShippingThresholdPaise: number;
    flatRatePaise: number;
    estimatedDays: string;
    activeZonesCount: number;
    zones?: ShippingZoneItem[];
    couriers?: CourierItem[];
  };
  returns: {
    returnWindowDays: number;
    policySummary: string;
  };
}

export function ShippingPolicyPage() {
  const navigate = useNavigate();

  const { data: info, isLoading } = useQuery({
    queryKey: ['support-info'],
    queryFn: () => api.get('support/info').json<ShippingPolicyInfo>(),
  });

  const zones = info?.shipping.zones ?? [];
  const couriers = info?.shipping.couriers ?? [];

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shipping Policy' }]} />

        {/* Header */}
        <SurfaceCard variant="surface" padding="lg" className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sv-card px-3 py-1 text-xs font-medium text-sv-accent border border-sv-border-subtle">
                <Truck className="h-3.5 w-3.5" />
                <span>Fulfillment &amp; Delivery Terms</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-sv-offwhite">Shipping Policy</h1>
              <p className="text-sm sm:text-base leading-relaxed text-sv-muted">
                {info?.storeName || 'Drop-O-Shop'} coordinates pan-India fulfillment through verified
                suppliers and integrated courier partners. Shipping rates, free-delivery thresholds,
                and estimated transit windows are calculated transparently at checkout.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SecondaryButton onClick={() => navigate('/support')}>Contact Support</SecondaryButton>
              <PrimaryButton onClick={() => navigate('/shop')}>Continue Shopping</PrimaryButton>
            </div>
          </div>

          {info && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-sv-border-subtle">
              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">
                  Free Shipping Threshold
                </p>
                <p className="text-lg font-bold text-sv-accent tabular-nums">
                  {formatPaiseToINR(info.shipping.freeShippingThresholdPaise)}
                </p>
                <p className="text-xs text-sv-muted">
                  Standard rate {formatPaiseToINR(info.shipping.flatRatePaise)} below threshold
                </p>
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">
                  Estimated Delivery
                </p>
                <p className="text-lg font-bold text-sv-offwhite">{info.shipping.estimatedDays}</p>
                <p className="text-xs text-sv-muted">Dispatched within 1–2 business days</p>
              </div>

              <div className="rounded-xl bg-sv-card/60 border border-sv-border-subtle p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-sv-muted">
                  Coverage &amp; Payment
                </p>
                <p className="text-lg font-bold text-sv-offwhite">
                  {info.shipping.activeZonesCount} Active Zone
                  {info.shipping.activeZonesCount === 1 ? '' : 's'}
                </p>
                <p className="text-xs text-sv-muted">Pan-India · Prepaid Razorpay Checkout</p>
              </div>
            </div>
          )}
        </SurfaceCard>

        {isLoading && !info ? (
          <LoadingState label="Loading shipping zones and rates..." />
        ) : (
          <>
            {/* Live Shipping Zones Table */}
            {zones.length > 0 && (
              <SurfaceCard variant="surface" padding="lg" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-sv-accent" />
                  <h2 className="text-lg font-bold text-sv-offwhite">
                    Shipping Zones &amp; Rate Schedule
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-sv-border-subtle text-sv-muted">
                        <th className="py-3 pr-4 font-semibold">Zone</th>
                        <th className="py-3 pr-4 font-semibold">Regions Covered</th>
                        <th className="py-3 pr-4 font-semibold">Standard Rate</th>
                        <th className="py-3 pr-4 font-semibold">Free Shipping Above</th>
                        <th className="py-3 font-semibold">Estimated Transit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sv-border-subtle/60">
                      {zones.map((zone) => (
                        <tr key={zone.id} className="text-sv-offwhite">
                          <td className="py-3.5 pr-4 font-semibold whitespace-nowrap">{zone.name}</td>
                          <td className="py-3.5 pr-4 text-sv-muted">
                            {zone.regions.length > 0 ? zone.regions.join(', ') : 'All serviceable PINs'}
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums whitespace-nowrap">
                            {zone.rateType === 'weight'
                              ? `${formatPaiseToINR(zone.perKgRatePaise)} / kg`
                              : formatPaiseToINR(zone.flatRatePaise)}
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums whitespace-nowrap text-sv-accent font-medium">
                            {zone.freeShippingThresholdPaise !== null
                              ? formatPaiseToINR(zone.freeShippingThresholdPaise)
                              : '—'}
                          </td>
                          <td className="py-3.5 whitespace-nowrap text-sv-muted">
                            {zone.estimatedDays}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SurfaceCard>
            )}

            {/* Policy Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <Clock className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    1. Order Processing &amp; Cutoff Times
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  All confirmed prepaid orders are processed within <span className="text-sv-offwhite font-medium">1–2 business days</span> (Monday–Saturday, excluding public holidays). Orders placed after 2:00 PM IST or on weekends begin processing the next business day.
                </p>
              </SurfaceCard>

              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <PackageCheck className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    2. Shipment Tracking &amp; Notifications
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  Once your order is dispatched, an Air Waybill (AWB) tracking number and courier link are assigned to your order. You can view real-time fulfillment milestones anytime in{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/account')}
                    className="text-sv-accent underline hover:text-sv-offwhite cursor-pointer"
                  >
                    My Account
                  </button>
                  .
                </p>
              </SurfaceCard>

              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <MapPin className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    3. Address Accuracy &amp; Delivery Attempts
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  Please verify your street address, landmark, 6-digit PIN code, and 10-digit phone number before completing checkout. Couriers make up to 3 delivery attempts. Unclaimed or undeliverable shipments returned to origin (RTO) may incur re-dispatch fees.
                </p>
              </SurfaceCard>

              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <AlertTriangle className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    4. Damaged, Missing, or Delayed Shipments
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  If your package arrives damaged or is delayed beyond the estimated window, contact us within 48 hours of delivery (or expected arrival) at{' '}
                  <a
                    href={`mailto:${info?.supportEmail || 'support@droposhop.store'}`}
                    className="text-sv-accent underline"
                  >
                    {info?.supportEmail || 'support@droposhop.store'}
                  </a>{' '}
                  with your order number and photos for priority resolution.
                </p>
              </SurfaceCard>

              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <RefreshCw className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    5. Split Shipments &amp; Taxes
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  Multi-item orders fulfilled by different verified suppliers may arrive in separate packages with individual tracking numbers at no additional shipping cost. All displayed prices are inclusive of applicable GST.
                </p>
              </SurfaceCard>

              <SurfaceCard variant="surface" padding="md" className="space-y-2.5">
                <div className="flex items-center gap-2 text-sv-accent">
                  <ShieldCheck className="h-4 w-4" />
                  <h2 className="text-sm font-semibold text-sv-offwhite">
                    6. Integrated Courier Partners &amp; Returns
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-sv-muted">
                  {couriers.length > 0
                    ? `Active logistics partners: ${couriers.map((c) => `${c.displayName} (${c.defaultService})`).join(', ')}. `
                    : 'Fulfilled via verified national courier networks. '}
                  For return eligibility ({info?.returns.returnWindowDays ?? 7}-day window), see our{' '}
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
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
