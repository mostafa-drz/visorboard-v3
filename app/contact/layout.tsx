import type { Metadata } from 'next';
import { contactContent } from '@/lib/data/pages';

export const metadata: Metadata = {
  title: contactContent.metadata.title,
  description: contactContent.metadata.description,
  keywords: contactContent.metadata.keywords,
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

