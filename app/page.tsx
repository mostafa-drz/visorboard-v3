'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FAQ } from '@/components/faq/FAQ';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleStartChat = () => {
    if (query.trim()) {
      router.push(`/chat?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Banner */}
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-6 py-3">
          <div className="flex items-center justify-center gap-3 text-sm">
            <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
              New
            </Badge>
            <span className="text-foreground">
              Pick from pre-built packages to accelerate your growth
            </span>
            <button
              onClick={() => router.push('/packages')}
              className="text-blue-600 hover:underline"
            >
              Browse →
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
        <div className="w-full max-w-3xl text-center">
          <h1 className="text-5xl font-bold tracking-tight text-foreground">
            How can we help you grow?
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            We&apos;re your workplace concierge. We help companies
            <br />
            like yours achieve their mission.
          </p>

          {/* Search Input */}
          <div className="mt-12">
            <div className="relative">
              <Input
                type="text"
                placeholder="I need a frontend engineer to help with my fintech startup..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartChat()}
                className="h-16 pr-16 text-base"
              />
              <Button
                size="icon"
                className="absolute right-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full"
                onClick={handleStartChat}
                disabled={!query.trim()}
              >
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Category and Package Dropdowns */}
            <div className="mt-4 flex items-center gap-3 text-sm">
              <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 hover:bg-accent">
                <span>Engineering</span>
                <span className="text-muted-foreground">▾</span>
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 hover:bg-accent">
                <span>All Packages</span>
                <span className="text-muted-foreground">▾</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Browse Packages Section - Placeholder for now */}
      <section className="border-t border-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Browse our packages</h2>
            <button
              onClick={() => router.push('/packages')}
              className="text-sm text-blue-600 hover:underline"
            >
              See all →
            </button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-6">
                <div className="aspect-video rounded-md bg-muted" />
                <h3 className="mt-4 font-semibold">Package {i}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Coming soon in chat experience...
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="border-t border-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <Testimonials />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <FAQ />
        </div>
      </section>

      <Footer />
    </div>
  );
}
