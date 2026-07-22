'use client';

import { useState } from 'react';
import { OtpInput } from './OtpInput';
import { ArrowRight } from 'lucide-react';

export function TwoFactorForm() {
  const [code, setCode] = useState('');
  const [trust, setTrust] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter the full six-digit code.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/auth/two-factor/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, trustDevice: trust }),
      });
      if (response.ok) {
        window.location.href = '/app';
      } else {
        setError('That code did not match. Try again.');
      }
    } catch {
      setError('That code did not match. Try again.');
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
      <OtpInput value={code} onChange={setCode} autoFocus />
      <label className="authCheck">
        <input
          type="checkbox"
          checked={trust}
          onChange={(e) => setTrust(e.target.checked)}
        />
        <span>Trust this device for 30 days</span>
      </label>
      <button
        type="submit"
        className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
        disabled={loading || code.length !== 6}
        data-analytics-id="auth-2fa-submit"
      >
        {loading ? 'Verifying...' : 'Verify and continue'} <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p className="ui-muted authForm__fineprint">
        Lost your device? <a href="/help" className="ui-btn ui-btn--link ui-btn--sm">Contact support</a>
      </p>
    </form>
  );
}
