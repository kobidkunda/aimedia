import Link from 'next/link';

import { EmptyState } from '@iss/ui';

export default function VerificationPage() {
  return (
    <div data-analytics-id="page-verification">
      <EmptyState title="Verify your email" description="Use the verification link sent to your inbox before accessing protected workspace pages." action={<Link className="button primary" href="/login">Back to sign in</Link>} />
    </div>
  );
}
