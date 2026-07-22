import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminInvoices } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Invoices · Kalpivo Admin' };

export default async function InvoicesPage() {
  await requireAdminPageUser('/admin/invoices');
  const data = await getAdminInvoices();
  return (
    <AdminPage
      eyebrow="Business"
      title="Invoices"
      subtitle="Issued invoices, PDF generation, tax and billing entity."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
