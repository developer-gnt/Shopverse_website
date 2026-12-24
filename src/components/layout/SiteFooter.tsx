import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '../ui/BrandLogo';
import { PrimaryButton } from '../ui/Buttons';
import { api, extractApiError } from '../../lib/api';
import { Container } from './Container';

const SHOP_LINKS = [
  { label: 'All Products', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Trending Deals', to: '/trending' },
  { label: 'Electronics & Gadgets', to: '/categories/electronics-gadgets' },
  { label: 'Fashion, Bags & Travel', to: '/categories/fashion-bags-travel' },
  { label: 'Home & Kitchen', to: '/categories/home-kitchen' },
];

const SUPPORT_LINKS = [
  { label: 'My Account', to: '/account' },
  { label: 'Shopping Cart', to: '/cart' },
  { label: 'Track Order', to: '/account' },
  { label: 'Help Center', to: '/support' },
  { label: 'Shipping Policy', to: '/shipping' },
  { label: 'Returns & Refunds', to: '/returns' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Service', to: '/terms' },
];

const PAYMENT_METHODS = ['UPI', 'Cards', 'Net Banking'];

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribing(true);
    try {
      const res = await api
        .post('support/newsletter', { json: { email: trimmed } })
        .json<{ message?: string }>();
      toast.success(res.message || 'Subscribed to updates and curated offers');
      setEmail('');
    } catch (err) {
      toast.error(await extractApiError(err, 'Unable to subscribe right now'));
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="border-t border-sv-border-subtle bg-sv-surface/40 text-sv-muted">
      <Container className="py-10 sm:py-12 xl:py-14">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-12 lg:gap-6 xl:gap-8">
          {/* Brand & Newsletter Column */}
          <div className="col-span-2 lg:col-span-4 space-y-5 min-w-0">
            <div className="space-y-3">
              <Link
                to="/"
                aria-label="Drop-O-Shop Home"
                className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent rounded-lg"
              >
                <BrandLogo size="md" />
              </Link>
              <p className="max-w-sm text-xs sm:text-[13px] leading-relaxed text-sv-muted">
                Curated multi-category storefront across electronics, fashion, home, beauty, sports, and everyday essentials.
              </p>
            </div>

            <div className="space-y-2.5 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-sv-offwhite">
                Stay Updated
              </p>
              <form onSubmit={handleSubscribe} className="flex items-center gap-2 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sv-muted/70"
                    strokeWidth={1.75}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address for updates"
                    className="h-10 w-full min-w-0 rounded-xl bg-sv-bg border border-sv-border-strong pl-9 pr-3 text-xs sm:text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                  />
                </div>
                <PrimaryButton
                  type="submit"
                  size="sm"
                  shape="rounded"
                  disabled={subscribing}
                  className="h-10 px-3.5 sm:px-4"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  {subscribing ? 'Saving...' : 'Join'}
                </PrimaryButton>
              </form>
            </div>
          </div>

          {/* Shop Links */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sv-offwhite">
              Shop
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sv-muted hover:text-sv-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care Links */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sv-offwhite">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sv-muted hover:text-sv-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Store */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sv-offwhite">
              Company
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sv-muted hover:text-sv-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Fulfillment Info */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sv-offwhite">
              Assistance
            </h3>
            <div className="space-y-2.5 text-xs sm:text-[13px]">
              <div>
                <p className="text-sv-muted/80 text-[11px]">Support Desk</p>
                <a
                  href="mailto:support@shopverse.store"
                  className="font-medium text-sv-offwhite hover:text-sv-accent transition-colors break-words"
                >
                  support@shopverse.store
                </a>
              </div>
              <div>
                <p className="text-sv-muted/80 text-[11px]">Service Hours</p>
                <p className="text-sv-muted">Monâ€“Sat, 9 AM â€“ 7 PM IST</p>
              </div>
              <div>
                <p className="text-sv-muted/80 text-[11px]">Fulfillment</p>
                <p className="text-sv-muted">Pan-India · Prepaid Only</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Payment Bar */}
        <div className="mt-10 flex flex-col gap-4 border-t border-sv-border-subtle pt-6 text-xs text-sv-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ShopVerse. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sv-muted mr-1">
              <ShieldCheck className="h-4 w-4 text-sv-accent shrink-0" />
              <span>Secured by Razorpay</span>
            </span>
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="rounded-lg bg-sv-bg border border-sv-border-subtle px-2.5 py-1 text-[11px] font-medium text-sv-offwhite/90"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
