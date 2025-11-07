'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { FeatureItem } from '@/lib/data/pages';

interface FeatureGridProps {
  features: FeatureItem[];
  className?: string;
  columns?: 2 | 3 | 4;
}

/**
 * Reusable feature grid component for displaying features in a grid layout
 */
export function FeatureGrid({ features, className, columns = 2 }: FeatureGridProps) {
  const gridCols = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
  };

  return (
    <div className={cn('grid gap-6 md:gap-8', gridCols[columns], className)}>
      {features.map((feature, index) => (
        <Card key={index} className="p-6 md:p-8">
          <h3 className="mb-3 text-lg font-semibold text-foreground">{feature.title}</h3>
          <p className="text-base text-muted-foreground leading-relaxed">{feature.description}</p>
        </Card>
      ))}
    </div>
  );
}

