import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminProvidersPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Providers" title="AI integration providers" description="Manage base URLs, encrypted credentials, spend windows, health, circuit breakers and failover." analyticsId="page-admin-providers" />
      <Card>
        <EmptyState title="No provider selected" description="Provider records expose health, spend limits, masked credential status and audited configuration changes." />
      </Card>
      <StateGrid />
    </div>
  );
}
