'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeader } from '@/components/pages/PageHeader';
import { ContentSection } from '@/components/pages/ContentSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { contactContent } from '@/lib/data/pages';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ContactPage() {
  const router = useRouter();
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

  const contactSections = contactContent.sections;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-20 md:py-24">
          <PageHeader
            title="Contact Us"
            description="We'd love to hear from you. Get in touch and we'll respond as soon as possible."
          />

          <div className="grid gap-8 md:grid-cols-2">
            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Get in Touch</CardTitle>
              </CardHeader>
              <CardContent className="mt-4 space-y-6">
                {contactSections.map((section) => (
                  <div key={section.id}>
                    <h3 className="mb-2 font-semibold text-foreground">{section.title}</h3>
                    <p className="text-base text-muted-foreground leading-relaxed">{section.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Send us a Message</CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div
                    className="rounded-lg border border-green-500 bg-green-50 p-6 text-center dark:bg-green-950"
                    role="alert"
                    aria-live="polite"
                  >
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-green-600 dark:text-green-400" />
                    <p className="text-lg font-semibold text-green-900 dark:text-green-100">
                      Thank you for reaching out!
                    </p>
                    <p className="mt-2 text-green-700 dark:text-green-300">
                      We've received your message and will get back to you soon.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" aria-label="Contact form">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="name">
                          Name <span className="text-destructive" aria-label="required">*</span>
                        </Label>
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          required
                          aria-required="true"
                          value={formData.name}
                          onChange={handleChange}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">
                          Email <span className="text-destructive" aria-label="required">*</span>
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          required
                          aria-required="true"
                          value={formData.email}
                          onChange={handleChange}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="subject">
                        Subject <span className="text-destructive" aria-label="required">*</span>
                      </Label>
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="What is this regarding?"
                        value={formData.subject}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">
                        Message <span className="text-destructive" aria-label="required">*</span>
                      </Label>
                      <Textarea
                        id="message"
                        name="message"
                        required
                        aria-required="true"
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
              </CardContent>
            </Card>
          </div>

          <Card className="mt-10 p-8 md:p-10">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">Other Ways to Connect</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid gap-6 md:grid-cols-3">
                <Card className="p-6 md:p-8">
                  <h3 className="mb-2 font-semibold text-foreground">Become an Advisor</h3>
                  <p className="mb-4 text-base text-muted-foreground leading-relaxed">
                    Join our network of expert advisors and help shape the future of business.
                  </p>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-sm font-semibold"
                    onClick={() => router.push('/become-an-advisor')}
                  >
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Card>
                <Card className="p-6 md:p-8">
                  <h3 className="mb-2 font-semibold text-foreground">Revise Ventures</h3>
                  <p className="mb-4 text-base text-muted-foreground leading-relaxed">
                    Interested in investment opportunities? Learn more about our venture arm.
                  </p>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-sm font-semibold"
                    onClick={() => router.push('/revise-ventures')}
                  >
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Card>
                <Card className="p-6 md:p-8">
                  <h3 className="mb-2 font-semibold text-foreground">Our Story</h3>
                  <p className="mb-4 text-base text-muted-foreground leading-relaxed">
                    Learn more about Visorboard and our mission to help businesses grow.
                  </p>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-sm font-semibold"
                    onClick={() => router.push('/our-story')}
                  >
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

