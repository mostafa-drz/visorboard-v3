import { Package } from '@/lib/types/chat';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PackageCardProps {
  package: Package;
  selected: boolean;
  muted?: boolean;
  onToggle: () => void;
}

export function PackageCard({ package: pkg, selected, muted = false, onToggle }: PackageCardProps) {
  return (
    <Card
      className={`relative cursor-pointer transition-all shadow-none ${
        selected ? 'border-foreground' : 'border-border hover:border-foreground/50'
      } ${muted ? 'opacity-60' : ''}`}
      onClick={onToggle}
    >
      <div className="p-6">
        {/* Circular Selection Indicator - Top Left */}
        <div className="absolute left-4 top-4">
          <div
            className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
              selected
                ? 'border-foreground bg-foreground'
                : 'border-muted-foreground bg-transparent'
            }`}
          >
            {selected && (
              <svg
                className="h-3 w-3 text-background"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Tier Badge */}
        {pkg.tier && (
          <Badge
            variant={pkg.tier === 'BESTSELLER' ? 'default' : 'secondary'}
            className={
              pkg.tier === 'BESTSELLER'
                ? 'mb-3 bg-green-600'
                : 'mb-3 bg-orange-600 text-white'
            }
          >
            {pkg.tier}
          </Badge>
        )}

        {/* Package Details */}
        <div className="pl-7">
          <h3 className="text-lg font-semibold">{pkg.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{pkg.description}</p>
        </div>
      </div>
    </Card>
  );
}
