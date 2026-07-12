import Link from 'next/link';

import { Card, Progress } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function CreateHubPage() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="Create creative assets"
        description="Start a generation, upload source media, or launch a guided campaign workflow."
        analyticsId="page-create"
      />
      <div className="grid two">
        <Card>
          <h2>Product advertisement generator</h2>
          <p>Turn a source image or product URL into video ad variants queued through workers.</p>
          <Progress value={25} label="Wizard readiness" />
          <Link className="button primary" href="/projects">Start ad wizard</Link>
        </Card>
        <Card>
          <h2>AI video generation</h2>
          <p>Generate high-fidelity cinematic video scenes with model selection and cost preview.</p>
          <Progress value={10} label="Generation setup progress" />
          <Link className="button primary" href="/projects">Open video generator</Link>
        </Card>
      </div>
      <StateGrid permission={false} />
    </div>
  );
}
