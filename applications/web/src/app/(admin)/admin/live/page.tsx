import { Card, Progress, StatusPill } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function LiveOpsPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Live ops" title="Live operations" description="Inspect queue pressure, active users, worker health and recovery actions." analyticsId="page-admin-live" />
      <Card>
        <div className="page-list">
          <StatusPill tone="good">Generation worker active</StatusPill>
          <Progress value={42} label="Queue pressure" tone="accent" />
          <StatusPill tone="good">Media worker active</StatusPill>
        </div>
      </Card>
      <StateGrid />
    </div>
  );
}
