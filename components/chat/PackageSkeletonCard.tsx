import { Card } from '@/components/ui/card';

interface PackageSkeletonCardProps {
  onClick: () => void;
}

export function PackageSkeletonCard({ onClick }: PackageSkeletonCardProps) {
  return (
    <Card
      className="relative cursor-pointer transition-all hover:border-muted-foreground"
      onClick={onClick}
    >
      <div className="p-6 animate-pulse">
        {/* Checkbox placeholder */}
        <div className="absolute right-4 top-4">
          <div className="h-5 w-5 rounded border-2 border-muted-foreground" />
        </div>

        {/* Tier badge placeholder */}
        <div className="mb-3 h-6 w-28 rounded bg-muted" />

        {/* Image placeholder */}
        <div className="mb-4 aspect-video rounded-md bg-muted" />

        {/* Title line */}
        <div className="mb-2 h-5 w-1/2 rounded bg-muted" />
        {/* Description lines */}
        <div className="mb-1 h-4 w-full rounded bg-muted" />
        <div className="mb-3 h-4 w-5/6 rounded bg-muted" />
        {/* Price line */}
        <div className="h-5 w-24 rounded bg-muted" />
      </div>
    </Card>
  );
}


