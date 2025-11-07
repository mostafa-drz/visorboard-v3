'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeader } from '@/components/pages/PageHeader';
import { ContentSection } from '@/components/pages/ContentSection';
import { FeatureGrid } from '@/components/pages/FeatureGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { becomeAdvisorContent } from '@/lib/data/pages';
import { CheckCircle2 } from 'lucide-react';

export default function BecomeAnAdvisorPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    expertise: '',
    experience: '',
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
        <div className="mx-auto w-full max-w-4xl px-6 py-20 md:py-24">
          <PageHeader
            title="Become an Advisor"
            description="Join our network of expert advisors and help shape the future of business"
          />

          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              {becomeAdvisorContent.sections.map((section) => (
                <ContentSection key={section.id} section={section} />
              ))}
            </div>

            {becomeAdvisorContent.features && (
              <Card className="p-8 md:p-10">
                <CardHeader>
                  <CardTitle className="text-2xl font-semibold">Benefits of Being an Advisor</CardTitle>
                </CardHeader>
                <CardContent className="mt-4">
                  <FeatureGrid features={becomeAdvisorContent.features} columns={2} />
                </CardContent>
              </Card>
            )}

            <Card className="p-8 md:p-10">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Apply Now</CardTitle>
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
                      Thank you for your interest!
                    </p>
                    <p className="mt-2 text-green-700 dark:text-green-300">
                      We've received your application and will be in touch soon.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" aria-label="Advisor application form">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="name">
                          Full Name <span className="text-destructive" aria-label="required">*</span>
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
                          Email Address <span className="text-destructive" aria-label="required">*</span>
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
                      <Label htmlFor="expertise">
                        Area of Expertise <span className="text-destructive" aria-label="required">*</span>
                      </Label>
                      <Input
                        id="expertise"
                        name="expertise"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="e.g., Product Strategy, Design, Growth Marketing"
                        value={formData.expertise}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="experience">
                        Years of Experience <span className="text-destructive" aria-label="required">*</span>
                      </Label>
                      <Input
                        id="experience"
                        name="experience"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="e.g., 10+ years"
                        value={formData.experience}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">
                        Tell Us About Yourself{' '}
                        <span className="text-destructive" aria-label="required">*</span>
                      </Label>
                      <Textarea
                        id="message"
                        name="message"
                        required
                        aria-required="true"
                        rows={6}
                        placeholder="Share your background, notable achievements, and why you're interested in becoming an advisor..."
                        value={formData.message}
                        onChange={handleChange}
                        className="mt-2"
                      />
                    </div>
                    <Button type="submit" className="w-full md:w-auto">
                      Submit Application
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

