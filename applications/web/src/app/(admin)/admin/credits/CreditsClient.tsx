'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

import { Badge, Button, Dialog, Field, Input, Select, Table, type Column } from '@iss/ui';

export interface CreditRow {
  id: string;
  userId: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  reference: string | null;
  metadata: unknown;
  createdAt: string;
  user: { email: string; name: string | null };
}

interface UserOption {
  id: string;
  email: string;
  name: string | null;
}

const reasonTone: Record<string, 'good' | 'warn' | 'bad' | 'info' | 'neutral'> = {
  GRANT: 'good', PURCHASE: 'good', REFUND: 'good', RELEASE: 'good', BONUS: 'good', TRIAL: 'good',
  SPEND: 'info', RESERVATION: 'warn', ADJUSTMENT: 'warn', EXPIRY: 'bad', PAYOUT: 'bad',
};

export function CreditsClient({ initialRows, initialUsers, actorId }: {
  initialRows: CreditRow[];
  initialUsers: UserOption[];
  actorId: string;
}) {
  const [rows, setRows] = useState(initialRows);
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userId, setUserId] = useState('');
  const [amount, setAmount] = useState('100');
  const [reason, setReason] = useState('GRANT');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedUser = users.find((user) => user.id === userId);
  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => [row.user.email, row.user.name, row.reason, row.reference]
      .filter(Boolean).some((value) => String(value).toLowerCase().includes(needle)));
  }, [query, rows]);

  const searchUsers = async () => {
    const needle = query.trim();
    if (!needle) return;
    const response = await fetch(`/api/admin/users?q=${encodeURIComponent(needle)}`);
    const body = await response.json();
    if (response.ok) setUsers(body.users);
  };

  const submit = async () => {
    const delta = Number.parseInt(amount, 10);
    if (!userId || !Number.isInteger(delta) || delta === 0 || note.trim().length < 4) {
      setError('Choose a user, enter a non-zero whole-credit amount, and provide an audit note of at least 4 characters.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/admin/credit-adjustments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorId, userId, delta, reason, note: note.trim() }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Unable to add credits.');
      const user = selectedUser ?? { email: body.adjustment.userId, name: null };
      setRows((current) => [{ ...body.adjustment, user }, ...current]);
      setSuccess(`${delta > 0 ? 'Added' : 'Deducted'} ${Math.abs(delta)} credits for ${user.email}.`);
      setDialogOpen(false);
      setAmount('100');
      setReason('GRANT');
      setNote('');
      setUserId('');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to add credits.');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<CreditRow>[] = [
    { key: 'user', header: 'Account', render: (row) => <div><strong>{row.user.name ?? row.user.email}</strong><div className="ui-muted">{row.user.email}</div></div> },
    { key: 'movement', header: 'Movement', align: 'end', render: (row) => <span className="ui-numeric">{row.delta > 0 ? '+' : ''}{row.delta.toLocaleString()}</span> },
    { key: 'balance', header: 'Balance after', align: 'end', render: (row) => <span className="ui-numeric">{row.balanceAfter.toLocaleString()}</span> },
    { key: 'reason', header: 'Reason', render: (row) => <Badge tone={reasonTone[row.reason] ?? 'neutral'}>{row.reason}</Badge> },
    { key: 'reference', header: 'Reference', render: (row) => <span className="ui-muted">{row.reference ?? '—'}</span> },
    { key: 'created', header: 'Recorded', render: (row) => <span className="ui-muted">{new Date(row.createdAt).toLocaleString()}</span> },
  ];

  return <>
    {error ? <div className="ui-page-state ui-page-state--error" role="alert">{error}</div> : null}
    {success ? <div className="ui-callout ui-callout--good" role="status">{success}</div> : null}
    <div className="adminPage__toolbar">
      <label className="adminShell__search"><Search size={15} aria-hidden="true" /><Input aria-label="Filter credit ledger" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search account or reference" /></label>
      <Button variant="secondary" onClick={() => void searchUsers()}>Find account</Button>
      <Button onClick={() => setDialogOpen(true)}>Add credits</Button>
    </div>
    <Table caption="Latest immutable credit movements" columns={columns} rows={filteredRows} rowKey={(row) => row.id} />
    <Dialog open={dialogOpen} onClose={() => !submitting && setDialogOpen(false)} title="Add credits" description="This creates an immutable ledger entry and an administrative audit event." footer={<><Button variant="ghost" onClick={() => setDialogOpen(false)} disabled={submitting}>Cancel</Button><Button onClick={() => void submit()} loading={submitting}>Apply credit change</Button></>}>
      <div className="page-stack">
        <Field id="credit-user" label="Account" required><Select id="credit-user" value={userId} onChange={(event) => setUserId(event.target.value)}><option value="">Select an account</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name ? `${user.name} (${user.email})` : user.email}</option>)}</Select></Field>
        <Field id="credit-amount" label="Credit amount" required hint="Use a positive value to add credits and a negative value only for a deliberate deduction."><Input id="credit-amount" type="number" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} /></Field>
        <Field id="credit-reason" label="Reason" required><Select id="credit-reason" value={reason} onChange={(event) => setReason(event.target.value)}><option value="GRANT">Manual grant</option><option value="ADJUSTMENT">Account adjustment</option><option value="REFUND">Refund</option><option value="EXPIRY">Expiry correction</option></Select></Field>
        <Field id="credit-note" label="Audit note" required><Input id="credit-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Explain this credit change" /></Field>
      </div>
    </Dialog>
  </>;
}
