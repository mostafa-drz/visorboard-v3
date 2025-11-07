import type { Metadata } from 'next';
import { becomeAdvisorContent } from '@/lib/data/pages';

export const metadata: Metadata = {
  title: becomeAdvisorContent.metadata.title,
  description: becomeAdvisorContent.metadata.description,
  keywords: becomeAdvisorContent.metadata.keywords,
};

export default function BecomeAnAdvisorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

