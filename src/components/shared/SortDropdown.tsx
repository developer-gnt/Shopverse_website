import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export type SortOptionValue = 'popular' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

export interface SortDropdownProps {
  value: SortOptionValue;
  onChange: (value: SortOptionValue) => void;
  className?: string;
}

const SORT_OPTIONS: Array<{ value: SortOptionValue; label: string }> = [
  { value: 'popular', label: 'Popular' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

export function SortDropdown({ value, onChange, className }: SortDropdownProps) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <span className="hidden sm:inline text-xs text-sv-muted whitespace-nowrap">Sort by:</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as SortOptionValue)}
          aria-label="Sort products"
          className="h-9 appearance-none rounded-xl bg-sv-surface border border-sv-border-strong pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs font-medium text-sv-offwhite focus:outline-none focus:ring-2 focus:ring-sv-accent cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-sv-surface text-sv-offwhite">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2 sm:right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sv-muted"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
