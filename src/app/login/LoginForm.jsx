'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success) {
        // The session cookie is set by the server; refresh so middleware sees it.
        router.replace(nextPath.startsWith('/') ? nextPath : '/admin');
        router.refresh();
        return;
      }

      setError(result.error || 'Sign-in failed. Please try again.');
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[72svh] place-items-center px-(--gutter) pt-[calc(var(--header-h)+3rem)] pb-16">
      <div className="flex w-full max-w-md flex-col gap-8 rounded-xl border border-line-strong bg-surface p-[clamp(1.75rem,5vw,2.5rem)] shadow-float">
        <header className="flex flex-col gap-3">
          <span
            className="grid size-10 place-items-center rounded-md border border-accent-line bg-accent-surface text-accent-text"
            aria-hidden="true"
          >
            <Icon name="lock" size="1.1rem" />
          </span>
          <h1 className="text-xl font-semibold">Content admin</h1>
          <p className="text-xs leading-relaxed text-fg-muted">
            Sign in to edit the portfolio content, upload a new résumé or replace the portrait.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {error ? (
            <p className="notice notice-error" role="alert">
              <Icon name="alert" size="1rem" />
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <label className="field-label" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              className="input"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={submitting}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
            {submitting ? null : <Icon name="arrowRight" />}
          </button>
        </form>

        <footer className="flex flex-col gap-3 border-t border-line pt-4 text-2xs">
          <p className="leading-relaxed text-fg-subtle">
            Credentials come from the{' '}
            <code className="font-mono text-[0.95em] text-fg-muted">ADMIN_USERNAME</code> and{' '}
            <code className="font-mono text-[0.95em] text-fg-muted">ADMIN_PASSWORD</code>{' '}
            environment variables.
          </p>
          <Link href="/" className="link">
            Back to the portfolio
          </Link>
        </footer>
      </div>
    </div>
  );
}
