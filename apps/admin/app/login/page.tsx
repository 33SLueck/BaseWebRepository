'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Input, Card, Heading, Text, Alert } from '@repo/ui';
import { signIn } from 'next-auth/react';

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const res = await signIn('credentials', {
      email: email.trim(),
      password,
      redirect: false,
    });

    setIsSubmitting(false);

    if (res?.error) {
      setError('Invalid admin email or password.');
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  return (
    <Card className="w-full max-w-md p-8 shadow-md border border-border bg-card">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <Heading level={2} size="lg" className="text-foreground">
            Admin Portal
          </Heading>
          <Text as="p" className="text-sm text-muted-foreground">
            Enter your credentials to access the administration dashboard.
          </Text>
        </div>

        {error && <Alert variant="destructive">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-foreground">
              Admin Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="admin@nexus.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-foreground">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" variant="primary" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground pt-2">
          Default credentials:{' '}
          <code className="bg-muted px-1 py-0.5 rounded text-foreground">admin@nexus.dev</code> /{' '}
          <code className="bg-muted px-1 py-0.5 rounded text-foreground">admin123</code>
        </p>
      </div>
    </Card>
  );
};

const AdminLoginPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <React.Suspense fallback={<div className="text-center p-4">Loading login...</div>}>
        <LoginForm />
      </React.Suspense>
    </div>
  );
};

export default AdminLoginPage;
