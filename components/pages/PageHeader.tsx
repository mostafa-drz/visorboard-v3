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
    <header className={cn('mb-12 text-center', className)}>
      <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-4 text-lg text-muted-foreground md:text-xl">{description}</p>
      )}
    </header>
  );
}

