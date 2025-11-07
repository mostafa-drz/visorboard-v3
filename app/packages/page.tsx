'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FAQ } from '@/components/faq/FAQ';
import { PackageCard } from '@/components/chat/PackageCard';
import { Button } from '@/components/ui/button';
import { Package } from '@/lib/types/chat';
import { getAllPackages } from '@/lib/firebase/packages';
import { Loader2 } from 'lucide-react';

// Expanded mock data matching the design (with default values for new fields)
const MOCK_PACKAGES_BASE = [
  // Product Category
  {
    id: 'product-research-setup',
    name: 'Research Setup',
    category: 'Product',
    description: 'User Research - Gain rapid insights into your users with a focused research sprint. We conduct a small-scale study to test assumptions, uncover opportunities—helping you make informed product decisions quickly.',
    cost: 'From $5,000',
  },
  {
    id: 'product-quick-study',
    name: 'Quick Study',
    category: 'Product',
    description: 'User Research - Gain rapid insights into your users with a focused research sprint. We conduct a small-scale study to test assumptions, uncover opportunities—helping you make informed product decisions quickly.',
    cost: 'From $8,000',
  },
  {
    id: 'product-detailed-study',
    name: 'Detailed Study',
    category: 'Product',
    description: 'User Research - Gain rapid insights into your users with a focused research sprint. We conduct a small-scale study to test assumptions, uncover opportunities—helping you make informed product decisions quickly.',
    cost: 'From $12,000',
  },

  // Design Category
  {
    id: 'design-1-screen',
    name: '1 Screen',
    category: 'Design',
    description: 'Product Design - Quick, high-quality design for a single screen with supporting writing and flows. Perfect for adding a single new feature with the tools to complete context in hours.',
    cost: 'From $3,000',
  },
  {
    id: 'design-2-3-screen',
    name: '2-3 Screen',
    category: 'Design',
    description: 'Product Design - Design of 2-3 connected screens. Perfect for showcasing your flows, testing ideas, or pitching to investors.',
    cost: 'From $6,000',
  },
  {
    id: 'design-mvp-mockup',
    name: 'MVP Mockup',
    category: 'Design',
    description: 'Product Design - Complete Minimum Viable Product (MVP) including core screens and user flows. Ideal for validating concepts with users or pitching to investors.',
    cost: 'From $12,000',
  },
  {
    id: 'design-full-product',
    name: 'Full Product',
    category: 'Design',
    description: 'Product Design - Comprehensive design system for your entire platform or app. We create an intuitive, visually compelling experience tailored to all key screens and interactions.',
    cost: 'From $25,000',
  },
  {
    id: 'design-light',
    name: 'Light',
    category: 'Design',
    tier: 'POPULAR',
    description: 'Fractional Designer - Need consistent design support? Our fractional designer can help refine product UX, create new features, and maintain design systems on a part-time basis—perfect for startups that need consistent design work but not a full-time hire.',
    cost: 'From $8,000/mo',
  },
  {
    id: 'design-heavy',
    name: 'Heavy',
    category: 'Design',
    description: 'Fractional Designer - Experienced fractional designer who deeply integrates into your team, providing high-touch support for product decisions, user research, and ready visuals. Perfect for companies needing frequent, high-quality design execution.',
    cost: 'From $15,000/mo',
  },

  // Design - Wireframes
  {
    id: 'design-wireframe-1-screen',
    name: '1 Screen',
    category: 'Design',
    description: 'Wireframes - Quick wireframe for a single screen to map out functionality and layout before full design. Great for quick iteration and user testing.',
    cost: 'From $1,500',
  },
  {
    id: 'design-wireframe-2-3-screen',
    name: '2-3 Screen',
    category: 'Design',
    description: 'Wireframes - Wireframes for 2-3 screens with interactions and layouts, providing a clear blueprint for your design or development experience.',
    cost: 'From $3,000',
  },
  {
    id: 'design-wireframe-mvp',
    name: 'MVP Mockup',
    category: 'Design',
    description: 'Wireframes - Complete Minimum Viable Product (MVP) wireframes, outlining core functionality and user flow before you guide development and testing into full design.',
    cost: 'From $7,000',
  },
  {
    id: 'design-wireframe-full',
    name: 'Full Product',
    category: 'Design',
    description: 'Wireframes - Comprehensive wireframe system for your entire product, covering all necessary screens and interactions. A crucial asset for planning and streamlining development efforts moving into full design.',
    cost: 'From $15,000',
  },

  // Growth Category (UX Review)
  {
    id: 'growth-quick-audit',
    name: 'Quick Audit',
    category: 'Growth',
    description: 'UX Review - Rapid UX review identifying the most important areas for improvement and providing actionable recommendations to enhance the overall user experience.',
    cost: 'From $3,000',
  },
  {
    id: 'growth-medium-audit',
    name: 'Medium Audit',
    category: 'Growth',
    description: 'UX Review - Thorough analysis encompassing user testing, data analysis, and expert evaluation, culminating in a detailed report with strategic improvement and strategic PR improvements.',
    cost: 'From $7,000',
  },
  {
    id: 'growth-full-audit',
    name: 'Full Audit',
    category: 'Growth',
    description: 'UX Review - Comprehensive evaluation of user behavior, usability issues, accessibility concerns, and interaction improvements, paired with documentation for a seamless user experience.',
    cost: 'From $12,000',
  },
  {
    id: 'growth-custom-audit',
    name: 'Custom Audit',
    category: 'Growth',
    description: 'UX Review - Tailored UX assessment designed for your unique product, covering all necessary aspects and providing strategic recommendations to drive optimal user experience.',
    cost: 'Contact for pricing',
  },
];

