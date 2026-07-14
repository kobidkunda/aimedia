'use client';

import React, { useState } from 'react';
import { Button, Card, Field, Select } from '@iss/ui';

const PACKAGES = [
  { label: 'Starter Package (100 credits) — $1.00', credits: 100, amountMinor: 100, currency: 'USD' },
  { label: 'Pro Package (1,000 credits) — $10.00', credits: 1000, amountMinor: 1000, currency: 'USD' },
  { label: 'Enterprise Package (5,000 credits) — $45.00', credits: 5000, amountMinor: 4500, currency: 'USD' },
];

export default function BillingClient({ workspaceId }: { workspaceId?: string }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const selected = PACKAGES[selectedIdx];

  async function handleBuy() {
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          credits: selected?.credits,
          amountMinor: selected?.amountMinor,
          currency: selected?.currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Checkout failed');
      setSuccess(`Successfully purchased ${selected?.credits} credits! Invoice Ref: ${data.invoice?.number}`);
      setTimeout(() => window.location.reload(), 1500);
    } catch (e: any) {
      setError(e.message ?? 'Failed to execute checkout.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card style={{ marginTop: '1.5rem', maxWidth: '600px' }}>
      <h2>Top-up credit balance</h2>
      <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Purchase additional credits instantly using the secure mock payment gateway.
      </p>

      {success && <div role="status" style={{ color: 'var(--color-good-fg)', margin: '1rem 0' }}>{success}</div>}
      {error && <div role="alert" style={{ color: 'var(--color-warn-fg)', margin: '1rem 0' }}>{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Field id="package" label="Select packages">
          <Select
            id="package"
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
          >
            {PACKAGES.map((pkg, idx) => (
              <option key={idx} value={idx}>{pkg.label}</option>
            ))}
          </Select>
        </Field>

        <Button onClick={handleBuy} disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Processing transaction…' : `Purchase Package (${selected?.credits} Credits)`}
        </Button>
      </div>
    </Card>
  );
}
