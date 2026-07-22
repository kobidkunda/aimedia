import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminSettings } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Platform settings · Kalpivo Admin' };

export default async function SettingsPage() {
  await requireAdminPageUser('/admin/settings');
  const data = await getAdminSettings();
  return (
    <AdminPage
      eyebrow="Platform"
      title="Platform settings"
      subtitle="Feature flags, environment toggles and global policies."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
