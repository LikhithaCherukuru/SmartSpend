'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FullPageLoader } from '@/components/common/Loader';

export function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  // Wait while auth is initializing
  if (loading) {
    return <FullPageLoader />;
  }

  // Prevent rendering while redirecting
  if (!user) {
    return null;
  }

  return <>{children}</>;
}