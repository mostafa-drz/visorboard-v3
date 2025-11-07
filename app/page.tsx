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
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUp, ChevronDown, Play, Trophy } from 'lucide-react';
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
            <Badge variant="default" className="bg-primary hover:bg-primary/90">
              New
            </Badge>
            <span className="text-foreground">
              Pick from pre-built packages to accelerate your growth
            </span>
            <button
              onClick={() => router.push('/packages')}
              className="text-primary hover:underline"
            >
              Browse →
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 md:py-32">
        <div className="w-full max-w-3xl text-center">
          <h1 className="text-5xl font-semibold tracking-tight text-foreground md:text-6xl lg:text-7xl">
            How can we help you grow?
          </h1>
          <p className="mt-6 text-xl text-muted-foreground md:text-2xl leading-relaxed">
            We&apos;re your workplace concierge. We help companies
            <br />
            like yours achieve their mission.
          </p>

          {/* Search Input Container */}
          <div className="mt-16">
              <Card className="relative border-2 border-border bg-card p-8 shadow-sm">
              {/* Main Input Row */}
              <div className="flex items-center gap-4">
                <Input
                  type="text"
                  placeholder="I need a frontend engineer to help with my fintech startup..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleStartChat()}
                  className="h-14 flex-1 border-0 text-base shadow-none focus-visible:ring-0 px-4"
                />
                <Button
                  size="icon"
                  className="h-14 w-14 shrink-0 rounded-full bg-foreground hover:bg-foreground/90"
                  onClick={handleStartChat}
                  disabled={!query.trim()}
                >
                  <ArrowUp className="h-6 w-6" />
                </Button>
              </div>

              {/* Filter Buttons Row */}
              <div className="mt-4 flex items-center gap-3">
                {/* Category Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 gap-2 rounded-full border-border bg-background px-4 hover:bg-accent"
                      disabled={loading || categories.length === 0}
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span className="text-sm">{selectedCategory}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    <DropdownMenuItem onClick={() => setSelectedCategory('All Categories')}>
                      All Categories
                    </DropdownMenuItem>
                    {categories.map((category) => (
                      <DropdownMenuItem
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* All Packages Button */}
                <Button
                  variant="outline"
                  className="h-10 gap-2 rounded-full border-border bg-background px-4 hover:bg-accent"
                  onClick={() => router.push('/packages')}
                >
                  <Trophy className="h-4 w-4" />
                  <span className="text-sm">All Packages</span>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Browse Packages Section */}
      <section className="border-t border-border bg-background py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 flex items-center justify-between">
            <h2 className="text-3xl font-semibold tracking-tight">Browse our packages</h2>
            <button
              onClick={() => router.push('/packages')}
              className="text-sm text-primary hover:underline"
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
                  className="group rounded-lg border border-border bg-card p-6 md:p-8 text-left transition-all hover:border-foreground hover:shadow-md"
                >
                  {pkg.tier && (
                    <Badge variant="default" className="mb-4 bg-primary hover:bg-primary/90">
                      {pkg.tier}
                    </Badge>
                  )}
                  <h3 className="text-lg font-semibold group-hover:text-primary">{pkg.name}</h3>
                  <p className="mt-2 text-xs text-muted-foreground uppercase tracking-wide">{pkg.category}</p>
                  <p className="mt-3 text-base text-muted-foreground line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>
                  {pkg.cost && (
                    <p className="mt-4 text-base font-medium text-foreground">{pkg.cost}</p>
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
      <section className="border-t border-border bg-background py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Testimonials />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-border bg-background py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <FAQ />
        </div>
      </section>

      <Footer />
    </div>
  );
}
