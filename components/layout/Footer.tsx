'use client';

import { useRouter } from 'next/navigation';
import { Logo } from './Logo';
import { useAuth } from '@/lib/firebase/auth-context';
import { useEffect, useState } from 'react';
import { getAllPackages } from '@/lib/firebase/packages';
import { Package } from '@/lib/types/chat';

export function Footer() {
  const router = useRouter();
  const { user } = useAuth();
  const [packageCategories, setPackageCategories] = useState<string[]>([]);

  // Fetch package categories from database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const packages = await getAllPackages();
        const categories = Array.from(new Set(packages.map((pkg) => pkg.category))).sort();
        setPackageCategories(categories);
      } catch (error) {
        console.error('Error fetching package categories:', error);
        // Fallback to default categories
        setPackageCategories(['Product', 'Design', 'Growth', 'Scale', 'Marketing', 'Brand']);
      }
    };

    fetchCategories();
  }, []);

  // Format category for URL (e.g., "Product + Design" -> "Product,Design")
  const formatCategoryForUrl = (categories: string[]): string => {
    return categories.join(',');
  };

  // Handle package category link click
  const handlePackageCategoryClick = (categories: string[]) => {
    const categoryParam = formatCategoryForUrl(categories);
    router.push(`/packages?categories=${encodeURIComponent(categoryParam)}`);
  };

  // Get combined categories for footer display (limited to top 5)
  const getCombinedCategories = (): Array<{ label: string; categories: string[] }> => {
    const combined: Array<{ label: string; categories: string[] }> = [];
    
    // Product + Design
    if (packageCategories.includes('Product') && packageCategories.includes('Design')) {
      combined.push({ label: 'Product + Design', categories: ['Product', 'Design'] });
    }
    
    // Marketing + Brand
    if (packageCategories.includes('Marketing') && packageCategories.includes('Brand')) {
      combined.push({ label: 'Marketing + Brand', categories: ['Marketing', 'Brand'] });
    }
    
    // Growth + Scale
    if (packageCategories.includes('Growth') && packageCategories.includes('Scale')) {
      combined.push({ label: 'Growth + Scale', categories: ['Growth', 'Scale'] });
    }
    
    // Recruitment (standalone)
    if (packageCategories.includes('Recruitment')) {
      combined.push({ label: 'Recruitment', categories: ['Recruitment'] });
    }
    
    // Individual categories that aren't in combined groups
    const usedCategories = new Set(['Product', 'Design', 'Marketing', 'Brand', 'Growth', 'Scale', 'Recruitment']);
    packageCategories.forEach((cat) => {
      if (!usedCategories.has(cat)) {
        combined.push({ label: cat, categories: [cat] });
      }
    });
    
    // Return only top 5 categories
    return combined.slice(0, 5);
  };

  const combinedCategories = getCombinedCategories();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Left Section - Branding */}
          <div className="space-y-5">
            <Logo />
            <div>
              <p className="text-xl font-semibold text-foreground leading-tight">visorboard is your</p>
              <p className="text-xl font-semibold text-foreground leading-tight">workplace concierge.</p>
            </div>
            <div className="pt-6 text-base text-muted-foreground">
              <span>© Visorboard inc.</span>
              <button
                onClick={() => router.push('/privacy-terms')}
                className="ml-2 underline hover:text-foreground"
              >
                Privacy + Terms
              </button>
            </div>
          </div>

          {/* Column 1 - Packages */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Packages</h3>
            <ul className="space-y-2">
              {combinedCategories.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => handlePackageCategoryClick(item.categories)}
                    className="text-sm font-bold text-foreground hover:underline"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              {packageCategories.length > 0 && (
                <li>
                  <button
                    onClick={() => router.push('/packages')}
                    className="text-sm font-bold text-foreground underline hover:underline"
                  >
                    Browse all Packages
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 2 - Company */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Company</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => router.push('/our-story')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push('/become-an-advisor')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Become an Advisor
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push('/revise-ventures')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Revise Ventures
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push('/contact')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3 - Get Started */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Get Started</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => router.push('/auth/login')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push('/auth/signup')}
                  className="text-sm font-bold text-foreground hover:underline"
                >
                  Sign Up
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

