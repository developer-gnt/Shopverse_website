import React, { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { api, extractApiError } from '../../lib/api';
import { PromoRecord } from '../../shared/contracts';
import { useShopStore } from '../../store/useStore';
import { PrimaryButton } from '../ui/Buttons';

export interface PromoCodeFormProps {
  subtotalPaise: number;
}

export function PromoCodeForm({ subtotalPaise }: PromoCodeFormProps) {
  const appliedPromo = useShopStore((s) => s.appliedPromo);
  const setAppliedPromo = useShopStore((s) => s.setAppliedPromo);

  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim().toUpperCase();
    if (!trimmed) {
      setErrorMsg('Please enter a promo code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api
        .post('cart/promo', { json: { code: trimmed, subtotalPaise } })
        .json<{ promo: PromoRecord }>();
      setAppliedPromo(res.promo);
      setErrorMsg('');
      setCodeInput('');
      toast.success(`Promo code ${res.promo.code} applied`);
    } catch (err) {
      const msg = await extractApiError(err, 'Invalid or expired promo code');
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-sv-surface border border-sv-border-subtle p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-sv-offwhite">Have a Promo Code?</h3>
        {appliedPromo && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sv-accent px-2.5 py-0.5 text-xs font-bold text-sv-bg">
            <span>{appliedPromo.code}</span>
            <button
              type="button"
              onClick={() => setAppliedPromo(null)}
              aria-label="Remove promo code"
              className="hover:opacity-70 cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={codeInput}
          onChange={(e) => {
            setCodeInput(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          placeholder="Enter code (e.g. SAVE10, WELCOME15)"
          aria-label="Promo code"
          className="h-10 flex-1 rounded-xl bg-sv-bg/80 border border-sv-border-strong px-3.5 text-sm text-sv-offwhite placeholder:text-sv-muted/50 focus:outline-none focus:ring-2 focus:ring-sv-accent"
        />
        <PrimaryButton
          type="submit"
          size="md"
          shape="rounded"
          disabled={submitting}
          className="sm:px-6"
        >
          {submitting ? 'Checking...' : 'Apply'}
        </PrimaryButton>
      </form>

      {errorMsg && (
        <p className="text-xs text-red-300" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
