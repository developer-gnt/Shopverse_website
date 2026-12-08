import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface CheckoutProgressProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { step: 1 as const, label: 'Address' },
  { step: 2 as const, label: 'Payment' },
  { step: 3 as const, label: 'Confirm' },
];

export function CheckoutProgress({ currentStep }: CheckoutProgressProps) {
  return (
    <nav aria-label="Checkout progress" className="mx-auto max-w-xl py-2">
      <ol className="flex items-center justify-between gap-2">
        {STEPS.map((item, index) => {
          const isCompleted = currentStep > item.step;
          const isCurrent = currentStep === item.step;

          return (
            <React.Fragment key={item.step}>
              <li className="flex flex-col items-center gap-1.5 shrink-0">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors',
                    isCurrent || isCompleted
                      ? 'bg-sv-accent text-sv-bg'
                      : 'bg-sv-card text-sv-muted border border-sv-border-strong'
                  )}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isCompleted ? <Check className="h-4 w-4" strokeWidth={2.5} /> : item.step}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium',
                    isCurrent || isCompleted ? 'text-sv-offwhite' : 'text-sv-muted'
                  )}
                >
                  {item.label}
                </span>
              </li>

              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'h-px flex-1 -mt-5 transition-colors',
                    currentStep > item.step ? 'bg-sv-accent/70' : 'bg-sv-border-strong'
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
