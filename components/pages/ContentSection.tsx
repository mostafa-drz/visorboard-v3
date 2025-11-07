'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ContentSection as ContentSectionType } from '@/lib/data/pages';

interface ContentSectionProps {
  section: ContentSectionType;
  className?: string;
}

/**
 * Reusable content section component for displaying page content
 */
export function ContentSection({ section, className }: ContentSectionProps) {
  const renderContent = () => {
    if (Array.isArray(section.content)) {
      if (section.type === 'list') {
        return (
          <ul className="space-y-2 text-muted-foreground" role="list">
            {section.content.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="mt-1 text-foreground" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        );
      }
      // Handle text arrays that may contain bullet points
      return (
        <div className="space-y-3 text-muted-foreground">
          {section.content.map((paragraph, index) => {
            // Check if paragraph starts with bullet point
            if (paragraph.trim().startsWith('•')) {
              return (
                <ul key={index} className="ml-6 list-disc space-y-2">
                  <li>{paragraph.replace('•', '').trim()}</li>
                </ul>
              );
            }
            return <p key={index}>{paragraph}</p>;
          })}
        </div>
      );
    }
    return <p className="text-muted-foreground">{section.content}</p>;
  };

  return (
    <Card className={cn('p-6 md:p-8', className)}>
      <CardHeader>
        <CardTitle className="text-2xl">{section.title}</CardTitle>
      </CardHeader>
      <CardContent>{renderContent()}</CardContent>
    </Card>
  );
}

