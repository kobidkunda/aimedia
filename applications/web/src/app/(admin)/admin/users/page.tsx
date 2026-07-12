import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminUsersPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Users" title="User accounts and operations" description="Search customers, verify emails, inspect sessions and apply audited credit adjustments." analyticsId="page-admin-users" />
      <Card>
        <EmptyState title="No user search yet" description="Search results will include role, status, billing and support context." />
      </Card>
      <StateGrid />
    </div>
  );
}
