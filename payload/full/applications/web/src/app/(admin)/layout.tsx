import type { ReactNode } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { requireAdminPageUser } from '@/lib/page-auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPageUser('/admin');
  return <AdminShell>{children}</AdminShell>;
}
