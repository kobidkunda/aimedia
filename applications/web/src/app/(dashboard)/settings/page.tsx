import { Card } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function SettingsPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Settings" title="Workspace settings" description="Configure profile, workspace roles, security preferences and notification routing." analyticsId="page-settings" />
      <Card>
        <dl className="definition-list">
          <div><dt>Authentication</dt><dd>Better Auth sessions, secure cookies, throttling and Redis-backed rate limits.</dd></div>
          <div><dt>Data ownership</dt><dd>Permanent settings are persisted in PostgreSQL.</dd></div>
        </dl>
      </Card>
      <StateGrid />
    </div>
  );
}
