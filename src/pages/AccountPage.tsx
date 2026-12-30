import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, LogOut, MapPin, Package, Plus, ShieldCheck, Star, Trash2, Truck, User } from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { StatusBadge } from '../components/ui/BadgesAndPricing';
import { AdminPrimaryButton, PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs, FormInput, FormSelect, Tabs } from '../components/ui/Controls';
import { EmptyState, LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api, extractApiError, getInMemoryAuthToken } from '../lib/api';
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

interface SavedAddressRecord {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands',
  'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

const ADMIN_DASHBOARD_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5000';

async function redirectToAdminDashboard() {
  let token = getInMemoryAuthToken();
  if (!token) {
    try {
      const res = await api.post('auth/sso-token').json<{ token: string }>();
      token = res.token;
    } catch {
      // fallback to plain redirect
    }
  }
  window.location.href = token
    ? `${ADMIN_DASHBOARD_URL}#token=${encodeURIComponent(token)}`
    : ADMIN_DASHBOARD_URL;
}

export function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);
  const logout = useAuthStore((s) => s.logout);

  const [accountTab, setAccountTab] = useState<'orders' | 'profile' | 'addresses' | 'security'>('orders');
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [savingAddr, setSavingAddr] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redirectingToAdmin, setRedirectingToAdmin] = useState(false);

  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<OrderRecord | null>(null);

  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['my-orders', user?.id],
    enabled: Boolean(user),
    queryFn: async () => api.get('orders').json<{ orders: OrderRecord[] }>(),
  });

  const { data: meDetail } = useQuery({
    queryKey: ['auth-me-detail', user?.id],
    enabled: Boolean(user),
    queryFn: async () =>
      api.get('auth/me').json<{ user: { id: string; name: string; email: string; phone?: string | null } | null }>(),
  });

  const { data: addressesData, isLoading: loadingAddresses } = useQuery({
    queryKey: ['my-addresses', user?.id],
    enabled: Boolean(user),
    queryFn: async () => api.get('addresses').json<{ addresses: SavedAddressRecord[] }>(),
  });

  useEffect(() => {
    if (!user) {
      setName('');
      setEmail('');
      setPassword('');
      setMode('login');
    }
  }, [user]);

  useEffect(() => {
    if (meDetail?.user) {
      setProfileName(meDetail.user.name || '');
      setProfileEmail(meDetail.user.email || '');
      setProfilePhone(meDetail.user.phone || '');
    }
  }, [meDetail]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch('auth/profile', {
        json: { name: profileName, email: profileEmail, phone: profilePhone },
      });
      await fetchMe();
      queryClient.invalidateQueries({ queryKey: ['auth-me-detail'] });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(await extractApiError(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await api.post('addresses', {
        json: {
          fullName: addrFullName,
          phone: addrPhone,
          address: addrStreet,
          city: addrCity,
          state: addrState,
          pincode: addrPincode,
        },
      });
      setAddrFormOpen(false);
      setAddrFullName('');
      setAddrPhone('');
      setAddrStreet('');
      setAddrCity('');
      setAddrState('');
      setAddrPincode('');
      queryClient.invalidateQueries({ queryKey: ['my-addresses'] });
      toast.success('Address saved');
    } catch (err) {
      toast.error(await extractApiError(err, 'Failed to save address'));
    } finally {
      setSavingAddr(false);
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    try {
      await api.patch(`addresses/${id}/default`);
      queryClient.invalidateQueries({ queryKey: ['my-addresses'] });
      toast.success('Default address updated');
    } catch (err) {
      toast.error(await extractApiError(err, 'Unable to update default address'));
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.delete(`addresses/${id}`);
      queryClient.invalidateQueries({ queryKey: ['my-addresses'] });
      toast.success('Address removed');
    } catch (err) {
      toast.error(await extractApiError(err, 'Unable to remove address'));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('auth/change-password', {
        json: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(await extractApiError(err, 'Unable to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(email, password);
        if (loggedIn.role === 'admin') {
          setRedirectingToAdmin(true);
          toast.success(`Welcome back, ${loggedIn.name}`);
          await redirectToAdminDashboard();
          return;
        }
        toast.success(`Welcome back, ${loggedIn.name}`);
      } else {
        const created = await signup(name, email, password);
        toast.success(`Account created for ${created.name}`);
      }
      setName('');
      setEmail('');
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
    const cleanEmail = lookupEmail.trim().toLowerCase();
    if (!cleaned) return;
    setLookupLoading(true);
    try {
      const url = cleanEmail
        ? `orders/${encodeURIComponent(cleaned)}?email=${encodeURIComponent(cleanEmail)}`
        : `orders/${encodeURIComponent(cleaned)}`;
      const res = await api.get(url).json<{ order: OrderRecord }>();
      setLookupResult(res.order);
    } catch (err) {
      setLookupResult(null);
      toast.error(await extractApiError(err, 'Order not found'));
    } finally {
      setLookupLoading(false);
    }
  };

  if (redirectingToAdmin) {
    return (
      <main className="py-16">
        <Container size="narrow">
          <LoadingState label="Signing in to Admin Dashboard..." />
        </Container>
      </main>
    );
  }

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
                  {mode === 'login' ? 'Sign In to Drop-O-Shop' : 'Create Customer Account'}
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
                  onClick={() => {
                    setMode('login');
                    setPassword('');
                  }}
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
                  onClick={() => {
                    setMode('signup');
                    setPassword('');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-sv-accent text-sv-bg'
                      : 'text-sv-muted hover:text-sv-offwhite'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} autoComplete="off" className="space-y-4">
                {mode === 'signup' && (
                  <FormInput
                    label="Full Name"
                    name="account-signup-name"
                    autoComplete="off"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                  />
                )}
                <FormInput
                  label="Email Address"
                  name="account-auth-email"
                  type="email"
                  autoComplete="off"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                <FormInput
                  label="Password"
                  name="account-auth-password"
                  type="password"
                  autoComplete="new-password"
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
                  Enter your order number and checkout email to view order status.
                </p>
              </div>
              <form onSubmit={handleOrderLookup} className="space-y-2">
                <input
                  type="text"
                  value={lookupNumber}
                  onChange={(e) => setLookupNumber(e.target.value)}
                  placeholder="Order number (e.g. SV-104202)"
                  aria-label="Order number"
                  className="h-10 w-full rounded-xl bg-sv-bg/80 border border-sv-border-strong px-3 text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                />
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    placeholder="Checkout email address"
                    aria-label="Checkout email address"
                    className="h-10 flex-1 rounded-xl bg-sv-bg/80 border border-sv-border-strong px-3 text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                  />
                  <SecondaryButton type="submit" size="sm" disabled={lookupLoading}>
                    {lookupLoading ? 'Finding...' : 'Track'}
                  </SecondaryButton>
                </div>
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
  const savedAddresses = addressesData?.addresses || [];
  const paidOrdersCount = orders.filter((o) => o.paymentStatus === 'paid').length;
  const totalSpentPaise = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalPaise, 0);

  const overviewCards = [
    {
      id: 'orders' as const,
      label: 'Total Orders',
      value: String(orders.length),
      subtext:
        orders.length > 0
          ? `${paidOrdersCount} paid · ${formatPaiseToINR(totalSpentPaise)}`
          : 'No orders placed yet',
      icon: Package,
    },
    {
      id: 'addresses' as const,
      label: 'Saved Addresses',
      value: String(savedAddresses.length),
      subtext:
        savedAddresses.length > 0
          ? `${savedAddresses[0].city}, ${savedAddresses[0].state}`
          : 'Add a delivery address',
      icon: MapPin,
    },
    {
      id: 'profile' as const,
      label: 'Profile Details',
      value: profilePhone ? 'Complete' : 'Update',
      subtext: profilePhone ? profilePhone : 'Add phone for delivery alerts',
      icon: User,
    },
    {
      id: 'security' as const,
      label: 'Account Security',
      value: 'Active',
      subtext: 'Password & session protection',
      icon: KeyRound,
    },
  ];

  return (
    <main className="py-6 sm:py-10">
      <Container className="space-y-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-gradient-to-br from-sv-surface via-sv-surface to-sv-card/60 border border-sv-border-subtle p-6 sm:p-7 shadow-lg shadow-black/20">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sv-card text-sv-accent border border-sv-border-strong font-bold text-lg shadow-inner">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-sv-offwhite">
                  {user.name}
                </h1>
                <span className="inline-flex items-center rounded-full border border-sv-accent/30 bg-sv-accent/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-sv-accent">
                  {user.role} Account
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sv-muted">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user.role === 'admin' && (
              <AdminPrimaryButton
                size="sm"
                shape="pill"
                leftIcon={<ShieldCheck className="h-4 w-4" />}
                onClick={() => {
                  void redirectToAdminDashboard();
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
                queryClient.removeQueries({ queryKey: ['my-orders'] });
                queryClient.removeQueries({ queryKey: ['my-addresses'] });
                queryClient.removeQueries({ queryKey: ['auth-me-detail'] });
                toast('Signed out');
              }}
            >
              Sign Out
            </SecondaryButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {overviewCards.map((card) => {
            const Icon = card.icon;
            const active = accountTab === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setAccountTab(card.id)}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-sv-accent/70 bg-sv-card/80 ring-1 ring-sv-accent/30'
                    : 'border-sv-border-subtle bg-sv-surface hover:border-sv-border-strong hover:bg-sv-card/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-sv-muted group-hover:text-sv-offwhite transition-colors">
                    {card.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                      active
                        ? 'border-sv-accent/40 bg-sv-accent/15 text-sv-accent'
                        : 'border-sv-border-subtle bg-sv-bg/60 text-sv-muted group-hover:text-sv-offwhite'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-xl font-bold tabular-nums text-sv-offwhite">{card.value}</div>
                  <div className="mt-0.5 truncate text-[11px] text-sv-muted">{card.subtext}</div>
                </div>
              </button>
            );
          })}
        </div>

        <Tabs
          variant="underline"
          activeId={accountTab}
          onChange={(id) => setAccountTab(id as typeof accountTab)}
          items={[
            { id: 'orders', label: 'My Orders', count: orders.length },
            { id: 'profile', label: 'Profile' },
            { id: 'addresses', label: 'Saved Addresses', count: savedAddresses.length },
            { id: 'security', label: 'Security' },
          ]}
        />

        {accountTab === 'orders' && (
          <section className="space-y-4">
            {loadingOrders ? (
              <LoadingState label="Loading your order history..." />
            ) : orders.length === 0 ? (
              <SurfaceCard variant="surface" padding="lg" className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-sv-border-subtle bg-sv-card text-sv-accent">
                  <Package className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-sv-offwhite">No orders yet</h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-sv-muted">
                  Orders you place with Drop-O-Shop will appear here with live payment confirmation,
                  invoice totals, and courier tracking details.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <PrimaryButton size="md" shape="pill" onClick={() => navigate('/shop')}>
                    Start Shopping
                  </PrimaryButton>
                  <SecondaryButton size="md" onClick={() => navigate('/support')}>
                    Help Center
                  </SecondaryButton>
                </div>
              </SurfaceCard>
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
        )}

        {accountTab === 'profile' && (
          <SurfaceCard variant="surface" padding="lg" className="max-w-2xl space-y-5">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-sv-accent" />
              <h2 className="text-lg font-bold text-sv-offwhite">Profile Information</h2>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Full Name"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                />
                <FormInput
                  label="Phone Number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={14}
                  placeholder="e.g. 9876543210"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value.replace(/[^\d+\s-]/g, ''))}
                />
              </div>
              <FormInput
                label="Email Address"
                type="email"
                required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
              />
              <div className="flex justify-end pt-1">
                <PrimaryButton type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </PrimaryButton>
              </div>
            </form>
          </SurfaceCard>
        )}

        {accountTab === 'addresses' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-sv-accent" />
                <h2 className="text-lg font-bold text-sv-offwhite">Saved Delivery Addresses</h2>
              </div>
              <PrimaryButton
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => setAddrFormOpen((v) => !v)}
              >
                {addrFormOpen ? 'Cancel' : 'Add Address'}
              </PrimaryButton>
            </div>

            {addrFormOpen && (
              <SurfaceCard variant="surface" padding="lg" className="space-y-4">
                <form onSubmit={handleAddAddress} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      label="Full Name"
                      required
                      placeholder="Enter recipient name"
                      value={addrFullName}
                      onChange={(e) => setAddrFullName(e.target.value)}
                    />
                    <FormInput
                      label="Phone Number"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      required
                      placeholder="10-digit mobile number"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value.replace(/[^\d+\s-]/g, ''))}
                    />
                  </div>
                  <FormInput
                    label="Street Address"
                    required
                    placeholder="House / Flat No., Building, Street, Area"
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormInput
                      label="City"
                      required
                      placeholder="e.g. Mumbai"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                    />
                    <FormSelect
                      label="State"
                      required
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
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
                      maxLength={6}
                      required
                      placeholder="6-digit pincode"
                      value={addrPincode}
                      onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    />
                  </div>
                  <div className="flex justify-end">
                    <PrimaryButton type="submit" disabled={savingAddr}>
                      {savingAddr ? 'Saving...' : 'Save Address'}
                    </PrimaryButton>
                  </div>
                </form>
              </SurfaceCard>
            )}

            {loadingAddresses ? (
              <LoadingState label="Loading saved addresses..." />
            ) : savedAddresses.length === 0 ? (
              <EmptyState
                icon={<MapPin className="h-5 w-5" />}
                title="No saved addresses"
                description="Save a delivery address for faster checkout."
                actionLabel="Add Address"
                onAction={() => setAddrFormOpen(true)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedAddresses.map((addr, idx) => (
                  <SurfaceCard key={addr.id} variant="surface" padding="md" className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-sv-offwhite">{addr.fullName}</p>
                          {idx === 0 && <StatusBadge label="Default" tone="accent" />}
                        </div>
                        <p className="text-xs text-sv-muted mt-0.5">{addr.phone}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {idx !== 0 && (
                          <SecondaryButton
                            size="sm"
                            leftIcon={<Star className="h-3 w-3" />}
                            onClick={() => handleSetDefaultAddress(addr.id)}
                          >
                            Set Default
                          </SecondaryButton>
                        )}
                        <button
                          type="button"
                          aria-label="Delete address"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sv-border-subtle text-sv-muted hover:text-red-300 hover:border-red-400/50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-sv-muted">
                      {addr.address}, {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </SurfaceCard>
                ))}
              </div>
            )}
          </section>
        )}

        {accountTab === 'security' && (
          <SurfaceCard variant="surface" padding="lg" className="max-w-xl space-y-5">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-sv-accent" />
              <h2 className="text-lg font-bold text-sv-offwhite">Change Password</h2>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <FormInput
                label="Current Password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <FormInput
                label="New Password"
                type="password"
                minLength={8}
                required
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <FormInput
                label="Confirm New Password"
                type="password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <div className="flex justify-end pt-1">
                <PrimaryButton type="submit" disabled={savingPassword}>
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </PrimaryButton>
              </div>
            </form>
          </SurfaceCard>
        )}
      </Container>
    </main>
  );
}
