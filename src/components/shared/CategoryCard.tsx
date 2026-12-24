import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { VisualType } from '../../data/catalog';
import { cn } from '../../lib/cn';
import { ProductVisual } from './ProductVisual';

export interface CategoryCardProps {
  name: string;
  descriptor?: string;
  to: string;
  imageSrc?: string;
  visualType: VisualType;
  variant?: 'compact' | 'detailed';
  className?: string;
}

export function CategoryCard({
  name,
  descriptor,
  to,
  imageSrc,
  visualType,
  variant = 'compact',
  className,
}: CategoryCardProps) {
  if (variant === 'detailed') {
    return (
      <Link
        to={to}
        className={cn(
          'group flex flex-col justify-between rounded-2xl bg-sv-surface border border-sv-border-subtle p-3.5 sm:p-4',
          'hover:border-sv-border-strong hover:bg-sv-card/60 transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent',
          className
        )}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-3">
          <ProductVisual
            imageSrc={imageSrc}
            visualType={visualType}
            alt={`${name} category`}
            imageClassName="group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-[17px] font-semibold text-sv-offwhite group-hover:text-sv-accent transition-colors truncate">
              {name}
            </h2>
            {descriptor && (
              <p className="mt-0.5 text-xs sm:text-[13px] text-sv-muted truncate">{descriptor}</p>
            )}
          </div>
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sv-offwhite text-sv-bg group-hover:bg-sv-accent transition-colors"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={to}
      className={cn(
        'group flex flex-col items-center rounded-2xl bg-sv-surface border border-sv-border-subtle p-2.5 sm:p-3',
        'hover:border-sv-border-strong transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent',
        className
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-2.5">
        <ProductVisual
          imageSrc={imageSrc}
          visualType={visualType}
          alt={`${name} category`}
          imageClassName="group-hover:scale-[1.04]"
        />
      </div>
      <span className="text-xs sm:text-sm font-semibold text-sv-offwhite group-hover:text-sv-accent transition-colors text-center line-clamp-2 leading-snug max-w-full">
        {name}
      </span>
    </Link>
  );
}
