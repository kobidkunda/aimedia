'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { Button, Dialog, Field, Input, Select, Table, type Column } from '@iss/ui';

import { Badge } from '@iss/ui';

type PlanRow = {
  id: string;
  code: string;
  name: string;
  monthlyCredits: number;
  priceMinor: number;
  currency: string;
  active: boolean;
  annualCredits: number;
  annualPriceMinor: number;
  trialDays: number;
  position: number;
  _count: { subscriptions: number };
  [key: string]: unknown;
};

const COLUMNS: Column<PlanRow>[] = [
  { key: 'name', header: 'Plan', render: (plan) => <strong>{plan.name}</strong> },
  { key: 'code', header: 'Code', render: (plan) => <Badge tone="info">{plan.code}</Badge> },
  {
    key: 'credits',
    header: 'Credits',
    align: 'end',
    render: (plan) => <span className="ui-numeric">{plan.monthlyCredits.toLocaleString()} / mo</span>,
  },
  {
    key: 'price',
    header: 'Monthly price',
    align: 'end',
    render: (plan) => (
      <span className="ui-numeric">
        {plan.currency} {(plan.priceMinor / 100).toFixed(2)}
      </span>
    ),
  },
  {
    key: 'subscriptions',
    header: 'Subscriptions',
    align: 'end',
    render: (plan) => <span className="ui-numeric">{plan._count.subscriptions.toLocaleString()}</span>,
  },
  {
    key: 'status',
    header: 'Status',
    render: (plan) => <Badge tone={plan.active ? 'good' : 'neutral'}>{plan.active ? 'Active' : 'Archived'}</Badge>,
  },
];

export function PlansClient({ initialRows }: {
  initialRows: PlanRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [monthlyCredits, setMonthlyCredits] = useState('500');
  const [priceMinor, setPriceMinor] = useState('19900');
  const [currency, setCurrency] = useState('INR');
  const [annualMultiplier, setAnnualMultiplier] = useState('10');
  const [trialDays, setTrialDays] = useState('7');
  const [position, setPosition] = useState('0');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async () => {
    const credits = Number.parseInt(monthlyCredits, 10);
    const price = Number.parseInt(priceMinor, 10);
    const multiplier = Number.parseInt(annualMultiplier, 10);
    const trial = Number.parseInt(trialDays, 10);
    const pos = Number.parseInt(position, 10);
    if (!code.trim() || !name.trim() || !Number.isInteger(credits) || credits < 0
        || !Number.isInteger(price) || price < 0
        || !Number.isInteger(multiplier) || multiplier < 1 || multiplier > 24
        || !Number.isInteger(trial) || trial < 0 || trial > 365
        || !Number.isInteger(pos) || pos < 0
        || reason.trim().length < 4) {
      setError('Fill in the code, name, credits, price, annual multiplier, and an audit reason of at least 4 characters.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/admin/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          name: name.trim(),
          currency: currency.trim().toUpperCase() || 'INR',
          monthlyCredits: credits,
          priceMinor: price,
          annualCredits: credits * multiplier,
          annualPriceMinor: price * multiplier,
          trialDays: trial,
          position: pos,
          active: true,
          reason: reason.trim(),
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Unable to create plan.');
      setRows((current) => [
        { ...body.plan, _count: { subscriptions: 0 } } as PlanRow,
        ...current,
      ]);
      setSuccess(`Created plan "${body.plan.name}".`);
      setOpen(false);
      setCode('');
      setName('');
      setMonthlyCredits('500');
      setPriceMinor('19900');
      setAnnualMultiplier('10');
      setTrialDays('7');
      setPosition('0');
      setReason('');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to create plan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-stack">
      {error ? <div role="alert" className="ui-page-state ui-page-state--error">{error}</div> : null}
      {success ? <div role="status" className="ui-callout ui-callout--good">{success}</div> : null}
      <div className="adminPage__toolbar">
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} aria-hidden="true" /> Create plan
        </Button>
      </div>
      <Table
        caption="Configured subscription plans"
        columns={COLUMNS}
        rows={rows}
        rowKey={(plan) => plan.id}
        empty={
          <div style={{ padding: '24px 12px', textAlign: 'center' }}>
            <strong>No plans configured</strong>
            <p className="ui-muted" style={{ margin: '6px 0 12px 0', fontSize: 'var(--font-size-xs)' }}>
              Create a plan to start selling subscriptions. Plans define credit grants, pricing, and feature access.
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} aria-hidden="true" /> Create your first plan
            </Button>
          </div>
        }
      />
      <Dialog
        open={open}
        onClose={() => !submitting && setOpen(false)}
        title="Create plan"
        description="Define a new subscription plan. This creates an audit-logged entry."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>Cancel</Button>
            <Button onClick={() => void submit()} loading={submitting}>Create plan</Button>
          </>
        }
      >
        <div className="page-stack">
          <Field id="plan-code" label="Code" required hint="Uppercase identifier (e.g. STARTER, PRO)">
            <Input id="plan-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="STARTER" />
          </Field>
          <Field id="plan-name" label="Display name" required>
            <Input id="plan-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Starter" />
          </Field>
          <div style={{ display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <Field id="plan-credits" label="Monthly credits" required>
              <Input id="plan-credits" type="number" min="0" value={monthlyCredits} onChange={(event) => setMonthlyCredits(event.target.value)} />
            </Field>
            <Field id="plan-price" label="Monthly price (minor units)" required hint="19900 = $199.00 / ₹199.00">
              <Input id="plan-price" type="number" min="0" value={priceMinor} onChange={(event) => setPriceMinor(event.target.value)} />
            </Field>
            <Field id="plan-currency" label="Currency">
              <Select id="plan-currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </Select>
            </Field>
            <Field id="plan-trial" label="Trial days">
              <Input id="plan-trial" type="number" min="0" max="365" value={trialDays} onChange={(event) => setTrialDays(event.target.value)} />
            </Field>
            <Field id="plan-annual" label="Annual multiplier" hint="Multiplies monthly values for annual price">
              <Input id="plan-annual" type="number" min="1" max="24" value={annualMultiplier} onChange={(event) => setAnnualMultiplier(event.target.value)} />
            </Field>
            <Field id="plan-position" label="Sort position" hint="Lower numbers appear first">
              <Input id="plan-position" type="number" min="0" value={position} onChange={(event) => setPosition(event.target.value)} />
            </Field>
          </div>
          <Field id="plan-reason" label="Audit reason" required>
            <Input id="plan-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why is this plan being created?" />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
