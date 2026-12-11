import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, CreditCard, Landmark, ShieldCheck, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { CheckoutProgress } from '../components/shared/CheckoutProgress';
import { OrderSummary, SummaryLineItem } from '../components/shared/OrderSummary';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { FormInput, FormSelect } from '../components/ui/Controls';
import { EmptyState, SurfaceCard } from '../components/ui/SurfaceAndStates';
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

  const { data: catalogData } = useProductsQuery({ limit: 50 });
  const catalogProducts = catalogData?.products || [];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedMethod, setSelectedMethod] = useState<PrepaidMethod>('upi');
  const [savedAddress, setSavedAddress] = useState<ShippingAddressValues | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CreatedOrderResponse['order'] | null>(null);
  const [razorpayMode, setRazorpayMode] = useState<'live' | 'preview'>('preview');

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
    watch,
    formState: { errors },
  } = useForm<ShippingAddressValues>({
    resolver: zodResolver(ShippingAddressSchema),
    mode: 'onChange',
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
          setValue('state', po.State, { shouldValidate: true });
        }
        if (po?.District && !watch('city')?.trim()) {
          setValue('city', po.District, { shouldValidate: true });
        }
      })
      .catch(() => {
        // Ignore offline/network errors; user can select manually
      });
    return () => controller.abort();
  }, [watchedPincode, setValue, watch]);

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

      const rzp = created.razorpay ?? {
        id: created.order.razorpayOrderId,
        amount: created.order.totalPaise,
        currency: 'INR' as const,
        mode: razorpayMode,
        keyId: null,
      };

      if (rzp.mode === 'preview') {
        // Trigger backend preview verification in preview mode
        const verified = await api
          .post('checkout/preview-verify', {
            json: { razorpayOrderId: rzp.id },
          })
          .json<{ order: CreatedOrderResponse['order'] }>();

        setConfirmedOrder(verified.order);
        clearCart();
        setStep(3);
        toast.success(`Payment verified for order ${verified.order.orderNumber}`);
      } else {
        let RazorpayCtor = (window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => {
            open: () => void;
            on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
          };
        }).Razorpay;

        if (!RazorpayCtor && typeof document !== 'undefined') {
          await new Promise<void>((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => resolve();
            document.body.appendChild(script);
          });
          RazorpayCtor = (window as unknown as {
            Razorpay?: new (opts: Record<string, unknown>) => {
              open: () => void;
              on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
            };
          }).Razorpay;
        }

        if (RazorpayCtor && rzp.keyId) {
          await new Promise<void>((resolve, reject) => {
            const instance = new RazorpayCtor({
              key: rzp.keyId,
              amount: rzp.amount,
              currency: rzp.currency,
              name: 'ShopVerse',
              order_id: rzp.id,
              prefill: {
                name: savedAddress.fullName,
                email: authUser?.email,
                contact: savedAddress.phone,
              },
              handler: async (response: {
                razorpay_order_id: string;
                razorpay_payment_id: string;
                razorpay_signature: string;
              }) => {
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
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error('Payment cancelled by user')),
              },
            });
            instance.on?.('payment.failed', (resp) => {
              reject(new Error(resp?.error?.description || 'Razorpay payment failed'));
            });
            instance.open();
          });
        } else {
          // Fallback if Razorpay SDK script is not loaded: order stays 'pending' until backend webhook fires
          setConfirmedOrder(created.order);
          clearCart();
          setStep(3);
          toast.success(
            `Razorpay order ${rzp.id} created. Confirmation updates via backend webhook.`
          );
        }
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(await extractApiError(err, 'Checkout failed. Please try again.'));
    } finally {
      setSubmittingPayment(false);
    }
  };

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
          <SurfaceCard variant="surface" padding="lg" className="mx-auto max-w-2xl text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sv-accent/15 text-sv-accent border border-sv-accent/40">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold text-sv-offwhite">
                {confirmedOrder.paymentStatus === 'paid'
                  ? `Order Confirmed (${confirmedOrder.orderNumber})`
                  : `Order Awaiting Webhook (${confirmedOrder.orderNumber})`}
              </h1>
              <p className="text-sm text-sv-muted max-w-md mx-auto">
                Payment Status:{' '}
                <span className="font-semibold text-sv-accent uppercase">
                  {confirmedOrder.paymentStatus}
                </span>{' '}
                · Total Paid:{' '}
                <span className="font-semibold text-sv-offwhite tabular-nums">
                  {formatPaiseToINR(confirmedOrder.totalPaise)}
                </span>
              </p>
            </div>
            {savedAddress && (
              <div className="rounded-xl bg-sv-bg/70 border border-sv-border-subtle p-4 text-left text-xs text-sv-muted space-y-1 max-w-md mx-auto">
                <p className="font-semibold text-sv-offwhite">{savedAddress.fullName}</p>
                <p>{savedAddress.address}</p>
                <p>
                  {savedAddress.city}, {savedAddress.state} — {savedAddress.pincode}
                </p>
                <p>Phone: {savedAddress.phone}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {authUser && (
                <SecondaryButton onClick={() => navigate('/account')}>
                  View My Orders
                </SecondaryButton>
              )}
              <PrimaryButton onClick={() => navigate('/')}>Back to Home</PrimaryButton>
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
