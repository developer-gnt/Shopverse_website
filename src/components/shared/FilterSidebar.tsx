import React from 'react';
import { Star, X } from 'lucide-react';
import { formatPaiseToINR } from '../../lib/money';
import { cn } from '../../lib/cn';

export interface FilterOption {
  label: string;
  value: string;
  count: number;
}

export interface ProductFilterState {
  categories: string[];
  subcategories: string[];
  brands: string[];
  maxPricePaise: number;
  minRating: number;
  inStockOnly: boolean;
}

export interface FilterSidebarProps {
  filters: ProductFilterState;
  subcategoryOptions: FilterOption[];
  brandOptions: FilterOption[];
  inStockCount: number;
  minCatalogPricePaise: number;
  maxCatalogPricePaise: number;
  priceStepPaise?: number;
  onChange: (next: ProductFilterState) => void;
  onClearAll: () => void;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

export function FilterSidebar({
  filters,
  subcategoryOptions,
  brandOptions,
  inStockCount,
  minCatalogPricePaise,
  maxCatalogPricePaise,
  priceStepPaise = 50000,
  onChange,
  onClearAll,
  isDrawer = false,
  onCloseDrawer,
}: FilterSidebarProps) {
  const toggleArrayValue = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((item) => item !== val) : [...arr, val];

  return (
    <aside
      aria-label="Product filters"
      className={cn(
        'rounded-2xl bg-sv-surface border border-sv-border-subtle p-5 space-y-6',
        isDrawer && 'h-full overflow-y-auto rounded-none border-0'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sv-border-subtle pb-3.5">
        <h2 className="text-base font-bold text-sv-offwhite">Filters</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium text-sv-muted hover:text-sv-accent transition-colors cursor-pointer"
          >
            Clear All
          </button>
          {isDrawer && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close filters"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sv-card text-sv-offwhite cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category / Subcategory */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-sv-offwhite tracking-wide">Category</h3>
        <div className="space-y-2">
          {subcategoryOptions.map((opt) => {
            const checked = filters.subcategories.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex items-center justify-between gap-2 text-xs text-sv-muted hover:text-sv-offwhite cursor-pointer select-none"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        subcategories: toggleArrayValue(filters.subcategories, opt.value),
                      })
                    }
                    className="h-4 w-4 rounded border-sv-border-strong bg-sv-bg accent-[#D9E4A0] cursor-pointer"
                  />
                  <span className={cn('truncate', checked && 'text-sv-offwhite font-medium')}>
                    {opt.label}
                  </span>
                </span>
                <span className="tabular-nums text-sv-muted/80 shrink-0">({opt.count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-sv-offwhite tracking-wide">Price Range</h3>
          <span className="text-xs font-semibold text-sv-accent tabular-nums">
            Up to {formatPaiseToINR(Math.min(Math.max(filters.maxPricePaise, minCatalogPricePaise), maxCatalogPricePaise))}
          </span>
        </div>
        <input
          type="range"
          min={minCatalogPricePaise}
          max={maxCatalogPricePaise}
          step={priceStepPaise}
          disabled={maxCatalogPricePaise <= minCatalogPricePaise}
          value={Math.min(Math.max(filters.maxPricePaise, minCatalogPricePaise), maxCatalogPricePaise)}
          onChange={(e) =>
            onChange({
              ...filters,
              maxPricePaise: Number(e.target.value),
            })
          }
          aria-label="Maximum price filter"
          className="w-full accent-[#D9E4A0] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent/60 rounded-full"
        />
        <div className="flex items-center justify-between text-[11px] text-sv-muted tabular-nums">
          <span>{formatPaiseToINR(minCatalogPricePaise)}</span>
          <span>{formatPaiseToINR(maxCatalogPricePaise)}</span>
        </div>
      </div>

      {/* Brand */}
      <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
        <h3 className="text-xs font-semibold text-sv-offwhite tracking-wide">Brand</h3>
        <div className="space-y-2">
          {brandOptions.map((opt) => {
            const checked = filters.brands.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex items-center justify-between gap-2 text-xs text-sv-muted hover:text-sv-offwhite cursor-pointer select-none"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        brands: toggleArrayValue(filters.brands, opt.value),
                      })
                    }
                    className="h-4 w-4 rounded border-sv-border-strong bg-sv-bg accent-[#D9E4A0] cursor-pointer"
                  />
                  <span className={cn('truncate', checked && 'text-sv-offwhite font-medium')}>
                    {opt.label}
                  </span>
                </span>
                <span className="tabular-nums text-sv-muted/80 shrink-0">({opt.count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
        <h3 className="text-xs font-semibold text-sv-offwhite tracking-wide">Rating</h3>
        <div className="space-y-1.5">
          {[4, 3, 2].map((stars) => {
            const active = filters.minRating === stars;
            return (
              <button
                key={stars}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minRating: active ? 0 : stars,
                  })
                }
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors cursor-pointer',
                  active
                    ? 'bg-sv-card text-sv-accent font-semibold'
                    : 'text-sv-muted hover:bg-sv-card/60 hover:text-sv-offwhite'
                )}
              >
                <span className="inline-flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={cn(
                        'h-3.5 w-3.5',
                        idx < stars ? 'fill-sv-accent text-sv-accent' : 'text-sv-muted/35'
                      )}
                      strokeWidth={1.5}
                    />
                  ))}
                  <span className="ml-1">&amp; Up</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="space-y-3 pt-4 border-t border-sv-border-subtle">
        <h3 className="text-xs font-semibold text-sv-offwhite tracking-wide">Availability</h3>
        <label className="flex items-center justify-between gap-2 text-xs text-sv-muted hover:text-sv-offwhite cursor-pointer select-none">
          <span className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) =>
                onChange({
                  ...filters,
                  inStockOnly: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-sv-border-strong bg-sv-bg accent-[#D9E4A0] cursor-pointer"
            />
            <span className={cn(filters.inStockOnly && 'text-sv-offwhite font-medium')}>
              In Stock Only
            </span>
          </span>
          <span className="tabular-nums text-sv-muted/80">({inStockCount})</span>
        </label>
      </div>
    </aside>
  );
}
