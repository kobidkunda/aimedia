import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function HelpPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Help" title="Help center" description="Browse runbooks, support workflows and safe recovery guidance." analyticsId="page-help" />
      <Card>
        <EmptyState title="Support inbox is clear" description="Runbooks, incident guidance and support status stay available from this workspace surface." variant="success" />
      </Card>
      <StateGrid />
    </div>
  );
}
