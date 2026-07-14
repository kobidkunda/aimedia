import { Badge, Card, EmptyState, Table, type Column } from '@iss/ui';

import { PageHeader } from '../../../components/PagePrimitives';
import { requirePageUser } from '../../../lib/page-auth';
import { getBillingData, type BillingData } from '../../../lib/route-data';
import BillingClient from './BillingClient';

type LedgerRow = BillingData['ledger'][number];
type InvoiceRow = BillingData['invoices'][number];

const ledgerColumns: Column<LedgerRow>[] = [
  { key: 'reason', header: 'Reason', render: (row) => <Badge tone={row.delta >= 0 ? 'good' : 'warn'}>{row.reason}</Badge> },
  { key: 'delta', header: 'Delta', render: (row) => row.delta, align: 'end' },
  { key: 'balance', header: 'Balance after', render: (row) => row.balanceAfter, align: 'end' },
  { key: 'created', header: 'Created', render: (row) => row.createdAt.toLocaleString('en-US', { timeZone: 'UTC' }) },
];

const invoiceColumns: Column<InvoiceRow>[] = [
  { key: 'number', header: 'Invoice', render: (row) => row.number },
  { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'PAID' ? 'good' : 'neutral'}>{row.status}</Badge> },
  { key: 'amount', header: 'Amount', render: (row) => `${row.currency} ${(row.amountMinor / 100).toFixed(2)}`, align: 'end' },
  { key: 'created', header: 'Created', render: (row) => row.createdAt.toLocaleString('en-US', { timeZone: 'UTC' }) },
];

export default async function BillingPage() {
  const user = await requirePageUser('/billing');
  const data = await getBillingData(user.id);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Billing"
        title="Credits and invoices"
        description="Review immutable ledger entries, subscription invoices, grants, reservations and refunds."
        analyticsId="page-billing"
      />
      <Card>
        <p className="eyebrow">Current balance</p>
        <strong className="balance-number">{data.balance} credits</strong>
      </Card>
      <div className="grid two">
        <Table caption="Credit ledger" columns={ledgerColumns} rows={data.ledger} rowKey={(row) => row.id} empty={<EmptyState title="No ledger entries" description="Purchases, reservations and refunds will be recorded here." />} />
        <Table caption="Invoices" columns={invoiceColumns} rows={data.invoices} rowKey={(row) => row.id} empty={<EmptyState title="No invoices" description="Paid invoices and downloadable PDFs appear here." />} />
      </div>
      <BillingClient />
    </div>
  );
}
