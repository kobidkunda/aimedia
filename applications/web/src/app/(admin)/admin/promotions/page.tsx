import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminPromotions } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Promotions · Kalpivo Admin' };

export default async function PromotionsPage() {
  await requireAdminPageUser('/admin/promotions');
  const data = await getAdminPromotions();
  return (
    <AdminPage
      eyebrow="Growth"
      title="Promotions"
      subtitle="Promo codes, campaigns and attribution windows."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
