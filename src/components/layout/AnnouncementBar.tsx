import React from 'react';
import { X } from 'lucide-react';
import { Container } from './Container';

export interface AnnouncementBarProps {
  message?: string;
  onDismiss?: () => void;
}

export function AnnouncementBar({
  message = 'Free delivery across India on orders above ₹999 · Prepaid Razorpay Checkout',
  onDismiss,
}: AnnouncementBarProps) {
  return (
    <div className="bg-sv-surface border-b border-sv-border-subtle text-xs text-sv-muted">
      <Container className="flex min-h-8 items-center justify-between gap-3 py-1.5">
        <p className="truncate text-center flex-1">{message}</p>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss announcement"
            className="text-sv-muted hover:text-sv-offwhite transition-colors p-0.5 cursor-pointer shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </Container>
    </div>
  );
}
