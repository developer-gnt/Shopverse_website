import React from 'react';
import { cn } from '../../lib/cn';

export interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function BrandLogo({
  className,
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const iconClass = size === 'sm' ? 'h-6 w-8' : 'h-7 w-9';
  const textClass =
    size === 'sm'
      ? 'text-sm sm:text-base font-extrabold tracking-tight'
      : 'text-base sm:text-lg font-extrabold tracking-tight';

  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <svg
        viewBox="0 0 44 32"
        fill="none"
        aria-hidden="true"
        className={cn(iconClass, 'shrink-0')}
      >
        {/* Speed motion bars */}
        <rect x="3" y="8" width="6" height="2.6" rx="1.3" fill="#EAEDE5" />
        <rect x="0.5" y="14.7" width="8.5" height="2.6" rx="1.3" fill="#D9E4A0" />
        <rect x="3" y="21.4" width="6" height="2.6" rx="1.3" fill="#EAEDE5" />
        {/* Parcel body */}
        <rect x="11" y="3" width="30" height="26" rx="6" fill="#EAEDE5" />
        {/* Downward drop arrow */}
        <path
          d="M26 10.5V21M26 21L21.2 16.2M26 21L30.8 16.2"
          stroke="#151D1B"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span className={cn(textClass, 'text-sv-offwhite uppercase leading-none')}>
          DROP-<span className="text-sv-accent">O</span>-SHOP
        </span>
      )}
    </span>
  );
}
