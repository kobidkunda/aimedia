import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Account restricted · Kalpivo',
  description: 'Your Kalpivo account is currently restricted.',
};

export default function AccountRestrictedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  return <AccountRestrictedContent searchParams={searchParams} />;
}

async function AccountRestrictedContent({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const params = await searchParams;
  return (
    <div className="authCard" data-analytics-id="page-account-restricted">
      <header>
        <h1 className="ui-headline">Your account is restricted</h1>
        <p className="ui-muted">
          {params?.reason ??
            'Your Kalpivo account is currently restricted while we review a recent event. You can review the policy details or open an appeal below.'}
        </p>
      </header>
      <div className="ui-page-state ui-page-state--permission">
        <span className="authCard__icon" aria-hidden="true">
          <ShieldAlert size={28} />
        </span>
        <h2 className="ui-title">What you can do</h2>
        <ul className="authCard__list">
          <li>Read the policy that triggered the review.</li>
          <li>Reply to the support ticket we opened on your behalf.</li>
          <li>Request a manual review if you believe this is a mistake.</li>
        </ul>
      </div>
      <footer>
        <Link href="/help" className="ui-btn ui-btn--primary ui-btn--md">
          Open support ticket
        </Link>
        <Link href="/acceptable-use" className="ui-btn ui-btn--ghost ui-btn--md">
          Read the policy
        </Link>
      </footer>
    </div>
  );
}
