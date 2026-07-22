import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminInvitations } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Invitations · Kalpivo Admin' };

export default async function InvitationsPage() {
  await requireAdminPageUser('/admin/invitations');
  const data = await getAdminInvitations();
  return (
    <AdminPage
      eyebrow="People"
      title="Invitations"
      subtitle="Track sent, accepted and expired workspace invitations."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
