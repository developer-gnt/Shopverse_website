import React from 'react';
import { AlertCircle, Loader2, PackageOpen } from 'lucide-react';
import { cn } from '../../lib/cn';
import { PrimaryButton, SecondaryButton } from './Buttons';

export interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'elevated' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function SurfaceCard({
  children,
  variant = 'surface',
  padding = 'md',
  className,
  ...props
}: SurfaceCardProps) {
  const variantStyles = {
    surface: 'bg-sv-surface border border-sv-border-subtle',
    elevated: 'bg-sv-card border border-sv-border-strong',
    outline: 'bg-transparent border border-sv-border-subtle',
  }[variant];

  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  }[padding];

  return (
    <div
      className={cn('rounded-2xl', variantStyles, paddingStyles, className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <SurfaceCard
      variant="surface"
      padding="lg"
      className={cn('flex flex-col items-center justify-center text-center py-12', className)}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sv-card text-sv-accent border border-sv-border-subtle">
        {icon || <PackageOpen className="h-5 w-5" strokeWidth={1.75} />}
      </div>
      <h3 className="text-lg font-bold text-sv-offwhite">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-sv-muted">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-6">
          <PrimaryButton onClick={onAction}>{actionLabel}</PrimaryButton>
        </div>
      )}
    </SurfaceCard>
  );
}

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = 'Loading content...', className }: LoadingStateProps) {
  return (
    <SurfaceCard
      variant="surface"
      padding="lg"
      className={cn('flex flex-col items-center justify-center text-center py-12', className)}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-6 w-6 animate-spin text-sv-accent mb-3" strokeWidth={1.75} />
      <p className="text-sm font-medium text-sv-muted">{label}</p>
    </SurfaceCard>
  );
}

export interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <SurfaceCard
      variant="surface"
      padding="lg"
      className={cn('flex flex-col items-center justify-center text-center py-12', className)}
      role="alert"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-300 border border-red-400/25">
        <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-bold text-sv-offwhite">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-sv-muted">{description}</p>
      {onRetry && (
        <div className="mt-6">
          <SecondaryButton onClick={onRetry}>Try Again</SecondaryButton>
        </div>
      )}
    </SurfaceCard>
  );
}
