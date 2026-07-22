'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Field, Input } from '@iss/ui';
import { ArrowRight } from 'lucide-react';

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agree) {
      setError('You must accept the Terms of Service and Privacy Policy to continue.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (response.ok) {
        router.push(result.url || '/verification');
        router.refresh();
      } else {
        setError(result.message || 'Sign up failed.');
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
      <Field id="name" label="Your name or workspace" required>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field id="email" label="Work email" required>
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
      <Field id="password" label="Choose a password" required hint="At least 12 characters. Use a passphrase you can remember.">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <label className="authCheck">
        <input
          type="checkbox"
          name="agree"
          required
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
        />
        <span>
          I agree to the{' '}
          <Link href="/terms" className="ui-btn ui-btn--link ui-btn--sm">Terms of Service</Link> and{' '}
          <Link href="/privacy" className="ui-btn ui-btn--link ui-btn--sm">Privacy Policy</Link>.
        </span>
      </label>
      <button
        type="submit"
        className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
        disabled={loading}
        data-analytics-id="auth-signup-submit"
      >
        {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
