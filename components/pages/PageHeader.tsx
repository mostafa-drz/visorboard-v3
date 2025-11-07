'use client';

import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  className?: string;
}

/**
 * Reusable page header component for consistent page titles and descriptions
 */
export function PageHeader({ title, description, className }: PageHeaderProps) {
  return (
    <header className={cn('mb-16 text-center', className)}>
      <h1 className="text-5xl font-semibold tracking-tight text-foreground md:text-6xl">
        {title}
      </h1>
      {description && (
        <p className="mt-6 text-xl text-muted-foreground md:text-2xl leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}

