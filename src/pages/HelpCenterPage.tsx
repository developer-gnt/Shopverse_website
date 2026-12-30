import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  Mail,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Send,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Container } from '../components/layout/Container';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Breadcrumbs, FormInput, FormSelect } from '../components/ui/Controls';
import { LoadingState, SurfaceCard } from '../components/ui/SurfaceAndStates';
import { api, extractApiError } from '../lib/api';
import { cn } from '../lib/cn';
import { formatPaiseToINR } from '../lib/money';
import { useAuthStore } from '../store/useAuthStore';

interface SupportInfoResponse {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  businessAddress: string;
  supportHours: string;
  shipping: {
    freeShippingThresholdPaise: number;
    flatRatePaise: number;
    estimatedDays: string;
    activeZonesCount: number;
  };
  returns: {
    returnWindowDays: number;
    policySummary: string;
  };
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
}

const SUPPORT_TOPICS = [
  'Order & Delivery',
  'Returns & Refunds',
  'Payment & Billing',
  'Product Inquiry',
  'Account & Technical',
];

export function HelpCenterPage() {
  const navigate = useNavigate();
  const authUser = useAuthStore((s) => s.user);

  const { data: supportInfo, isLoading } = useQuery({
    queryKey: ['support-info'],
    queryFn: () => api.get('support/info').json<SupportInfoResponse>(),
  });

  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-shipping');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [category, setCategory] = useState(SUPPORT_TOPICS[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (authUser) {
      setName((prev) => prev || authUser.name);
      setEmail((prev) => prev || authUser.email);
    }
  }, [authUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api
        .post('support/tickets', {
          json: { name, email, orderNumber, category, subject, message },
        })
        .json<{ ok: boolean; ticketId: string }>();

      setSubmittedTicketId(res.ticketId);
      setSubject('');
      setMessage('');
      setOrderNumber('');
      toast.success(`Support request ${res.ticketId} submitted`);
    } catch (err) {
      toast.error(await extractApiError(err, 'Unable to submit support request'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Help Center' }]} />

        {/* Hero / Header Card */}
        <SurfaceCard variant="surface" padding="lg" className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sv-card px-3 py-1 text-xs font-medium text-sv-accent border border-sv-border-subtle">
                <Headphones className="h-3.5 w-3.5" />
                <span>{supportInfo?.storeName || 'Drop-O-Shop'} Support</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-sv-offwhite">Help Center</h1>
              <p className="text-sm sm:text-base leading-relaxed text-sv-muted">
                Need assistance with an order, shipping, returns, or product specifications? Check
                our live store policies below or send a request directly to our support team.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SecondaryButton onClick={() => navigate('/account')}>Track an Order</SecondaryButton>
              <PrimaryButton onClick={() => navigate('/shop')}>Continue Shopping</PrimaryButton>
            </div>
          </div>

          {supportInfo && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-sv-border-subtle">
              <a
                href={`mailto:${supportInfo.supportEmail}`}
                className="flex items-center gap-3 rounded-xl bg-sv-card/60 border border-sv-border-subtle p-3.5 hover:border-sv-accent/40 transition-colors"
              >
                <Mail className="h-4 w-4 text-sv-accent shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-sv-muted">Email</p>
                  <p className="truncate text-xs font-medium text-sv-offwhite">
                    {supportInfo.supportEmail}
                  </p>
                </div>
              </a>

              <a
                href={`tel:${supportInfo.supportPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 rounded-xl bg-sv-card/60 border border-sv-border-subtle p-3.5 hover:border-sv-accent/40 transition-colors"
              >
                <Phone className="h-4 w-4 text-sv-accent shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-sv-muted">Phone</p>
                  <p className="truncate text-xs font-medium text-sv-offwhite">
                    {supportInfo.supportPhone}
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-3 rounded-xl bg-sv-card/60 border border-sv-border-subtle p-3.5">
                <Clock className="h-4 w-4 text-sv-accent shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-sv-muted">Hours</p>
                  <p className="truncate text-xs font-medium text-sv-offwhite">
                    {supportInfo.supportHours}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-sv-card/60 border border-sv-border-subtle p-3.5">
                <MapPin className="h-4 w-4 text-sv-accent shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-sv-muted">Office</p>
                  <p className="truncate text-xs font-medium text-sv-offwhite" title={supportInfo.businessAddress}>
                    {supportInfo.businessAddress}
                  </p>
                </div>
              </div>
            </div>
          )}
        </SurfaceCard>

        {isLoading && !supportInfo ? (
          <LoadingState label="Loading support policies..." />
        ) : (
          <>
            {/* Quick Policy Cards */}
            {supportInfo && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SurfaceCard variant="surface" padding="md" className="space-y-2">
                  <div className="flex items-center gap-2 text-sv-accent">
                    <Truck className="h-4 w-4" />
                    <h2 className="text-sm font-semibold text-sv-offwhite">Shipping &amp; Delivery</h2>
                  </div>
                  <p className="text-xs leading-relaxed text-sv-muted">
                    Estimated delivery in <span className="text-sv-offwhite font-medium">{supportInfo.shipping.estimatedDays}</span>.
                    Free shipping on orders above{' '}
                    <span className="text-sv-offwhite font-medium">
                      {formatPaiseToINR(supportInfo.shipping.freeShippingThresholdPaise)}
                    </span>{' '}
                    (otherwise {formatPaiseToINR(supportInfo.shipping.flatRatePaise)}).
                  </p>
                </SurfaceCard>

                <SurfaceCard variant="surface" padding="md" className="space-y-2">
                  <div className="flex items-center gap-2 text-sv-accent">
                    <RotateCcw className="h-4 w-4" />
                    <h2 className="text-sm font-semibold text-sv-offwhite">
                      {supportInfo.returns.returnWindowDays}-Day Easy Returns
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed text-sv-muted">
                    {supportInfo.returns.policySummary}
                  </p>
                </SurfaceCard>

                <SurfaceCard variant="surface" padding="md" className="space-y-2">
                  <div className="flex items-center gap-2 text-sv-accent">
                    <Package className="h-4 w-4" />
                    <h2 className="text-sm font-semibold text-sv-offwhite">Live Order Status</h2>
                  </div>
                  <p className="text-xs leading-relaxed text-sv-muted">
                    View real-time order confirmation, courier AWB, and delivery milestones in{' '}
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
              </div>
            )}

            {/* FAQs & Contact Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* FAQs */}
              <SurfaceCard variant="surface" padding="lg" className="lg:col-span-5 space-y-4">
                <h2 className="text-lg font-bold text-sv-offwhite">Frequently Asked Questions</h2>
                <div className="space-y-2.5">
                  {(supportInfo?.faqs ?? []).map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="rounded-xl border border-sv-border-subtle bg-sv-card/50 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-medium text-sv-offwhite hover:bg-sv-card transition-colors cursor-pointer"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 shrink-0 text-sv-muted transition-transform duration-150',
                              isOpen && 'rotate-180 text-sv-accent'
                            )}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-3.5 text-xs leading-relaxed text-sv-muted border-t border-sv-border-subtle/60 pt-2.5">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </SurfaceCard>

              {/* Contact Support Form */}
              <SurfaceCard variant="surface" padding="lg" className="lg:col-span-7 space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-sv-offwhite">Send a Support Request</h2>
                  <p className="text-xs text-sv-muted">
                    Our team responds during {supportInfo?.supportHours || 'business hours'}.
                  </p>
                </div>

                {submittedTicketId && (
                  <div className="flex items-start gap-3 rounded-xl border border-sv-accent/40 bg-sv-card p-3.5 text-xs text-sv-offwhite">
                    <CheckCircle2 className="h-4 w-4 text-sv-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Ticket {submittedTicketId} received</p>
                      <p className="text-sv-muted mt-0.5">
                        We&apos;ve logged your request and will get back to you at {email || 'your email'}.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      label="Full Name"
                      required
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <FormInput
                      label="Email Address"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormSelect
                      label="Topic"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {SUPPORT_TOPICS.map((topic) => (
                        <option key={topic} value={topic} className="bg-sv-bg text-sv-offwhite">
                          {topic}
                        </option>
                      ))}
                    </FormSelect>
                    <FormInput
                      label="Order Number"
                      placeholder="e.g. SV-104201 (optional)"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                    />
                  </div>

                  <FormInput
                    label="Subject"
                    required
                    placeholder="Brief summary of your request"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="support-message"
                      className="text-xs font-medium text-sv-muted flex items-center gap-1"
                    >
                      <span>Message</span>
                      <span className="text-sv-accent" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="support-message"
                      rows={4}
                      required
                      minLength={10}
                      placeholder="Describe your question or issue in detail..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl bg-sv-bg/80 p-3.5 text-sm text-sv-offwhite placeholder:text-sv-muted/50 border border-sv-border-strong hover:border-sv-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-sv-accent/70 focus:border-sv-accent"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <PrimaryButton
                      type="submit"
                      disabled={submitting}
                      rightIcon={<Send className="h-3.5 w-3.5" />}
                    >
                      {submitting ? 'Submitting...' : 'Submit Request'}
                    </PrimaryButton>
                  </div>
                </form>
              </SurfaceCard>
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
