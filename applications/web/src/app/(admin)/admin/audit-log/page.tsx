import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminAuditLogPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Audit" title="Administrative audit logs" description="Review immutable admin changes with actor, entity, metadata and recovery context." analyticsId="page-admin-audit-log" />
      <Card><EmptyState title="No audit query active" description="Audit events are written for provider, credit, user and security-sensitive operations." /></Card>
      <StateGrid />
    </div>
  );
}
