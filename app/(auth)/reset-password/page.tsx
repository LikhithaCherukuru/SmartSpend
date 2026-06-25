'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useRouter,
  useSearchParams,
} from 'next/navigation';

import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

import { authService } from '@/services/auth.service';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get email from URL
  const emailFromUrl =
    searchParams.get('email') || '';

  const [email] = useState(emailFromUrl);
  const [code, setCode] = useState('');
  const [password, setPassword] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const onSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!code) {
      toast.error(
        'Please enter the reset code'
      );
      return;
    }

    if (password.length < 6) {
      toast.error(
        'Password must be at least 6 characters'
      );
      return;
    }

    setSubmitting(true);

    const { error } =
      await authService.resetPassword(
        email,
        code,
        password
      );

    setSubmitting(false);

    if (error) {
      toast.error(error);
      return;
    }

    toast.success(
      'Password updated successfully'
    );

    router.push('/login');
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Enter the code sent to your email"
    >
      <form
        onSubmit={onSubmit}
        className="space-y-4"
      >
        {/* Email */}

        <div className="space-y-2">
          <Label>Email</Label>

          <Input
            type="email"
            value={email}
            readOnly
            className="bg-muted"
          />
        </div>

        {/* Reset Code */}

        <div className="space-y-2">
          <Label>Reset Code</Label>

          <Input
            placeholder="Enter 6 digit code"
            value={code}
            onChange={(e) =>
              setCode(e.target.value)
            }
            required
          />
        </div>

        {/* New Password */}

        <div className="space-y-2">
          <Label>New Password</Label>

          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={submitting}
        >
          {submitting
            ? 'Updating...'
            : 'Update Password'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="font-medium text-indigo-600 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}