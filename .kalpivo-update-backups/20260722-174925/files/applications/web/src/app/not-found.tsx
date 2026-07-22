import Link from 'next/link';

import { EmptyState } from '@iss/ui';

export default function NotFound() {
  return (
    <main className="system-state">
      <EmptyState
        title="Page not found"
        description="The route may have moved or the workspace link is no longer valid."
        action={<Link className="button primary" href="/dashboard">Go to dashboard</Link>}
      />
    </main>
  );
}
