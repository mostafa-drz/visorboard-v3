'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeader } from '@/components/pages/PageHeader';
import { ContentSection } from '@/components/pages/ContentSection';
import { FeatureGrid } from '@/components/pages/FeatureGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ourStoryContent } from '@/lib/data/pages';
import { useRouter } from 'next/navigation';

export default function OurStoryPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-20 md:py-24">
          <PageHeader
            title="Our Story"
            description="Building the future of workplace concierge services"
          />

          <div className="space-y-10">
            {ourStoryContent.sections.map((section) => (
              <ContentSection key={section.id} section={section} />
            ))}

            {ourStoryContent.features && (
              <Card className="p-8 md:p-10">
                <CardHeader>
                  <CardTitle className="text-2xl font-semibold">Our Values</CardTitle>
                </CardHeader>
                <CardContent className="mt-4">
                  <FeatureGrid features={ourStoryContent.features} columns={2} />
                </CardContent>
              </Card>
            )}

            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Join Us</CardTitle>
              </CardHeader>
              <CardContent className="mt-4 space-y-6">
                <p className="text-muted-foreground">
                  We're always looking for talented individuals to join our mission. Whether you're interested
                  in becoming an advisor, partner, or team member, we'd love to hear from you.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Button
                    variant="outline"
                    onClick={() => router.push('/become-an-advisor')}
                    className="w-full sm:w-auto"
                  >
                    Become an Advisor
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push('/contact')}
                    className="w-full sm:w-auto"
                  >
                    Contact Us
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

