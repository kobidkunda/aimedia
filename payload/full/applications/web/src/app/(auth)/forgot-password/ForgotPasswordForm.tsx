'use client';

import { useState } from 'react';
import { Field, Input } from '@iss/ui';
import { ArrowRight } from 'lucide-react';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setError(null);
    try {
      const response = await fetch('/api/auth/forget-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        setStatus('sent');
      } else {
        setError('We could not send the recovery email. Please try again.');
        setStatus('idle');
      }
    } catch {
      setError('We could not send the recovery email. Please try again.');
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <div className="ui-page-state ui-page-state--success" role="status">
        <h2 className="ui-title">Check your inbox</h2>
        <p className="ui-muted">
          If <strong>{email}</strong> matches an Kalpivo account, a recovery link is on its way. The link expires in 30 minutes.
        </p>
      </div>
    );
  }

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
      <button
        type="submit"
        className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
        disabled={status === 'sending'}
        data-analytics-id="auth-forgot-submit"
      >
        {status === 'sending' ? 'Sending link...' : 'Send recovery link'} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