// Add required fields to mock packages
const MOCK_PACKAGES: Package[] = MOCK_PACKAGES_BASE.map((pkg) => ({
  ...pkg,
  status: 'active' as const,
  order: 0,
  created_at: new Date(),
  updated_at: new Date(),
}));

function PackagesPageContent() {
  const searchParams = useSearchParams();
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['All']);
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch packages from Firestore
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const fetchedPackages = await getAllPackages();
        setPackages(fetchedPackages);
        setError(null);
      } catch (err) {
        console.error('Error fetching packages:', err);
        setError('Failed to load packages');
        // Fallback to mock data on error
        setPackages(MOCK_PACKAGES);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  // Read URL search params and set category filters
  useEffect(() => {
    const categoriesParam = searchParams.get('categories');
    if (categoriesParam) {
      try {
        const categories = decodeURIComponent(categoriesParam).split(',').filter(Boolean);
        if (categories.length > 0) {
          setSelectedCategories(categories);
        }
      } catch (err) {
        console.error('Error parsing categories from URL:', err);
      }
    }
  }, [searchParams]);

  // Extract unique categories from packages dynamically
  const categories = ['All', ...Array.from(new Set(packages.map((pkg) => pkg.category))).sort()];

  // Handle category toggle
  const handleToggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      if (category === 'All') {
        // If "All" is clicked, toggle it - if it's selected, deselect everything; if not, select only "All"
        return prev.includes('All') ? [] : ['All'];
      } else {
        // Remove "All" if a specific category is selected
        const withoutAll = prev.filter((c) => c !== 'All');
        if (withoutAll.includes(category)) {
          // Deselect category
          const newSelection = withoutAll.filter((c) => c !== category);
          // If no categories selected, default to "All"
          return newSelection.length === 0 ? ['All'] : newSelection;
        } else {
          // Select category
          return [...withoutAll, category];
        }
      }
    });
  };

  // Filter packages by selected categories
  const filteredPackages = selectedCategories.includes('All')
    ? packages
    : packages.filter((pkg) => selectedCategories.includes(pkg.category));

  // Extract subcategory from description (text before first " - ")
  const getSubcategory = (description: string): string => {
    const match = description.match(/^([^-]+?)\s*-\s*/);
    return match ? match[1].trim() : 'Other';
  };

  // Group packages by category, then by subcategory
  const groupedPackages = filteredPackages.reduce((acc, pkg) => {
    const category = pkg.category;
    const subcategory = getSubcategory(pkg.description);

    if (!acc[category]) {
      acc[category] = {};
    }
    if (!acc[category][subcategory]) {
      acc[category][subcategory] = [];
    }
    acc[category][subcategory].push(pkg);
    return acc;
  }, {} as Record<string, Record<string, Package[]>>);

  // Get sorted categories (maintain order: Product, Design, Growth, etc.)
  const sortedCategories = Object.keys(groupedPackages).sort((a, b) => {
    const order = ['Product', 'Design', 'Growth', 'Scale', 'Marketing', 'Brand'];
    const indexA = order.indexOf(a);
    const indexB = order.indexOf(b);
    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  const handleTogglePackage = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId)
        ? prev.filter((id) => id !== packageId)
        : [...prev, packageId]
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-12">
          {/* Category Filter Tabs */}
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleToggleCategory(category)}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
                  selectedCategories.includes(category)
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-foreground hover:border-foreground/50'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Category Title */}
          <h1 className="mb-8 text-4xl font-bold">
            {selectedCategories.includes('All') || selectedCategories.length === 0
              ? 'Product/Design Page'
              : selectedCategories.length === 1
                ? selectedCategories[0]
                : `${selectedCategories.join(', ')}`}
          </h1>

          {/* Loading State */}
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error && packages.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-destructive">{error}</p>
            </div>
          ) : filteredPackages.length > 0 ? (
            <div className="space-y-12">
              {sortedCategories.map((category) => {
                const subcategories = Object.keys(groupedPackages[category]);
                return (
                  <div key={category} className="space-y-8">
                    {/* Category Heading */}
                    <h2 className="text-3xl font-bold">{category}</h2>

                    {/* Subcategory Sections */}
                    {subcategories.map((subcategory) => {
                      const subcategoryPackages = groupedPackages[category][subcategory];
                      return (
                        <div key={subcategory} className="space-y-4">
                          {/* Subcategory Heading */}
                          <h3 className="text-xl font-semibold text-muted-foreground">
                            {subcategory}
                          </h3>

                          {/* Package Grid */}
                          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {subcategoryPackages.map((pkg) => (
                              <PackageCard
                                key={pkg.id}
                                package={pkg}
                                selected={selectedPackages.includes(pkg.id)}
                                onToggle={() => handleTogglePackage(pkg.id)}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center">
              <p className="text-muted-foreground">
                No packages available in this category yet.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button - Shows when packages selected */}
      {selectedPackages.length > 0 && (
        <div className="fixed bottom-8 right-8">
          <Button
            size="lg"
            className="h-14 rounded-full px-8 shadow-lg"
            onClick={() => {
              // TODO: Navigate to quotation request or show modal
              alert(`Selected ${selectedPackages.length} package(s)`);
            }}
          >
            Request Quote ({selectedPackages.length})
          </Button>
        </div>
      )}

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

export default function PackagesPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
        <section className="border-t border-border bg-background py-16">
          <div className="mx-auto max-w-7xl px-6">
            <FAQ />
          </div>
        </section>
        <Footer />
      </div>
    }>
      <PackagesPageContent />
    </Suspense>
  );
}
