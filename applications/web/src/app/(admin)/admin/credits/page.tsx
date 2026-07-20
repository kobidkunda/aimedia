import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminCredits } from '@/lib/route-data';
import prisma from '@iss/db';

import { CreditsClient } from './CreditsClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Credit ledger · ISS Admin' };

export default async function CreditsPage() {
  const admin = await requireAdminPageUser('/admin/credits');
  const [ledger, users] = await Promise.all([
    getAdminCredits(),
    prisma.user.findMany({ orderBy: { email: 'asc' }, take: 100, select: { id: true, email: true, name: true } }),
  ]);
  return (
    <AdminPage
      eyebrow="Business"
      title="Credit ledger"
      subtitle="Immutable credit movements, reservations and refunds."
    >
      <CreditsClient
        actorId={admin.id}
        initialUsers={users}
        initialRows={ledger.map((entry) => ({ ...entry, createdAt: entry.createdAt.toISOString() }))}
      />
    </AdminPage>
  );
}
