'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeader } from '@/components/pages/PageHeader';
import { ContentSection } from '@/components/pages/ContentSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { reviseVenturesContent } from '@/lib/data/pages';
import { useRouter } from 'next/navigation';

export default function ReviseVenturesPage() {
  const router = useRouter();
  const focusSection = reviseVenturesContent.sections.find((s) => s.id === 'focus');
  const offerSection = reviseVenturesContent.sections.find((s) => s.id === 'what-we-offer');

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-20 md:py-24">
          <PageHeader
            title="Revise Ventures"
            description="Our investment arm supporting innovative startups and entrepreneurs"
          />

          <div className="space-y-8">
            <ContentSection
              section={reviseVenturesContent.sections.find((s) => s.id === 'about')!}
            />

            <div className="grid gap-6 md:grid-cols-2">
              {focusSection && <ContentSection section={focusSection} />}
              {offerSection && <ContentSection section={offerSection} />}
            </div>

            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">
                  {reviseVenturesContent.sections.find((s) => s.id === 'for-entrepreneurs')?.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="mt-4 space-y-6">
                <p className="text-muted-foreground leading-relaxed">
                  {reviseVenturesContent.sections.find((s) => s.id === 'for-entrepreneurs')?.content}
                </p>
                <div className="grid gap-6 md:grid-cols-2">
                  <Card className="p-6 md:p-8">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">
                      {reviseVenturesContent.sections.find((s) => s.id === 'investment-criteria')?.title}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed">
                      {reviseVenturesContent.sections.find((s) => s.id === 'investment-criteria')?.content}
                    </p>
                  </Card>
                  <Card className="p-6 md:p-8">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">
                      {reviseVenturesContent.sections.find((s) => s.id === 'our-process')?.title}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed">
                      {reviseVenturesContent.sections.find((s) => s.id === 'our-process')?.content}
                    </p>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Get in Touch</CardTitle>
              </CardHeader>
              <CardContent className="mt-4 space-y-6">
                <p className="text-muted-foreground">
                  Interested in learning more about Revise Ventures or discussing a potential investment? We'd
                  love to connect.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Button variant="outline" onClick={() => router.push('/contact')} className="w-full sm:w-auto">
                    Contact Us
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push('/our-story')}
                    className="w-full sm:w-auto"
                  >
                    Learn More About Visorboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

