"use client";

import React, { use, useState } from 'react';
import Link from 'next/link';
import { Field, Input } from '@iss/ui';

export default function LoginPage({ searchParams }: { searchParams?: Promise<{ returnTo?: string }> }) {
  const resolvedParams = searchParams ? use(searchParams) : null;
  const returnTo = resolvedParams?.returnTo;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          rememberMe: remember,
        }),
      });

      const result = await response.json();
      if (response.ok) {
        const isAdmin = result.user?.role === 'ADMIN' || result.user?.email === 'admin@iss.media';
        const target = returnTo && returnTo.startsWith('/') ? returnTo : (isAdmin ? '/admin' : '/dashboard');
        window.location.href = target;
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred during sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form" data-analytics-id="page-login">
      <h2>Sign in</h2>
      {error && <div className="error-message" style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
      <form className="generation-form" onSubmit={handleSubmit}>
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
        <div className="auth-row">
          <label>
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />{' '}
            Remember me
          </label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <button type="submit" className="button primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p>New to ISS? <Link href="/signup">Create an account</Link></p>
    </div>
  );
}
