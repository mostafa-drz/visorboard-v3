import type { Metadata } from 'next';
import { privacyTermsContent } from '@/lib/data/pages';

export const metadata: Metadata = {
  title: privacyTermsContent.metadata.title,
  description: privacyTermsContent.metadata.description,
  keywords: privacyTermsContent.metadata.keywords,
};

export default function PrivacyTermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

