import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function BrandKitsPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Brand" title="Brand kits" description="Maintain logos, color systems, product references and generation defaults." analyticsId="page-brand-kits" />
      <Card>
        <EmptyState title="No brand kits" description="Add a kit before applying brand settings to generated media." />
      </Card>
      <StateGrid permission={false} />
    </div>
  );
}
