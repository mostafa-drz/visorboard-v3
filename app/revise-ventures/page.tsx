'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';

export default function ReviseVenturesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-16">
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold text-foreground">Revise Ventures</h1>
            <p className="mt-4 text-xl text-muted-foreground">
              Our investment arm supporting innovative startups and entrepreneurs
            </p>
          </div>

          <div className="space-y-8">
            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">About Revise Ventures</h2>
              <p className="mb-4 text-muted-foreground">
                Revise Ventures is the investment arm of Visorboard, dedicated to supporting innovative
                startups and entrepreneurs who are building the future of business.
              </p>
              <p className="text-muted-foreground">
                We invest in early-stage companies that align with our mission of democratizing access to
                expertise and accelerating business growth. Through strategic investments, we help founders
                build scalable businesses and create lasting impact.
              </p>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="p-6">
                <h3 className="mb-3 text-xl font-semibold text-foreground">Our Focus</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• B2B SaaS platforms</li>
                  <li>• AI and automation tools</li>
                  <li>• Marketplace and platform businesses</li>
                  <li>• Developer tools and infrastructure</li>
                  <li>• Productivity and collaboration software</li>
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="mb-3 text-xl font-semibold text-foreground">What We Offer</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Seed and Series A funding</li>
                  <li>• Strategic guidance and mentorship</li>
                  <li>• Access to our network of advisors</li>
                  <li>• Operational support and resources</li>
                  <li>• Long-term partnership approach</li>
                </ul>
              </Card>
            </div>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">For Entrepreneurs</h2>
              <p className="mb-6 text-muted-foreground">
                If you're building an innovative startup and looking for strategic investors who can provide
                more than just capital, we'd love to hear from you.
              </p>
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Investment Criteria</h3>
                  <p className="text-sm text-muted-foreground">
                    We look for companies with strong founding teams, clear product-market fit, and the
                    potential to scale significantly. We're particularly interested in businesses that align
                    with our mission of making expertise and resources more accessible.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Our Process</h3>
                  <p className="text-sm text-muted-foreground">
                    We take a collaborative approach to investing. After an initial review, we'll schedule a
                    meeting to learn more about your vision, team, and business. If there's mutual interest,
                    we'll work together to structure an investment that supports your growth.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Get in Touch</h2>
              <p className="mb-6 text-muted-foreground">
                Interested in learning more about Revise Ventures or discussing a potential investment? We'd
                love to connect.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <a
                  href="/contact"
                  className="rounded-lg border border-border bg-card px-6 py-3 text-center font-semibold text-foreground hover:bg-accent"
                >
                  Contact Us
                </a>
                <a
                  href="/our-story"
                  className="rounded-lg border border-border bg-card px-6 py-3 text-center font-semibold text-foreground hover:bg-accent"
                >
                  Learn More About Visorboard
                </a>
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

