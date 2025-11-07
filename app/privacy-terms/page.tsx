'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeader } from '@/components/pages/PageHeader';
import { ContentSection } from '@/components/pages/ContentSection';
import { privacyTermsContent } from '@/lib/data/pages';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function PrivacyTermsPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-20 md:py-24">
          <PageHeader
            title="Privacy & Terms"
            description="Your privacy is important to us. This page outlines our privacy policy and terms of service."
          />

          <div className="space-y-8">
            {privacyTermsContent.sections.map((section) => (
              <ContentSection key={section.id} section={section} />
            ))}

            <div className="pt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                If you have questions about our Privacy Policy or Terms of Service, please{' '}
                <Button
                  variant="link"
                  className="h-auto p-0 text-sm underline"
                  onClick={() => router.push('/contact')}
                >
                  contact us
                </Button>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

