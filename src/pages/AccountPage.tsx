import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LogOut, Package, ShieldCheck, Truck, User } from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { StatusBadge } from '../components/ui/BadgesAndPricing';
import { AdminPrimaryButton, PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs, FormInput } from '../components/ui/Controls';
import { EmptyState, LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api, extractApiError } from '../lib/api';
import { formatPaiseToINR } from '../lib/money';
import { useAuthStore } from '../store/useAuthStore';

interface OrderRecord {
  id: string;
  orderNumber: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  fulfillmentStatus: string;
  totalPaise: number;
  createdAt: string;
  trackingNumber?: string | null;
  carrierName?: string | null;
  items: Array<{
    productId: string;
    title: string;
    variantName: string;
    quantity: number;
    unitPricePaise: number;
  }>;
}

const ADMIN_DASHBOARD_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5000';

export function AccountPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);
  const logout = useAuthStore((s) => s.logout);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<OrderRecord | null>(null);

  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['my-orders', user?.id],
    enabled: Boolean(user),
    queryFn: async () => api.get('orders').json<{ orders: OrderRecord[] }>(),
  });

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(email, password);
        toast.success(`Welcome back, ${loggedIn.name}`);
        if (loggedIn.role === 'admin') {
          window.location.href = ADMIN_DASHBOARD_URL;
          return;
        }
      } else {
        const created = await signup(name, email, password);
        toast.success(`Account created for ${created.name}`);
      }
      setPassword('');
    } catch (err) {
      toast.error(await extractApiError(err, 'Authentication failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOrderLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupNumber.trim().toUpperCase();
    if (!cleaned) return;
    setLookupLoading(true);
    try {
      const res = await api.get(`orders/${encodeURIComponent(cleaned)}`).json<{ order: OrderRecord }>();
      setLookupResult(res.order);
    } catch (err) {
      setLookupResult(null);
      toast.error(await extractApiError(err, 'Order not found'));
    } finally {
      setLookupLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="py-8 sm:py-12">
        <Container size="narrow" className="space-y-6">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Account' }]} />

          <div className="mx-auto max-w-md space-y-6">
            <SurfaceCard variant="surface" padding="lg" className="space-y-6">
              <div className="space-y-1.5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sv-card text-sv-accent border border-sv-border-subtle">
                  <User className="h-5 w-5" />
                </div>
                <h1 className="text-2xl font-bold text-sv-offwhite">
                  {mode === 'login' ? 'Sign In to ShopVerse' : 'Create Customer Account'}
                </h1>
                <p className="text-xs sm:text-sm text-sv-muted">
                  {mode === 'login'
                    ? 'Access your saved cart, addresses, and order history.'
                    : 'Your guest cart automatically merges when you sign up.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-sv-bg/70 p-1 border border-sv-border-subtle">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-sv-accent text-sv-bg'
                      : 'text-sv-muted hover:text-sv-offwhite'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-sv-accent text-sv-bg'
                      : 'text-sv-muted hover:text-sv-offwhite'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <FormInput
                    label="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                  />
                )}
                <FormInput
                  label="Email Address"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@shopverse.store"
                />
                <FormInput
                  label="Password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                />
                <PrimaryButton
                  type="submit"
                  size="lg"
                  shape="rounded"
                  fullWidth
                  disabled={submitting}
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </PrimaryButton>
              </form>
            </SurfaceCard>

            <SurfaceCard variant="surface" padding="md" className="space-y-3">
              <div>
                <h2 className="text-sm font-bold text-sv-offwhite">Track Guest Order</h2>
                <p className="text-xs text-sv-muted">
                  Try sample order numbers <span className="text-sv-accent font-medium">SV-104201</span> or{' '}
                  <span className="text-sv-accent font-medium">SV-104202</span>.
                </p>
              </div>
              <form onSubmit={handleOrderLookup} className="flex gap-2">
                <input
                  type="text"
                  value={lookupNumber}
                  onChange={(e) => setLookupNumber(e.target.value)}
                  placeholder="SV-104202"
                  aria-label="Order number"
                  className="h-10 flex-1 rounded-xl bg-sv-bg/80 border border-sv-border-strong px-3 text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                />
                <SecondaryButton type="submit" size="sm" disabled={lookupLoading}>
                  {lookupLoading ? 'Finding...' : 'Track'}
                </SecondaryButton>
              </form>
              {lookupResult && (
                <div className="rounded-xl bg-sv-bg/70 border border-sv-border-subtle p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-sv-offwhite">
                    <span className="tabular-nums">{lookupResult.orderNumber}</span>
                    <span className="text-sv-accent uppercase">{lookupResult.paymentStatus}</span>
                  </div>
                  <p className="text-sv-muted capitalize">
                    Status: <span className="text-sv-offwhite">{lookupResult.fulfillmentStatus.replace('_', ' ')}</span> · Total:{' '}
                    <span className="text-sv-offwhite tabular-nums">{formatPaiseToINR(lookupResult.totalPaise)}</span>
                  </p>
                  {lookupResult.trackingNumber && (
                    <p className="text-sv-muted">
                      Courier: <span className="text-sv-offwhite">{lookupResult.carrierName}</span> · Tracking:{' '}
                      <span className="text-sv-accent tabular-nums">{lookupResult.trackingNumber}</span>
                    </p>
                  )}
                </div>
              )}
            </SurfaceCard>
          </div>
        </Container>
      </main>
    );
  }

  const orders = ordersData?.orders || [];

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-sv-surface border border-sv-border-subtle p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sv-card text-sv-accent border border-sv-border-strong">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-sv-offwhite">{user.name}</h1>
              <p className="text-xs sm:text-sm text-sv-muted">
                {user.email} · <span className="capitalize text-sv-accent">{user.role}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user.role === 'admin' && (
              <AdminPrimaryButton
                size="sm"
                shape="pill"
                leftIcon={<ShieldCheck className="h-4 w-4" />}
                onClick={() => {
                  window.location.href = ADMIN_DASHBOARD_URL;
                }}
              >
                Admin Console
              </AdminPrimaryButton>
            )}
            <SecondaryButton
              size="sm"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={async () => {
                await logout();
                toast('Signed out');
              }}
            >
              Sign Out
            </SecondaryButton>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-sv-offwhite">My Orders</h2>

          {loadingOrders ? (
            <LoadingState label="Loading your order history..." />
          ) : orders.length === 0 ? (
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="No orders yet"
              description="Orders you place with ShopVerse will appear here with live payment and supplier tracking status."
              actionLabel="Start Shopping"
              onAction={() => navigate('/shop')}
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <SurfaceCard key={order.id} variant="surface" padding="md" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sv-border-subtle pb-3">
                    <div>
                      <p className="text-sm font-bold text-sv-offwhite tabular-nums">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-sv-muted">
                        Placed {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        label={order.paymentStatus}
                        tone={order.paymentStatus === 'paid' ? 'accent' : 'muted'}
                      />
                      <StatusBadge
                        label={order.fulfillmentStatus.replace('_', ' ')}
                        tone="elevated"
                      />
                      <span className="text-sm font-bold text-sv-offwhite tabular-nums ml-1">
                        {formatPaiseToINR(order.totalPaise)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex items-center justify-between text-xs sm:text-sm"
                      >
                        <span className="text-sv-offwhite">
                          {item.title}{' '}
                          <span className="text-sv-muted">
                            ({item.variantName}) × {item.quantity}
                          </span>
                        </span>
                        <span className="font-semibold text-sv-offwhite tabular-nums">
                          {formatPaiseToINR(item.unitPricePaise * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.trackingNumber && (
                    <div className="flex items-center gap-2 rounded-xl bg-sv-bg/70 border border-sv-border-subtle px-3.5 py-2.5 text-xs text-sv-muted">
                      <Truck className="h-4 w-4 text-sv-accent shrink-0" />
                      <span>
                        Dispatched via <strong className="text-sv-offwhite">{order.carrierName || 'Supplier Courier'}</strong> · Tracking:{' '}
                        <strong className="text-sv-accent tabular-nums">{order.trackingNumber}</strong>
                      </span>
                    </div>
                  )}
                </SurfaceCard>
              ))}
            </div>
          )}
        </section>
      </Container>
    </main>
  );
}
