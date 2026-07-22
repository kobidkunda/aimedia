'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Field, Input } from '@iss/ui';
import { ArrowRight } from 'lucide-react';

export function LoginForm({ returnTo }: { returnTo?: string } = {}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password, rememberMe: remember }),
      });
      const result = await response.json();
      if (response.ok) {
        const isAdmin = result.user?.role === 'ADMIN' || result.user?.email === 'admin@iss.media';
        const target = returnTo && returnTo.startsWith('/')
          ? returnTo
          : isAdmin
            ? '/admin'
            : '/app';
        router.push(target);
        router.refresh();
      } else {
        setError(result.message || 'Sign in failed.');
      }
    } catch {
      setError('Unable to reach Kalpivo right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="authForm">
      {error && (
        <div className="ui-empty ui-empty--error" role="alert">
          <p className="ui-empty__desc">{error}</p>
        </div>
      )}
      <Field id="email" label="Email address" required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field id="password" label="Password" required>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <div className="authForm__row">
        <label className="authCheck">
          <input
            type="checkbox"
            name="remember"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Keep me signed in</span>
        </label>
        <Link href="/forgot-password" className="ui-btn ui-btn--link ui-btn--sm">
          Forgot password?
        </Link>
      </div>
      <button
        type="submit"
        className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
        disabled={loading}
        data-analytics-id="auth-login-submit"
      >
        {loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p className="ui-muted authForm__fineprint">
        By signing in you agree to our <Link href="/terms" className="ui-btn ui-btn--link ui-btn--sm">Terms</Link> and{' '}
        <Link href="/privacy" className="ui-btn ui-btn--link ui-btn--sm">Privacy Policy</Link>.
      </p>
    </form>
  );
}

export function LoginFormWithReturnTo({ searchParams }: { searchParams?: Promise<{ returnTo?: string }> }) {
  const params = searchParams ? use(searchParams) : null;
  return <LoginForm returnTo={params?.returnTo} />;
}
