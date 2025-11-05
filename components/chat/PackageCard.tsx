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
      className={`relative cursor-pointer transition-all ${
        selected ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600' : 'hover:border-muted-foreground'
      } ${muted ? 'opacity-60' : ''}`}
      onClick={onToggle}
    >
      <div className="p-6">
        {/* Checkbox */}
        <div className="absolute right-4 top-4">
          <div
            className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
              selected
                ? 'border-blue-600 bg-blue-600'
                : 'border-muted-foreground'
            }`}
          >
            {selected && (
              <svg
                className="h-3 w-3 text-white"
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

        {/* Package Image Placeholder */}
        <div className="mb-4 aspect-video rounded-md bg-muted" />

        {/* Package Details */}
        <h3 className="text-lg font-semibold">{pkg.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{pkg.description}</p>
        <p className="mt-3 font-semibold">{pkg.cost}</p>
      </div>
    </Card>
  );
}
