'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { Logo } from '@/components/layout/Logo';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AuthCompletePage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const completeSignIn = async () => {
      try {
        // Check if this is a valid sign-in link
        if (!isSignInWithEmailLink(auth, window.location.href)) {
          throw new Error('Invalid sign-in link');
        }

        // Get email from localStorage
        let email = localStorage.getItem('emailForSignIn');

        // If email is not in localStorage, ask user to provide it
        if (!email) {
          email = window.prompt('Please provide your email for confirmation');
        }

        if (!email) {
          throw new Error('Email is required to complete sign-in');
        }

        // Complete the sign-in
        const result = await signInWithEmailLink(auth, email, window.location.href);

        // Clean up
        localStorage.removeItem('emailForSignIn');

        setStatus('success');

        // Check if this is a new user (first time signing in)
        const isNewUser =
          result.user.metadata.creationTime === result.user.metadata.lastSignInTime;

        // Redirect after success message
        setTimeout(() => {
          if (isNewUser) {
            // New user - go to onboarding first
            router.push('/auth/onboarding');
          } else {
            // Existing user - go to chat
            router.push('/chat');
          }
        }, 2000);
      } catch (error: unknown) {
        console.error('Error completing sign-in:', error);
        const err = error as { message?: string };
        setError(err.message || 'Failed to complete sign-in');
        setStatus('error');
      }
    };

    completeSignIn();
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo />
        </div>

        {/* Loading State */}
        {status === 'loading' && (
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
            <h1 className="text-3xl font-bold">Completing sign-in...</h1>
            <p className="text-muted-foreground">Please wait while we sign you in.</p>
          </div>
        )}

        {/* Success State */}
        {status === 'success' && (
          <div className="text-center space-y-4">
            <CheckCircle className="h-12 w-12 mx-auto text-green-600" />
            <h1 className="text-3xl font-bold">Welcome to Visorboard!</h1>
            <p className="text-muted-foreground">You&apos;re now signed in. Redirecting you...</p>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <>
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 mx-auto text-red-600" />
              <h1 className="text-3xl font-bold">Sign-in failed</h1>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <div className="space-y-3">
              <Button onClick={() => router.push('/auth/login')} className="w-full">
                Try again
              </Button>
              <Button onClick={() => router.push('/')} variant="outline" className="w-full">
                Return to home
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
