import type { ReactNode } from 'react';

import { AdminShell } from '../../components/shells/AdminShell';
import { requireAdminPageUser } from '../../lib/page-auth';
import { getShellData } from '../../lib/route-data';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdminPageUser('/admin');
  const shellData = await getShellData(user.id);

  return (
    <AdminShell
      title={shellData.user.name}
      subtitle={`Role: ${shellData.user.role}`}
    >
      {children}
    </AdminShell>
  );
}
