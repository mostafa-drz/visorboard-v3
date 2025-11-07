'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder: In a real implementation, this would submit to an API
    setSubmitted(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-16">
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold text-foreground">Contact Us</h1>
            <p className="mt-4 text-xl text-muted-foreground">
              We'd love to hear from you. Get in touch and we'll respond as soon as possible.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Get in Touch</h2>
              <div className="space-y-6 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">General Inquiries</h3>
                  <p className="text-sm">
                    For general questions about our services, packages, or how we can help your business.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Partnership Opportunities</h3>
                  <p className="text-sm">
                    Interested in partnering with us? We're always looking for strategic partnerships that
                    align with our mission.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Support</h3>
                  <p className="text-sm">
                    Need help with your account or have a technical question? Our support team is here to
                    help.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Media & Press</h3>
                  <p className="text-sm">
                    For media inquiries, press releases, or interview requests, please reach out through the
                    form.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="mb-6 text-2xl font-semibold text-foreground">Send us a Message</h2>
              {submitted ? (
                <div className="rounded-lg border border-green-500 bg-green-50 p-6 text-center dark:bg-green-950">
                  <p className="text-lg font-semibold text-green-900 dark:text-green-100">
                    Thank you for reaching out!
                  </p>
                  <p className="mt-2 text-green-700 dark:text-green-300">
                    We've received your message and will get back to you soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="What is this regarding?"
                      value={formData.subject}
                      onChange={handleChange}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      placeholder="Tell us how we can help..."
                      value={formData.message}
                      onChange={handleChange}
                      className="mt-2"
                    />
                  </div>
                  <Button type="submit" className="w-full md:w-auto">
                    Send Message
                  </Button>
                </form>
              )}
            </Card>
          </div>

          <Card className="mt-8 p-8">
            <h2 className="mb-4 text-2xl font-semibold text-foreground">Other Ways to Connect</h2>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-6">
                <h3 className="mb-2 font-semibold text-foreground">Become an Advisor</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Join our network of expert advisors and help shape the future of business.
                </p>
                <a
                  href="/become-an-advisor"
                  className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
                >
                  Learn More →
                </a>
              </div>
              <div className="rounded-lg border border-border bg-card p-6">
                <h3 className="mb-2 font-semibold text-foreground">Revise Ventures</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Interested in investment opportunities? Learn more about our venture arm.
                </p>
                <a
                  href="/revise-ventures"
                  className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
                >
                  Learn More →
                </a>
              </div>
              <div className="rounded-lg border border-border bg-card p-6">
                <h3 className="mb-2 font-semibold text-foreground">Our Story</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Learn more about Visorboard and our mission to help businesses grow.
                </p>
                <a
                  href="/our-story"
                  className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
                >
                  Learn More →
                </a>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

