'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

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
        <div className="mx-auto w-full max-w-4xl px-6 py-16">
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold text-foreground">Become an Advisor</h1>
            <p className="mt-4 text-xl text-muted-foreground">
              Join our network of expert advisors and help shape the future of business
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Why Become an Advisor?</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  As a Visorboard advisor, you'll have the opportunity to work with innovative companies and
                  make a meaningful impact on their growth journey.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 text-foreground">•</span>
                    <span>
                      <strong className="text-foreground">Flexible Engagement:</strong> Work on projects that
                      match your expertise and availability
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 text-foreground">•</span>
                    <span>
                      <strong className="text-foreground">Diverse Opportunities:</strong> Collaborate across
                      industries and business challenges
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 text-foreground">•</span>
                    <span>
                      <strong className="text-foreground">Competitive Compensation:</strong> Fair and
                      transparent pricing for your expertise
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 text-foreground">•</span>
                    <span>
                      <strong className="text-foreground">Professional Network:</strong> Connect with other
                      advisors and industry leaders
                    </span>
                  </li>
                </ul>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">What We're Looking For</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>We're seeking advisors with expertise in:</p>
                <ul className="space-y-2">
                  <li>• Product Strategy & Development</li>
                  <li>• Design & User Experience</li>
                  <li>• Growth & Marketing</li>
                  <li>• Business Scaling & Operations</li>
                  <li>• Technology & Engineering</li>
                  <li>• Finance & Strategy</li>
                </ul>
                <p className="pt-4">
                  If you have deep expertise in any of these areas and a passion for helping businesses grow,
                  we'd love to hear from you.
                </p>
              </div>
            </Card>
          </div>

          <Card className="mt-8 p-8">
            <h2 className="mb-6 text-2xl font-semibold text-foreground">Apply Now</h2>
            {submitted ? (
              <div className="rounded-lg border border-green-500 bg-green-50 p-6 text-center dark:bg-green-950">
                <p className="text-lg font-semibold text-green-900 dark:text-green-100">
                  Thank you for your interest!
                </p>
                <p className="mt-2 text-green-700 dark:text-green-300">
                  We've received your application and will be in touch soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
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
                    <Label htmlFor="email">Email Address</Label>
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
                  <Label htmlFor="expertise">Area of Expertise</Label>
                  <Input
                    id="expertise"
                    name="expertise"
                    type="text"
                    required
                    placeholder="e.g., Product Strategy, Design, Growth Marketing"
                    value={formData.expertise}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input
                    id="experience"
                    name="experience"
                    type="text"
                    required
                    placeholder="e.g., 10+ years"
                    value={formData.experience}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="message">Tell Us About Yourself</Label>
                  <Textarea
                    id="message"
                    name="message"
                    required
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
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

