'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth-context';
import { createUserProfile } from '@/lib/firebase/users';
import { createUserSession } from '@/lib/firebase/sessions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/layout/Logo';
import { Message } from '@/lib/types/chat';

const STORAGE_KEY = 'visorboard_anonymous_chat';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/signup');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!role || !company) {
      setError('Both role and company name are required');
      return;
    }

    if (!user) {
      setError('No authenticated user found');
      return;
    }

    setLoading(true);

    try {
      // Create user profile in Firestore
      await createUserProfile(user.uid, user.email || '', role, company);

      // Migrate anonymous chat data from localStorage to Firestore
      const storedData = localStorage.getItem(STORAGE_KEY);
      let initialMessages: Message[] = [];
      let selectedServiceIds: string[] = [];

      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          initialMessages = parsed.messages || [];
          selectedServiceIds = parsed.selectedPackages || [];
        } catch (parseError) {
          console.error('Failed to parse stored chat data:', parseError);
        }
      }

      // Create initial session with migrated data
      await createUserSession(user.uid, initialMessages, selectedServiceIds);

      // Clear localStorage
      localStorage.removeItem(STORAGE_KEY);

      // Redirect to chat
      router.push('/chat');
    } catch (error) {
      console.error('Onboarding error:', error);
      setError('Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo />
        </div>

        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold">Welcome to Visorboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tell us a bit about yourself to get started
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="role">What&apos;s your role?</Label>
              <Input
                id="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Founder, Product Manager, CTO"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="company">Company Name</Label>
              <Input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Acme Inc"
                disabled={loading}
                className="mt-1"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Setting up your account...' : 'Continue'}
          </Button>
        </form>
      </div>
    </div>
  );
}
