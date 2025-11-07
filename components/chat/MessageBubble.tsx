import { Message } from '@/lib/types/chat';
import { Avatar } from '@/components/ui/avatar';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <Avatar className="h-8 w-8 shrink-0">
          <div className="flex h-full w-full items-center justify-center bg-primary text-sm font-medium text-primary-foreground">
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
        {isUser ? (
          <p className="text-sm leading-relaxed">{message.content}</p>
        ) : (
          <div className="markdown-content text-sm leading-relaxed [&>h1]:mb-2 [&>h1]:mt-0 [&>h1]:text-lg [&>h1]:font-semibold [&>h2]:mb-2 [&>h2]:mt-3 [&>h2]:text-base [&>h2]:font-semibold [&>h3]:mb-2 [&>h3]:mt-3 [&>h3]:text-sm [&>h3]:font-semibold [&>p]:my-2 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>ul]:my-2 [&>ul]:ml-4 [&>ul]:list-disc [&>ol]:my-2 [&>ol]:ml-4 [&>ol]:list-decimal [&>li]:my-1 [&>code]:text-xs [&>code]:bg-muted-foreground/20 [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded [&>code]:font-mono [&>pre]:my-3 [&>pre]:bg-muted-foreground/10 [&>pre]:p-3 [&>pre]:rounded-lg [&>pre]:overflow-x-auto [&>pre>code]:bg-transparent [&>pre>code]:p-0 [&>strong]:font-semibold [&>a]:text-primary [&>a]:underline [&>a:hover]:text-primary/80 [&>blockquote]:border-l-4 [&>blockquote]:border-muted-foreground/30 [&>blockquote]:pl-4 [&>blockquote]:italic [&>table]:w-full [&>table]:my-3 [&>table]:border-collapse [&>th]:border [&>th]:border-border [&>th]:bg-muted [&>th]:px-3 [&>th]:py-2 [&>th]:text-left [&>th]:font-semibold [&>td]:border [&>td]:border-border [&>td]:px-3 [&>td]:py-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <Avatar className="h-8 w-8 shrink-0">
          <div className="flex h-full w-full items-center justify-center bg-muted text-sm font-medium text-foreground">
            U
          </div>
        </Avatar>
      )}
    </div>
  );
}
