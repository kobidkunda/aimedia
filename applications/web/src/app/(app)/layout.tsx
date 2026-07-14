import type { ReactNode } from 'react';
import { CustomerShell } from '@/components/shells/CustomerShell';
import { requirePageUser } from '@/lib/page-auth';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requirePageUser('/app');
  return (
    <CustomerShell
      title={user.name ? `${user.name.split(' ')[0]}'s workspace` : 'Workspace'}
      subtitle="One premium surface for every campaign."
    >
      {children}
    </CustomerShell>
  );
}
