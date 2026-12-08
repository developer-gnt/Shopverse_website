import React from 'react';
import { cn } from '../../lib/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
  shape?: 'pill' | 'rounded';
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs gap-1.5',
  md: 'min-h-10 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-11 px-6 py-3 text-sm gap-2',
};

const shapeClasses: Record<'pill' | 'rounded', string> = {
  pill: 'rounded-full',
  rounded: 'rounded-xl',
};

export interface PrimaryButtonProps extends ButtonProps {
  tone?: 'offwhite' | 'accent';
}

export const PrimaryButton = React.forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  (
    {
      children,
      className,
      size = 'md',
      shape = 'pill',
      tone = 'offwhite',
      fullWidth = false,
      leftIcon,
      rightIcon,
      type = 'button',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center font-semibold tracking-tight whitespace-nowrap shrink-0',
          tone === 'accent'
            ? 'bg-sv-accent text-sv-bg hover:bg-sv-offwhite'
            : 'bg-sv-offwhite text-sv-bg hover:bg-sv-accent',
          'active:scale-[0.99] transition-colors transition-transform duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sv-bg',
          'disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
          sizeClasses[size],
          shapeClasses[shape],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);
PrimaryButton.displayName = 'PrimaryButton';

export const AdminPrimaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ shape = 'rounded', ...props }, ref) => (
    <PrimaryButton ref={ref} tone="accent" shape={shape} {...props} />
  )
);
AdminPrimaryButton.displayName = 'AdminPrimaryButton';

export const SecondaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      size = 'md',
      shape = 'pill',
      fullWidth = false,
      leftIcon,
      rightIcon,
      type = 'button',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center font-medium tracking-tight whitespace-nowrap shrink-0',
          'bg-transparent text-sv-offwhite border border-sv-border-strong',
          'hover:bg-sv-card hover:border-sv-accent/50 active:scale-[0.99]',
          'transition-colors transition-transform duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sv-bg',
          'disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
          sizeClasses[size],
          shapeClasses[shape],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);
SecondaryButton.displayName = 'SecondaryButton';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'surface' | 'ghost' | 'offwhite';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
  active?: boolean;
  label: string;
}

const iconSizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      children,
      className,
      variant = 'surface',
      size = 'md',
      shape = 'circle',
      active = false,
      label,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      surface: active
        ? 'bg-sv-card text-sv-accent border border-sv-accent/50'
        : 'bg-sv-surface/90 text-sv-offwhite border border-sv-border-subtle hover:bg-sv-card hover:border-sv-border-strong',
      ghost: active
        ? 'bg-sv-card/80 text-sv-accent'
        : 'bg-transparent text-sv-offwhite hover:bg-sv-surface',
      offwhite:
        'bg-sv-offwhite text-sv-bg hover:bg-sv-accent border border-transparent',
    }[variant];

    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={cn(
          'inline-flex items-center justify-center shrink-0 transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sv-bg',
          'disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
          iconSizeClasses[size],
          shape === 'circle' ? 'rounded-full' : 'rounded-xl',
          variantClasses,
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
IconButton.displayName = 'IconButton';
