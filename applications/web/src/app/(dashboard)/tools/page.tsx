import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

const tools = [
  ['Background cleanup', 'Prepare product images before queued generation.'],
  ['Caption helper', 'Draft captions and subtitles for exports.'],
  ['Aspect converter', 'Plan 16:9, 9:16 and 1:1 deliverables before media processing.'],
];

export default function ToolsPage() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Tools"
        title="Creative tools"
        description="Lightweight utilities that prepare source media before long-running work is queued."
        analyticsId="page-tools"
      />
      <div className="grid three">
        {tools.map(([title, description]) => (
          <Card key={title}>
            <h2>{title}</h2>
            <p>{description}</p>
          </Card>
        ))}
      </div>
      <EmptyState title="No processing started" description="Tool outputs become assets only after upload or worker processing." />
      <StateGrid />
    </div>
  );
}
