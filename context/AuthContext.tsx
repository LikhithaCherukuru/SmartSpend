'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { authService } from "@/services/auth.service";
import type { Profile } from '@/types';

type AuthContextValue = {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const p = await profileService.get();
    setProfile(p);
  }, []);

  const refreshProfile = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
  const token = authService.getSession();

  if (token) {
    authService
      .getProfile()
      .then((profile) => {
        if (profile) {
          setUser({
            id: profile.id,
            email: profile.email,
          });

          setProfile(profile);
        }
      })
      .finally(() => setLoading(false));
  } else {
    setLoading(false);
  }
}, []);

  const signIn = async (
  email: string,
  password: string
) => {
  const { data, error } =
    await authService.login(
      email,
      password
    );

  if (!error) {
    const profile =
      await authService.getProfile();

    setUser({
      id: profile.id,
      email: profile.email,
    });

    setProfile(profile);
  }

  return { error };
};

  const signUp = async (
  email: string,
  password: string,
  fullName: string
) => {
  const { error } =
    await authService.register(
      fullName,
      email,
      password
    );

  return { error };
};

  const signOut = async () => {
    await mockAuth.signOut();
    setUser(null);
    setProfile(null);
  };

  return (
   <AuthContext.Provider
  value={{
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  }}
>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
