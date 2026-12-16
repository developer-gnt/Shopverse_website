import React from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface BackButtonProps {
  label?: string;
  fallbackTo?: string;
  className?: string;
}

export function BackButton({
  label = 'Back',
  fallbackTo = '/',
  className,
}: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-sv-surface border border-sv-border-subtle px-3 py-1.5 text-xs font-medium text-sv-offwhite',
        'hover:border-sv-accent hover:text-sv-accent transition-colors cursor-pointer shrink-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent',
        className,
      )}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}
