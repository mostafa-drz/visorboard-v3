import { Message } from '@/lib/types/chat';
import { Avatar } from '@/components/ui/avatar';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <div className="flex h-full w-full items-center justify-center bg-blue-600 text-sm font-medium text-white">
            V
          </div>
        </Avatar>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-foreground text-background'
            : 'bg-muted text-foreground'
        }`}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
      </div>
      {isUser && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <div className="flex h-full w-full items-center justify-center bg-muted text-sm font-medium text-foreground">
            U
          </div>
        </Avatar>
      )}
    </div>
  );
}
