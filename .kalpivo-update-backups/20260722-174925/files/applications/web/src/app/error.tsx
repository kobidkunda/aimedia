'use client';

import { ErrorState } from '@iss/ui';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="system-state">
      <ErrorState
        title="Unable to render this page"
        description="The page failed safely. Retry the request or open the help center if it repeats."
        action={<button className="button primary" type="button" onClick={reset}>Retry</button>}
      />
    </main>
  );
}
