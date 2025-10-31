import { QuickReply } from '@/lib/types/chat';
import { Button } from '@/components/ui/button';

interface QuickReplyButtonsProps {
  options: QuickReply[];
  onSelect: (value: string, label: string) => void;
}

export function QuickReplyButtons({ options, onSelect }: QuickReplyButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          variant="outline"
          size="sm"
          onClick={() => onSelect(option.value, option.label)}
          className="rounded-full"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
