'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FAQ } from '@/components/faq/FAQ';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { getAllPackages } from '@/lib/firebase/packages';
import type { Package } from '@/lib/types/chat';

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [categories, setCategories] = useState<string[]>([]);
  const [popularPackages, setPopularPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch categories and popular packages
  useEffect(() => {
    const fetchData = async () => {
      try {
        const packages = await getAllPackages();

        // Extract unique categories
        const uniqueCategories = Array.from(new Set(packages.map(pkg => pkg.category))).sort();
        setCategories(uniqueCategories);

        // Get popular packages (packages with tier or first 5)
        const popular = packages
          .filter(pkg => pkg.tier)
          .slice(0, 5);

        // If not enough packages with tier, fill with random active packages
        if (popular.length < 5) {
          const remaining = packages.filter(pkg => !pkg.tier).slice(0, 5 - popular.length);
          setPopularPackages([...popular, ...remaining]);
        } else {
          setPopularPackages(popular);
        }
      } catch (error) {
        console.error('Error fetching packages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleStartChat = () => {
    if (query.trim()) {
      const params = new URLSearchParams({ q: query.trim() });

      // Add category filter if not "All Categories"
      if (selectedCategory !== 'All Categories') {
        params.set('category', selectedCategory);
      }

      router.push(`/chat?${params.toString()}`);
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

            {/* Category Dropdown */}
            <div className="mt-4 flex items-center gap-3 text-sm">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 pr-10 hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring appearance-none cursor-pointer"
                  disabled={loading || categories.length === 0}
                >
                  <option value="All Categories">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Browse Packages Section */}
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

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-lg border border-border bg-card p-6 animate-pulse">
                  <div className="aspect-video rounded-md bg-muted" />
                  <div className="mt-4 h-6 bg-muted rounded" />
                  <div className="mt-2 h-4 bg-muted rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : popularPackages.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popularPackages.slice(0, 4).map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => router.push(`/chat?q=${encodeURIComponent(`Tell me about ${pkg.name}`)}`)}
                  className="group rounded-lg border border-border bg-card p-6 text-left transition-all hover:border-foreground hover:shadow-md"
                >
                  {pkg.tier && (
                    <Badge variant="default" className="mb-3 bg-blue-600 hover:bg-blue-700">
                      {pkg.tier}
                    </Badge>
                  )}
                  <h3 className="font-semibold group-hover:text-blue-600">{pkg.name}</h3>
                  <p className="mt-2 text-xs text-muted-foreground uppercase">{pkg.category}</p>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                    {pkg.description}
                  </p>
                  {pkg.cost && (
                    <p className="mt-3 text-sm font-medium text-foreground">{pkg.cost}</p>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No packages available yet
            </div>
          )}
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
