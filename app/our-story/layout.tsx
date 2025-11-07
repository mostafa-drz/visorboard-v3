import type { Metadata } from 'next';
import { ourStoryContent } from '@/lib/data/pages';

export const metadata: Metadata = {
  title: ourStoryContent.metadata.title,
  description: ourStoryContent.metadata.description,
  keywords: ourStoryContent.metadata.keywords,
};

export default function OurStoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

