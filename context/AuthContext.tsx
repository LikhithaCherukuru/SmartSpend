'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';

import { authService } from '@/services/auth.service';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';

type AuthContextValue = {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;

  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null }>;

  signInWithGoogle: () => Promise<{
    error: string | null;
  }>;

  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<{
    id: string;
    email: string;
  } | null>(null);

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [loading, setLoading] =
    useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const profile =
        await authService.getProfile();

      if (profile) {
        setProfile(profile);
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

  const refreshProfile =
    useCallback(async () => {
      await fetchProfile();
    }, [fetchProfile]);

  // INITIAL AUTH CHECK
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // FIRST CHECK FASTAPI LOGIN
        const token =
          authService.getSession();

        if (token) {
          const profile =
            await authService.getProfile();

          if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
            });

            setProfile(profile);
            setLoading(false);
            return;
          }
        }

        // THEN CHECK GOOGLE LOGIN
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
          });
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // GOOGLE AUTH LISTENER
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // EMAIL LOGIN
  const signIn = async (
    email: string,
    password: string
  ) => {
    const { error } =
      await authService.login(
        email,
        password
      );

    if (!error) {
      const profile =
        await authService.getProfile();

      if (profile) {
        setUser({
          id: profile.id,
          email: profile.email,
        });

        setProfile(profile);
      }
    }

    return { error };
  };

  // EMAIL REGISTER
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

  // GOOGLE LOGIN
  const signInWithGoogle =
    async () => {
      const { error } =
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo:
              'http://localhost:3000/dashboard',
          },
        });

      return {
        error:
          error?.message || null,
      };
    };

  // LOGOUT
  const signOut = async () => {
    authService.logout();

    await supabase.auth.signOut();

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
        signInWithGoogle,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}