import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function TemplatesPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Templates" title="Templates gallery" description="Select starting presets for media campaigns and reusable asset structures." analyticsId="page-templates" />
      <Card>
        <EmptyState title="No templates published" description="Published templates from admins and workspace owners will appear here." />
      </Card>
      <StateGrid />
    </div>
  );
}
