import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { CheckoutProgress } from '../components/shared/CheckoutProgress';
import { OrderSummary, SummaryLineItem } from '../components/shared/OrderSummary';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { FormInput, FormSelect } from '../components/ui/Controls';
import { EmptyState, LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { useProductsQuery } from '../hooks/useCatalog';
import { api, extractApiError } from '../lib/api';
import { cn } from '../lib/cn';
import { formatPaiseToINR } from '../lib/money';
import { ShippingAddressSchema } from '../shared/contracts';
import { useAuthStore } from '../store/useAuthStore';
import { useShopStore } from '../store/useStore';

type ShippingAddressValues = z.infer<typeof ShippingAddressSchema>;

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];
type PrepaidMethod = 'upi' | 'card' | 'netbanking';

interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface CreatedOrderResponse {
  order: {
    id: string;
    orderNumber: string;
    paymentStatus: 'pending' | 'paid' | 'failed';
    fulfillmentStatus: string;
    razorpayOrderId: string;
    totalPaise: number;
    shippingAddress: ShippingAddressValues;
  };
  razorpay: {
    id: string;
    amount: number;
    currency: 'INR';
    mode: 'live' | 'preview';
    keyId: string | null;
  };
}

const PREPAID_METHODS: Array<{
  id: PrepaidMethod;
  title: string;
  subtitle: string;
  icon: typeof Smartphone;
}> = [
  {
    id: 'upi',
    title: 'UPI (GPay, PhonePe, Paytm)',
    subtitle: 'Instant prepaid verification via Razorpay UPI',
    icon: Smartphone,
  },
  {
    id: 'card',
    title: 'Credit / Debit Cards',
    subtitle: 'Visa, Mastercard, RuPay encrypted checkout',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'All major Indian banks supported',
    icon: Landmark,
  },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const cartItems = useShopStore((s) => s.cartItems);
  const appliedPromo = useShopStore((s) => s.appliedPromo);
  const clearCart = useShopStore((s) => s.clearCart);
  const authUser = useAuthStore((s) => s.user);

  const { data: catalogData, isLoading: catalogLoading } = useProductsQuery(
    { limit: 500 },
    { enabled: cartItems.length > 0 },
  );
  const catalogProducts = catalogData?.products || [];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedMethod, setSelectedMethod] = useState<PrepaidMethod>('upi');
  const [savedAddress, setSavedAddress] = useState<ShippingAddressValues | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CreatedOrderResponse['order'] | null>(null);
  const [razorpayMode, setRazorpayMode] = useState<'live' | 'preview'>('preview');
  const [guestEmail, setGuestEmail] = useState('');

  useEffect(() => {
    api
      .get('checkout/config')
      .json<{ razorpayMode?: 'live' | 'preview'; mode?: string }>()
      .then((res) => {
        const resolvedMode =
          res.razorpayMode ?? (res.mode === 'live_or_test_key' ? 'live' : 'preview');
        setRazorpayMode(resolvedMode);
      })
      .catch(() => {});
  }, []);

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

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<ShippingAddressValues>({
    resolver: zodResolver(ShippingAddressSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      saveAddress: true,
    },
  });

  const watchedPincode = watch('pincode');

  // Auto-populate State (and City if empty) when a valid 6-digit Indian pincode is entered
  useEffect(() => {
    const clean = (watchedPincode || '').trim();
    if (!/^\d{6}$/.test(clean)) return;
    const controller = new AbortController();
    fetch(`https://api.postalpincode.in/pincode/${clean}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Array<{ Status?: string; PostOffice?: Array<{ State?: string; District?: string }> }> | null) => {
        const po = data?.[0]?.Status === 'Success' ? data[0].PostOffice?.[0] : undefined;
        if (po?.State) {
          const rawState = po.State.trim().toLowerCase();
          const matchedState =
            INDIAN_STATES.find((s) => s.toLowerCase() === rawState) ||
            INDIAN_STATES.find(
              (s) =>
                rawState.includes(s.toLowerCase()) ||
                s.toLowerCase().replace(/ and /g, ' & ') === rawState,
            );
          if (matchedState) {
            setValue('state', matchedState, { shouldValidate: true });
          }
        }
        if (po?.District && !getValues('city')?.trim()) {
          setValue('city', po.District, { shouldValidate: true });
        }
      })
      .catch(() => {
        // Ignore offline/network errors; user can select manually
      });
    return () => controller.abort();
  }, [watchedPincode, setValue, getValues]);

  // Load saved address if user is signed in
  useEffect(() => {
    if (!authUser) return;
    api
      .get('addresses')
      .json<{ addresses: Array<ShippingAddressValues> }>()
      .then((res) => {
        const first = res.addresses[0];
        if (first) {
          setValue('fullName', first.fullName);
          setValue('phone', first.phone);
          setValue('address', first.address);
          setValue('city', first.city);
          setValue('state', first.state);
          setValue('pincode', first.pincode);
        }
      })
      .catch(() => {});
  }, [authUser, setValue]);

  const handleAddressSubmit = (data: ShippingAddressValues) => {
    setSavedAddress(data);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrepaidPayment = async () => {
    if (!savedAddress) return;
    setSubmittingPayment(true);
    try {
      const created = await api
        .post('checkout/create-order', {
          json: {
            shippingAddress: savedAddress,
            customerEmail: !authUser && guestEmail.trim() ? guestEmail.trim().toLowerCase() : undefined,
            items: resolvedItems.map((entry) => ({
              productId: entry.product.id,
              variantName: entry.variantName,
              quantity: entry.quantity,
            })),
            promoCode: appliedPromo?.code || null,
            paymentMethod: selectedMethod,
          },
        })
        .json<CreatedOrderResponse>();

      const rzpOrder = created.razorpay ?? {
        id: created.order.razorpayOrderId,
        amount: created.order.totalPaise,
        currency: 'INR' as const,
        mode: razorpayMode,
        keyId: null,
      };

      if (rzpOrder.mode === 'preview') {
        // Trigger backend preview verification in preview mode
        const verified = await api
          .post('checkout/preview-verify', {
            json: { razorpayOrderId: rzpOrder.id },
          })
          .json<{ order: CreatedOrderResponse['order'] }>();

        setConfirmedOrder(verified.order);
        clearCart();
        setStep(3);
        toast.success(`Payment verified for order ${verified.order.orderNumber}`);
        setSubmittingPayment(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (!created.razorpay.keyId) {
        toast.error('Razorpay key is not configured.');
        setSubmittingPayment(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Unable to load Razorpay Checkout. Please check your connection and try again.');
        setSubmittingPayment(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: created.razorpay.keyId,
        amount: created.razorpay.amount,
        currency: created.razorpay.currency,
        name: 'Drop-O-Shop',
        description: `Order ${created.order.orderNumber}`,
        order_id: created.razorpay.id,
        prefill: {
          name: savedAddress.fullName,
          email: authUser?.email,
          contact: savedAddress.phone,
        },
        theme: {
          color: '#D9E4A0',
        },
        handler: async (response: RazorpayPaymentResponse) => {
          try {
            const verified = await api
              .post('checkout/verify', {
                json: {
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                },
              })
              .json<{ order: CreatedOrderResponse['order'] }>();

            setConfirmedOrder(verified.order);
            clearCart();
            setStep(3);
            toast.success(`Payment verified for order ${verified.order.orderNumber}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (err) {
            toast.error(await extractApiError(err, 'Payment verification failed. Please contact support.'));
          } finally {
            setSubmittingPayment(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmittingPayment(false);
            toast.info('Payment cancelled. You can try again anytime.');
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setSubmittingPayment(false);
        toast.error(resp?.error?.description || 'Razorpay payment failed. Please try again.');
      });

      rzp.open();
    } catch (err) {
      toast.error(await extractApiError(err, 'Checkout failed. Please try again.'));
      setSubmittingPayment(false);
    }
  };

  if (cartItems.length > 0 && catalogLoading && step !== 3) {
    return (
      <main className="py-10">
        <Container>
          <LoadingState label="Preparing checkout..." />
        </Container>
      </main>
    );
  }

  if (resolvedItems.length === 0 && step !== 3) {
    return (
      <main className="py-10">
        <Container>
          <EmptyState
            title="Nothing to check out"
            description="Your cart is empty. Add products before proceeding to checkout."
            actionLabel="Browse Shop"
            onAction={() => navigate('/shop')}
          />
        </Container>
      </main>
    );
  }

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-8">
        <CheckoutProgress currentStep={step} />

        {step === 3 && confirmedOrder ? (
          <SurfaceCard
            variant="surface"
            padding="lg"
            className="mx-auto max-w-3xl space-y-6 sm:space-y-7"
          >
            {/* Success Header */}
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sv-accent/15 text-sv-accent border border-sv-accent/40 shadow-lg shadow-sv-accent/10">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-sv-card border border-sv-border-strong px-3 py-1 text-xs font-semibold text-sv-accent">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {confirmedOrder.paymentStatus === 'paid'
                    ? 'Payment Successful · Verified via Razorpay'
                    : 'Order Received · Awaiting Confirmation'}
                </span>
              </span>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-sv-offwhite">
                Thank you! Your order is confirmed.
              </h1>
              <p className="text-sm text-sv-muted max-w-lg mx-auto">
                We have received your payment and queued your order for verified supplier dispatch.
              </p>
            </div>

            {/* Transaction Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-sv-bg/75 border border-sv-border-subtle p-3.5 space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-sv-muted">
                  Order ID
                </p>
                <p className="text-sm font-bold font-mono text-sv-offwhite">
                  {confirmedOrder.orderNumber}
                </p>
              </div>
              <div className="rounded-xl bg-sv-bg/75 border border-sv-border-subtle p-3.5 space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-sv-muted">
                  Total Paid
                </p>
                <p className="text-sm font-bold text-sv-accent tabular-nums">
                  {formatPaiseToINR(confirmedOrder.totalPaise)}
                </p>
              </div>
              <div className="rounded-xl bg-sv-bg/75 border border-sv-border-subtle p-3.5 space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-sv-muted">
                  Payment Method
                </p>
                <p className="text-sm font-semibold text-sv-offwhite">
                  {selectedMethod === 'upi'
                    ? 'UPI'
                    : selectedMethod === 'card'
                      ? 'Credit / Debit Card'
                      : 'Net Banking'}{' '}
                  <span className="text-xs font-bold text-sv-accent uppercase">
                    ({confirmedOrder.paymentStatus})
                  </span>
                </p>
              </div>
            </div>

            {/* Fulfillment Next Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-sv-bg/50 border border-sv-border-subtle p-4">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sv-accent/15 text-sv-accent">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-sv-offwhite">Payment Verified</p>
                  <p className="text-sv-muted">Prepaid receipt confirmed</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sv-card text-sv-accent">
                  <Package className="h-4 w-4" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-sv-offwhite">Packing & Dispatch</p>
                  <p className="text-sv-muted">Queued with verified supplier</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sv-card text-sv-accent">
                  <Truck className="h-4 w-4" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-sv-offwhite">Pan-India Delivery</p>
                  <p className="text-sv-muted">Estimated 3–5 business days</p>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            {savedAddress && (
              <div className="rounded-xl bg-sv-bg/75 border border-sv-border-subtle p-4 text-left text-xs text-sv-muted space-y-1.5">
                <div className="flex items-center gap-1.5 text-sv-offwhite font-semibold mb-1">
                  <MapPin className="h-3.5 w-3.5 text-sv-accent" />
                  <span>Delivering To</span>
                </div>
                <p className="font-semibold text-sv-offwhite">{savedAddress.fullName}</p>
                <p>{savedAddress.address}</p>
                <p>
                  {savedAddress.city}, {savedAddress.state} — {savedAddress.pincode}
                </p>
                <p>Phone: {savedAddress.phone}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {authUser && (
                <SecondaryButton onClick={() => navigate('/account')}>
                  View My Orders
                </SecondaryButton>
              )}
              <SecondaryButton onClick={() => navigate('/')}>Back to Home</SecondaryButton>
              <PrimaryButton
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/categories')}
              >
                Continue Shopping
              </PrimaryButton>
            </div>
          </SurfaceCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-start">
            <div className="lg:col-span-7 min-w-0">
              {step === 1 ? (
                <SurfaceCard variant="surface" padding="lg" className="space-y-5">
                  <h1 className="text-lg sm:text-xl font-bold text-sv-offwhite">
                    Shipping Address
                  </h1>

                  <form
                    id="checkout-address-form"
                    onSubmit={handleSubmit(handleAddressSubmit)}
                    className="space-y-4"
                    noValidate
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormInput
                        label="Full Name"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        required
                        error={errors.fullName?.message}
                        {...register('fullName')}
                      />
                      <FormInput
                        label="Phone Number"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={14}
                        placeholder="e.g. 9876543210"
                        required
                        error={errors.phone?.message}
                        {...register('phone', {
                          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                            e.target.value = e.target.value.replace(/[^\d+\s-]/g, '');
                          },
                        })}
                      />
                    </div>

                    {!authUser && (
                      <FormInput
                        label="Email Address (for order tracking)"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                      />
                    )}

                    <FormInput
                      label="Address"
                      autoComplete="street-address"
                      placeholder="House / Flat No., Building, Street, Area"
                      required
                      error={errors.address?.message}
                      {...register('address')}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <FormInput
                        label="City"
                        autoComplete="address-level2"
                        placeholder="e.g. Mumbai"
                        required
                        error={errors.city?.message}
                        {...register('city')}
                      />
                      <FormSelect
                        label="State"
                        autoComplete="address-level1"
                        required
                        error={errors.state?.message}
                        {...register('state')}
                      >
                        <option value="" className="bg-sv-bg text-sv-muted">
                          Select State / UT
                        </option>
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st} className="bg-sv-bg text-sv-offwhite">
                            {st}
                          </option>
                        ))}
                      </FormSelect>
                      <FormInput
                        label="Pincode"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        placeholder="6-digit pincode"
                        required
                        error={errors.pincode?.message}
                        {...register('pincode', {
                          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
                          },
                        })}
                      />
                    </div>

                    <label className="flex items-center gap-2.5 pt-1 text-xs sm:text-sm text-sv-muted cursor-pointer select-none">
                      <input
                        type="checkbox"
                        {...register('saveAddress')}
                        className="h-4 w-4 rounded border-sv-border-strong bg-sv-bg accent-[#D9E4A0] cursor-pointer"
                      />
                      <span>Save this address for future orders</span>
                    </label>
                  </form>
                </SurfaceCard>
              ) : (
                <SurfaceCard variant="surface" padding="lg" className="space-y-5">
                  <div className="flex flex-wrap items-start sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="text-lg sm:text-xl font-bold text-sv-offwhite">
                        Prepaid Payment (Razorpay)
                      </h1>
                      <p className="text-xs text-sv-muted mt-0.5">
                        Prepaid online payment only. Select your preferred Razorpay method.
                      </p>
                    </div>
                    <SecondaryButton size="sm" onClick={() => setStep(1)}>
                      Edit Address
                    </SecondaryButton>
                  </div>

                  <div className="space-y-3" role="radiogroup" aria-label="Razorpay payment methods">
                    {PREPAID_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = selectedMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedMethod(method.id)}
                          className={cn(
                            'flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer',
                            isSelected
                              ? 'bg-sv-card border-sv-accent'
                              : 'bg-sv-bg/50 border-sv-border-subtle hover:border-sv-border-strong'
                          )}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sv-surface text-sv-accent border border-sv-border-subtle">
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-sv-offwhite">
                              {method.title}
                            </p>
                            <p className="text-xs text-sv-muted">{method.subtitle}</p>
                          </div>
                          <span
                            className={cn(
                              'h-4 w-4 rounded-full border-2 shrink-0',
                              isSelected
                                ? 'border-sv-accent bg-sv-accent'
                                : 'border-sv-muted/60'
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-sv-bg/60 border border-sv-border-subtle p-3.5 text-xs text-sv-muted">
                    <ShieldCheck className="h-4 w-4 text-sv-accent shrink-0" />
                    <span>
                      {razorpayMode === 'preview'
                        ? 'Demo Razorpay Preview Mode is active: clicking Pay Now simulates an instant prepaid payment verified through our signed HMAC-SHA256 webhook pipeline.'
                        : 'Authoritative totals are calculated on our server in integer paise and confirmed via HMAC-SHA256 webhook signature verification.'}
                    </span>
                  </div>
                </SurfaceCard>
              )}
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24">
              {step === 1 ? (
                <OrderSummary
                  items={resolvedItems}
                  showLineItems
                  appliedPromo={appliedPromo}
                  ctaLabel="Continue to Payment"
                  ctaType="submit"
                  ctaForm="checkout-address-form"
                  showRazorpayNote
                />
              ) : (
                <OrderSummary
                  items={resolvedItems}
                  showLineItems
                  appliedPromo={appliedPromo}
                  ctaLabel={
                    submittingPayment
                      ? 'Processing Payment...'
                      : razorpayMode === 'preview'
                        ? 'Pay Now (Demo Razorpay)'
                        : 'Pay Now with Razorpay'
                  }
                  disabled={submittingPayment}
                  onCtaClick={handlePrepaidPayment}
                  showRazorpayNote
                />
              )}
            </div>
          </div>
        )}
      </Container>
    </main>
  );
}
