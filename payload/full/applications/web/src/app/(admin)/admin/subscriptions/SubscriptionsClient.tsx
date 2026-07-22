'use client';

import { useState } from 'react';

import { Badge, Button, Dialog, Field, Input, Select, Table, type Column } from '@iss/ui';

export interface SubscriptionRow {
  id: string;
  userId: string;
  planCode: string;
  status: string;
  interval: string;
  currency: string;
  amountMinor: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  creditsPerPeriod: number;
  gateway: string | null;
  user: { email: string; name: string | null };
  plan: { code: string; name: string };
}

interface PlanOption { code: string; name: string; active: boolean; }

const statusTone: Record<string, 'good' | 'warn' | 'bad' | 'info' | 'neutral'> = {
  ACTIVE: 'good', TRIALING: 'info', PAST_DUE: 'warn', CANCELED: 'bad', EXPIRED: 'neutral',
};

export function SubscriptionsClient({ initialRows, plans }: { initialRows: SubscriptionRow[]; plans: PlanOption[] }) {
  const [rows, setRows] = useState(initialRows);
  const [selected, setSelected] = useState<SubscriptionRow | null>(null);
  const [planCode, setPlanCode] = useState('');
  const [status, setStatus] = useState('');
  const [cancelAtPeriodEnd, setCancelAtPeriodEnd] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const open = (row: SubscriptionRow) => {
    setSelected(row); setPlanCode(row.planCode); setStatus(row.status); setCancelAtPeriodEnd(row.cancelAtPeriodEnd); setReason(''); setError('');
  };
  const save = async () => {
    if (!selected || reason.trim().length < 4) { setError('An audit reason of at least 4 characters is required.'); return; }
    setSaving(true); setError('');
    try {
      const response = await fetch(`/api/admin/subscriptions/${selected.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode, status, cancelAtPeriodEnd, reason: reason.trim() }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Unable to update subscription.');
      setRows((current) => current.map((row) => row.id === selected.id ? body.subscription : row));
      setSuccess(`Updated subscription for ${selected.user.email}.`); setSelected(null);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'Unable to update subscription.'); }
    finally { setSaving(false); }
  };
  const columns: Column<SubscriptionRow>[] = [
    { key: 'account', header: 'Account', render: (row) => <div><strong>{row.user.name ?? row.user.email}</strong><div className="ui-muted">{row.user.email}</div></div> },
    { key: 'plan', header: 'Plan', render: (row) => <Badge tone="info">{row.plan.name}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={statusTone[row.status] ?? 'neutral'}>{row.status}</Badge> },
    { key: 'credits', header: 'Credits / period', align: 'end', render: (row) => <span className="ui-numeric">{row.creditsPerPeriod.toLocaleString()}</span> },
    { key: 'renewal', header: 'Period ends', render: (row) => <div><span className="ui-muted">{new Date(row.currentPeriodEnd).toLocaleDateString()}</span>{row.cancelAtPeriodEnd ? <div><Badge tone="warn">Cancels at period end</Badge></div> : null}</div> },
    { key: 'actions', header: 'Actions', align: 'end', render: (row) => <Button size="sm" variant="secondary" onClick={() => open(row)}>Manage</Button> },
  ];
  return <>
    {error ? <div className="ui-page-state ui-page-state--error" role="alert">{error}</div> : null}
    {success ? <div className="ui-callout ui-callout--good" role="status">{success}</div> : null}
    <Table
      caption="Most recently updated subscriptions"
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={
        <div style={{ padding: '24px 12px', textAlign: 'center' }}>
          <strong>No subscriptions yet</strong>
          <p className="ui-muted" style={{ margin: '6px 0 0 0', fontSize: 'var(--font-size-xs)' }}>
            Once a customer checks out, their subscription will appear here. Use the manage dialog to
            change plan, status, or cancellation state.
          </p>
        </div>
      }
    />
    <Dialog open={Boolean(selected)} onClose={() => !saving && setSelected(null)} title="Manage subscription" description={selected ? `Changes to ${selected.user.email} are audited.` : undefined} footer={<><Button variant="ghost" disabled={saving} onClick={() => setSelected(null)}>Cancel</Button><Button loading={saving} onClick={() => void save()}>Save changes</Button></>}>
      <div className="page-stack">
        <Field id="subscription-plan" label="Plan"><Select id="subscription-plan" value={planCode} onChange={(event) => setPlanCode(event.target.value)}>{plans.filter((plan) => plan.active || plan.code === selected?.planCode).map((plan) => <option key={plan.code} value={plan.code}>{plan.name}</option>)}</Select></Field>
        <Field id="subscription-status" label="Status"><Select id="subscription-status" value={status} onChange={(event) => setStatus(event.target.value)}>{['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELED', 'EXPIRED'].map((value) => <option key={value} value={value}>{value}</option>)}</Select></Field>
        <label className="ui-check"><input type="checkbox" checked={cancelAtPeriodEnd} onChange={(event) => setCancelAtPeriodEnd(event.target.checked)} /> <span>Cancel at the end of the current period</span></label>
        <Field id="subscription-reason" label="Audit reason" required><Input id="subscription-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain this administrative change" /></Field>
      </div>
    </Dialog>
  </>;
}
