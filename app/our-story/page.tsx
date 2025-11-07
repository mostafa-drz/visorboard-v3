'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';

export default function OurStoryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-16">
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold text-foreground">Our Story</h1>
            <p className="mt-4 text-xl text-muted-foreground">
              Building the future of workplace concierge services
            </p>
          </div>

          <div className="space-y-12">
            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Who We Are</h2>
              <p className="text-muted-foreground">
                Visorboard is your workplace concierge. We help companies like yours achieve their mission by
                placing freelance & AI agents in your business so you can do more and hire less.
              </p>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Our Mission</h2>
              <p className="mb-4 text-muted-foreground">
                We believe that every company deserves access to world-class talent and AI capabilities without
                the overhead of traditional hiring. Our mission is to democratize access to expertise and
                accelerate business growth.
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Innovation</h3>
                  <p className="text-sm text-muted-foreground">
                    We leverage cutting-edge AI and freelance talent to solve complex business challenges.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Quality</h3>
                  <p className="text-sm text-muted-foreground">
                    We maintain the highest standards in everything we do, from talent selection to service
                    delivery.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Partnership</h3>
                  <p className="text-sm text-muted-foreground">
                    We work closely with our clients to understand their unique needs and deliver tailored
                    solutions.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Growth</h3>
                  <p className="text-sm text-muted-foreground">
                    We're committed to helping businesses scale efficiently and achieve their growth objectives.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">What We Do</h2>
              <p className="mb-6 text-muted-foreground">
                Visorboard offers a comprehensive suite of services designed to help your business thrive:
              </p>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-foreground">•</span>
                  <span>
                    <strong className="text-foreground">Pre-built Packages:</strong> Choose from curated
                    packages across Product, Design, Growth, Marketing, and more
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-foreground">•</span>
                  <span>
                    <strong className="text-foreground">Custom Solutions:</strong> Work with our team to
                    create tailored solutions for your specific needs
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-foreground">•</span>
                  <span>
                    <strong className="text-foreground">AI-Powered Assistance:</strong> Leverage advanced AI
                    agents to automate and enhance your workflows
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-foreground">•</span>
                  <span>
                    <strong className="text-foreground">Expert Freelancers:</strong> Access a network of
                    vetted professionals ready to support your projects
                  </span>
                </li>
              </ul>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Join Us</h2>
              <p className="mb-6 text-muted-foreground">
                We're always looking for talented individuals to join our mission. Whether you're interested in
                becoming an advisor, partner, or team member, we'd love to hear from you.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <a
                  href="/become-an-advisor"
                  className="rounded-lg border border-border bg-card px-6 py-3 text-center font-semibold text-foreground hover:bg-accent"
                >
                  Become an Advisor
                </a>
                <a
                  href="/contact"
                  className="rounded-lg border border-border bg-card px-6 py-3 text-center font-semibold text-foreground hover:bg-accent"
                >
                  Contact Us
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

