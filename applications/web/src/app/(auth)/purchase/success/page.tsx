import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Welcome to Kalpivo · Continue your campaign',
  description: 'Your upgrade is live. Here is what unlocked.',
};

export default function PurchaseSuccessPage() {
  return (
    <div className="authCard authCard--wide" data-analytics-id="page-purchase-success">
      <header>
        <span className="purchaseSuccess__icon" aria-hidden="true">
          <CheckCircle2 size={36} />
        </span>
        <h1 className="ui-headline">You are on Kalpivo Growth</h1>
        <p className="ui-muted">
          1,000 credits have been added to your workspace. Your receipt is on its way to your inbox.
        </p>
      </header>

      <section className="purchaseSuccess__benefits" aria-label="What unlocked">
        <h2 className="ui-title">What you unlocked</h2>
        <ul>
          <li><CheckCircle2 size={16} aria-hidden="true" /> 1,000 generation credits each month</li>
          <li><CheckCircle2 size={16} aria-hidden="true" /> Brand kits with logos, fonts, voice and approved claims</li>
          <li><CheckCircle2 size={16} aria-hidden="true" /> Priority queue and faster turnaround</li>
          <li><CheckCircle2 size={16} aria-hidden="true" /> Email support and quarterly check-ins</li>
        </ul>
      </section>

      <footer className="purchaseSuccess__actions">
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--lg" data-analytics-id="purchase-continue">
          Continue my campaign
        </Link>
        <Link href="/app/billing" className="ui-btn ui-btn--secondary ui-btn--lg">
          See invoice and billing
        </Link>
      </footer>
    </div>
  );
}
