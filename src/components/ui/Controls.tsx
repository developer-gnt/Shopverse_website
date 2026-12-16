import React from 'react';
import { Link } from 'react-router';
import { ChevronDown, ChevronRight, Eye, EyeOff, Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (nextValue: number) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantitySelector({
  value,
  min = 1,
  max = 99,
  onChange,
  size = 'md',
  className,
}: QuantitySelectorProps) {
  const heightClass = size === 'sm' ? 'h-8' : 'h-10';
  const btnWidth = size === 'sm' ? 'w-8' : 'w-9';

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-xl border border-sv-border-strong bg-sv-surface text-sv-offwhite overflow-hidden',
        heightClass,
        className
      )}
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          'inline-flex h-full items-center justify-center text-sv-muted hover:text-sv-offwhite hover:bg-sv-card transition-colors',
          'disabled:opacity-35 disabled:pointer-events-none cursor-pointer',
          btnWidth
        )}
      >
        <Minus className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
      <span
        className="min-w-8 px-2 text-center text-sm font-semibold tabular-nums select-none"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          'inline-flex h-full items-center justify-center text-sv-muted hover:text-sv-offwhite hover:bg-sv-card transition-colors',
          'disabled:opacity-35 disabled:pointer-events-none cursor-pointer',
          btnWidth
        )}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'underline';
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = 'pill',
  className,
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <div
        className={cn(
          'flex w-full max-w-full items-center gap-5 sm:gap-6 border-b border-sv-border-subtle overflow-x-auto no-scrollbar',
          className
        )}
        role="tablist"
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={cn(
                'relative pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                'focus-visible:outline-none focus-visible:text-sv-accent',
                isActive
                  ? 'text-sv-offwhite'
                  : 'text-sv-muted hover:text-sv-offwhite'
              )}
            >
              <span>
                {item.label}
                {typeof item.count === 'number' ? ` (${item.count})` : ''}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-sv-accent rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn('flex w-full max-w-full items-center gap-2 overflow-x-auto no-scrollbar py-0.5', className)}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent',
              isActive
                ? 'bg-sv-accent text-sv-bg'
                : 'bg-sv-surface text-sv-muted border border-sv-border-subtle hover:text-sv-offwhite hover:border-sv-border-strong'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center flex-wrap gap-1.5 text-xs', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-sv-muted/70 shrink-0" aria-hidden="true" />
            )}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-sv-muted hover:text-sv-offwhite transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  'whitespace-nowrap',
                  isLast ? 'text-sv-offwhite font-medium' : 'text-sv-muted'
                )}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, id, className, containerClassName, required, type, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const isPassword = type === 'password';
    const [showPassword, setShowPassword] = React.useState(false);

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-sv-muted flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-sv-accent" aria-hidden="true">*</span>}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isPassword ? (showPassword ? 'text' : 'password') : type}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-11 w-full rounded-xl bg-sv-bg/80 px-3.5 text-sm text-sv-offwhite placeholder:text-sv-muted/50',
              isPassword && 'pr-10',
              'border transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-sv-accent/70 focus:border-sv-accent',
              error
                ? 'border-red-400/70 focus:ring-red-400/50 focus:border-red-400'
                : 'border-sv-border-strong hover:border-sv-muted/50',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-sv-muted hover:text-sv-offwhite transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error ? (
          <p className="text-xs text-red-300" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-sv-muted/80">{hint}</p>
        ) : null}
      </div>
    );
  }
);
FormInput.displayName = 'FormInput';

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, error, hint, id, className, containerClassName, required, children, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        <label
          htmlFor={selectId}
          className="text-xs font-medium text-sv-muted flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-sv-accent" aria-hidden="true">*</span>}
        </label>
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-11 w-full appearance-none rounded-xl bg-sv-bg/80 pl-3.5 pr-9 text-sm text-sv-offwhite',
              'border transition-colors duration-150 cursor-pointer',
              'focus:outline-none focus:ring-2 focus:ring-sv-accent/70 focus:border-sv-accent',
              error
                ? 'border-red-400/70 focus:ring-red-400/50 focus:border-red-400'
                : 'border-sv-border-strong hover:border-sv-muted/50',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sv-muted"
            aria-hidden="true"
          />
        </div>
        {error ? (
          <p className="text-xs text-red-300" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-sv-muted/80">{hint}</p>
        ) : null}
      </div>
    );
  }
);
FormSelect.displayName = 'FormSelect';
