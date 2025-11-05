'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from './config';

interface UserProfile {
  id: string;
  email: string;
  role: string;
  company: string;
  name?: string;
  phone?: string;
  created_at: Date;
  updated_at: Date;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  error: null,
});

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (newUser) => {
      if (newUser) {
        // User is signed in
        try {
          // Get Firebase ID token and set HTTPOnly cookie
          const idToken = await newUser.getIdToken();

          const response = await fetch('/api/auth/set-cookie', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });

          if (!response.ok) {
            throw new Error('Failed to set auth cookie');
          }

          setUser(newUser);

          // Load user profile from Firestore
          try {
            const profileResponse = await fetch(`/api/users/${newUser.uid}/profile`);
            if (profileResponse.ok) {
              const profile = await profileResponse.json();
              setUserProfile(profile);
            } else if (profileResponse.status === 404) {
              // Profile doesn't exist yet - new user hasn't completed onboarding
              console.log('No profile found - user needs to complete onboarding');
              setUserProfile(null);
            } else {
              console.error('Failed to load user profile:', profileResponse.status);
            }
          } catch (profileError) {
            console.error('Failed to load user profile:', profileError);
            // Don't block auth flow for profile errors
          }

          setLoading(false);
          setError(null);
        } catch (error) {
          console.error('AuthProvider: Failed to set auth cookie:', error);
          setError('Failed to set authentication cookie');
          setLoading(false);
        }
      } else {
        // No user is signed in
        try {
          // Clear auth cookie
          await fetch('/api/auth/clear-cookie', { method: 'POST' });

          // Clear user state
          setUser(null);
          setUserProfile(null);
          setLoading(false);
          setError(null);
        } catch (error) {
          console.error('AuthProvider: Failed to clear cookie:', error);
          setLoading(false);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const value = {
    user,
    userProfile,
    loading,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export type { UserProfile };
