import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminModerationPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Moderation" title="Content moderation and abuse prevention" description="Review flagged prompts, IP abuse events, quarantined assets and appeal outcomes." analyticsId="page-admin-moderation" />
      <Card><EmptyState title="No moderation cases" description="Flagged prompts and quarantined media will appear with evidence and audit context." variant="success" /></Card>
      <StateGrid />
    </div>
  );
}
