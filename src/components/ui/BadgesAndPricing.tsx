import React from 'react';
import { Heart, Star } from 'lucide-react';
import { cn } from '../../lib/cn';
import { calculateDiscountPercent, formatPaiseToINR } from '../../lib/money';
import { IconButton } from './Buttons';

export interface DiscountBadgeProps {
  percent: number;
  className?: string;
}

export function DiscountBadge({ percent, className }: DiscountBadgeProps) {
  if (percent <= 0) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-sv-accent text-sv-bg',
        'px-2 py-0.5 text-[11px] font-bold leading-none tabular-nums whitespace-nowrap shrink-0',
        className
      )}
    >
      -{percent}%
    </span>
  );
}

export interface StatusBadgeProps {
  label: string;
  tone?: 'accent' | 'elevated' | 'muted' | 'danger';
  className?: string;
}

export function StatusBadge({
  label,
  tone = 'muted',
  className,
}: StatusBadgeProps) {
  const toneClasses = {
    accent: 'bg-sv-accent text-sv-bg border border-sv-accent',
    elevated: 'bg-sv-card text-sv-offwhite border border-sv-border-strong',
    muted: 'bg-sv-surface text-sv-muted border border-sv-border-subtle',
    danger: 'bg-red-500/15 text-red-300 border border-red-400/30',
  }[tone];

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-none capitalize whitespace-nowrap shrink-0',
        toneClasses,
        className
      )}
    >
      {label}
    </span>
  );
}

export interface PriceDisplayProps {
  pricePaise: number;
  mrpPaise?: number;
  showDiscountBadge?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PriceDisplay({
  pricePaise,
  mrpPaise,
  showDiscountBadge = true,
  size = 'md',
  className,
}: PriceDisplayProps) {
  const discount = mrpPaise ? calculateDiscountPercent(mrpPaise, pricePaise) : 0;

  const priceSizes = {
    sm: 'text-sm font-bold',
    md: 'text-base font-bold',
    lg: 'text-2xl font-bold',
  }[size];

  const mrpSizes = {
    sm: 'text-xs',
    md: 'text-xs',
    lg: 'text-sm',
  }[size];

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className={cn('text-sv-offwhite tabular-nums tracking-tight', priceSizes)}>
        {formatPaiseToINR(pricePaise)}
      </span>
      {mrpPaise && mrpPaise > pricePaise && (
        <span className={cn('text-sv-muted line-through tabular-nums', mrpSizes)}>
          {formatPaiseToINR(mrpPaise)}
        </span>
      )}
      {showDiscountBadge && discount > 0 && <DiscountBadge percent={discount} />}
    </div>
  );
}

export interface ProductRatingProps {
  rating: number;
  reviewCount?: number;
  showReviewsLabel?: boolean;
  className?: string;
}

export function ProductRating({
  rating,
  reviewCount,
  showReviewsLabel = false,
  className,
}: ProductRatingProps) {
  return (
    <div className={cn('inline-flex items-center gap-1.5 text-xs', className)}>
      <Star
        className="h-3.5 w-3.5 fill-sv-accent text-sv-accent shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="font-semibold text-sv-offwhite tabular-nums">
        {rating.toFixed(1)}
      </span>
      {typeof reviewCount === 'number' && (
        <span className="text-sv-muted tabular-nums">
          ({reviewCount}{showReviewsLabel ? ' Reviews' : ''})
        </span>
      )}
    </div>
  );
}

export interface WishlistButtonProps {
  active?: boolean;
  onToggle?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: 'sm' | 'md';
  className?: string;
  productName?: string;
}

export function WishlistButton({
  active = false,
  onToggle,
  size = 'sm',
  className,
  productName,
}: WishlistButtonProps) {
  const label = active
    ? `Remove ${productName || 'item'} from wishlist`
    : `Add ${productName || 'item'} to wishlist`;

  return (
    <IconButton
      variant="surface"
      size={size}
      shape="circle"
      active={active}
      label={label}
      aria-pressed={active}
      onClick={onToggle}
      className={cn(
        'backdrop-blur-xs',
        active ? 'text-sv-accent' : 'text-sv-offwhite/90 hover:text-sv-accent',
        className
      )}
    >
      <Heart
        className={cn('h-4 w-4 transition-colors', active && 'fill-sv-accent text-sv-accent')}
        strokeWidth={1.75}
      />
    </IconButton>
  );
}
