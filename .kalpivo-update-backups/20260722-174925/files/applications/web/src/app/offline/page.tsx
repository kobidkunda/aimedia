import Link from 'next/link';

import { EmptyState } from '@iss/ui';

export default function OfflinePage() {
  return (
    <main className="system-state" data-analytics-id="offline-page">
      <EmptyState
        title="Connection interrupted"
        description="Your work is kept in PostgreSQL and MinIO once saved. Reconnect before starting new uploads or generations."
        action={<Link className="button primary" href="/dashboard">Try dashboard</Link>}
      />
    </main>
  );
}
