import type { Metadata } from 'next';
import Link from 'next/link';
import { VerificationForm } from './VerificationForm';

export const metadata: Metadata = {
  title: 'Verify your email · Kalpivo',
  description: 'Confirm your email address to unlock your Kalpivo workspace.',
};

export default function VerificationPage() {
  return (
    <div className="authCard" data-analytics-id="page-verification">
      <header>
        <h1 className="ui-headline">Verify your email</h1>
        <p className="ui-muted">Use the link we sent to confirm your address. You can request a new link any time.</p>
      </header>
      <VerificationForm />
      <footer>
        <p className="ui-muted">
          Wrong address?{' '}
          <Link href="/signup" className="ui-btn ui-btn--link ui-btn--sm">Start over</Link>
        </p>
      </footer>
    </div>
  );
}
