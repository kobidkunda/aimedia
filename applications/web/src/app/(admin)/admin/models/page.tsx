import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminModelsPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Models" title="Provider AI models" description="Specify capabilities, credit costs, request schemas, provider mapping and activation controls." analyticsId="page-admin-models" />
      <Card><EmptyState title="No models selected" description="Configured models will show margin, spend and routing controls." /></Card>
      <StateGrid />
    </div>
  );
}
