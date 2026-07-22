import { CustomerDashboard } from '@/components/customer/CustomerDashboard';
import { requirePageUser } from '@/lib/page-auth';
import { getDashboardData } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function AppHome() {
  const user = await requirePageUser('/app');
  const data = await getDashboardData(user.id);

  return (
    <CustomerDashboard
      user={{ id: user.id, name: user.name ?? user.email, email: user.email, role: user.role }}
      data={data}
    />
  );
}
