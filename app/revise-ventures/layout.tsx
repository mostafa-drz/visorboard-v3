import type { Metadata } from 'next';
import { reviseVenturesContent } from '@/lib/data/pages';

export const metadata: Metadata = {
  title: reviseVenturesContent.metadata.title,
  description: reviseVenturesContent.metadata.description,
  keywords: reviseVenturesContent.metadata.keywords,
};

export default function ReviseVenturesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

