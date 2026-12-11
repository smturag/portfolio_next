'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import styles from './login.module.css';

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
    <div className={styles.page}>
      <div className={styles.card}>
        <header className={styles.header}>
          <span className={styles.badge} aria-hidden="true">
            <Icon name="lock" size="1.1rem" />
          </span>
          <h1 className={styles.title}>Content admin</h1>
          <p className={styles.subtitle}>
            Sign in to edit the portfolio content, upload a new résumé or replace the portrait.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {error ? (
            <p className="notice notice--error" role="alert">
              <Icon name="alert" size="1rem" />
              {error}
            </p>
          ) : null}

          <div className="field">
            <label className="field__label" htmlFor="username">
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

          <div className="field">
            <label className="field__label" htmlFor="password">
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

          <button
            type="submit"
            className="btn btn--primary btn--lg btn--block"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
            {submitting ? null : <Icon name="arrowRight" />}
          </button>
        </form>

        <footer className={styles.footer}>
          <p className={styles.hint}>
            Credentials come from the <code className={styles.code}>ADMIN_USERNAME</code> and{' '}
            <code className={styles.code}>ADMIN_PASSWORD</code> environment variables.
          </p>
          <Link href="/" className="link">
            Back to the portfolio
          </Link>
        </footer>
      </div>
    </div>
  );
}
