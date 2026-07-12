import type { ReactNode } from 'react';

import { WorkspaceShell } from '../../components/AppShell';
import { requirePageUser } from '../../lib/page-auth';
import { getShellData } from '../../lib/route-data';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requirePageUser('/dashboard');
  const shellData = await getShellData(user.id);

  return <WorkspaceShell data={shellData}>{children}</WorkspaceShell>;
}
