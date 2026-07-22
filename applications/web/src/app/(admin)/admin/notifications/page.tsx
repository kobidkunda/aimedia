import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminNotifications } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Notifications · Kalpivo Admin' };

export default async function NotificationsPage() {
  await requireAdminPageUser('/admin/notifications');
  const data = await getAdminNotifications();
  return (
    <AdminPage
      eyebrow="Growth"
      title="Notifications"
      subtitle="Outbound emails, push and in-app delivery health."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
