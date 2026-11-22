'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

interface OwnerAuthFormProps {
  mode: 'sign-in' | 'setup';
  authSecretReady?: boolean;
  setupSecretReady?: boolean;
}

export function OwnerAuthForm({ mode, authSecretReady = true, setupSecretReady = true }: OwnerAuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'setup') {
        const response = await fetch('/api/owner/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, setupSecret }),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          setError(result?.error ?? 'Could not complete owner setup. Please check the details and try again.');
          return;
        }
      } else {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) {
          setError('Email or password is incorrect.');
          return;
        }
      }

      router.push('/');
      router.refresh();
    } catch {
      setError(mode === 'setup' ? 'Could not complete owner setup. Please try again.' : 'Could not sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {mode === 'setup' && (!authSecretReady || !setupSecretReady) && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-6 text-amber-950">
          Owner setup is paused. Configure BETTER_AUTH_SECRET and OWNER_SETUP_SECRET as different, randomly generated values with at least 32 characters each, then reload this page.
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="owner-email" className="text-sm font-medium">Owner email</label>
        <input
          id="owner-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          maxLength={254}
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="owner-password" className="text-sm font-medium">Password</label>
        <input
          id="owner-password"
          type="password"
          autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={mode === 'setup' ? 12 : 1}
          maxLength={128}
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
        />
      </div>
      {mode === 'setup' && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="owner-setup-secret" className="text-sm font-medium">One-time setup secret</label>
          <input
            id="owner-setup-secret"
            type="password"
            autoComplete="off"
            value={setupSecret}
            onChange={(event) => setSetupSecret(event.target.value)}
            required
            minLength={32}
            maxLength={512}
            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
          />
        </div>
      )}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting || (mode === 'setup' && (!authSecretReady || !setupSecretReady))}
        className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
        {isSubmitting ? 'Please wait…' : mode === 'setup' ? 'Create owner account' : 'Sign in'}
      </button>
    </form>
  );
}
