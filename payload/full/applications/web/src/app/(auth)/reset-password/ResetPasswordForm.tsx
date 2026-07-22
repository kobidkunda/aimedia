'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Field, Input } from '@iss/ui';
import { ArrowRight } from 'lucide-react';

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: password }),
      });
      if (response.ok) {
        router.push('/login');
        router.refresh();
      } else {
        const result = await response.json().catch(() => ({}));
        setError(result.message || 'The reset link is invalid or has expired.');
      }
    } catch {
      setError('The reset link is invalid or has expired.');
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
      <Field id="password" label="New password" required hint="At least 12 characters.">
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
      <Field id="confirmPassword" label="Confirm new password" required>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </Field>
      <button
        type="submit"
        className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
        disabled={loading}
        data-analytics-id="auth-reset-submit"
      >
        {loading ? 'Resetting...' : 'Reset password'} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
