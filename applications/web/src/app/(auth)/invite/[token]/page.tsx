import type { Metadata } from 'next';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Workspace invitation · Kalpivo',
  description: 'Accept your invitation to join an Kalpivo workspace.',
};

export default function InviteAcceptPage({ params }: { params: Promise<{ token: string }> }) {
  void params;
  return (
    <div className="authCard" data-analytics-id="page-invite-accept">
      <header>
        <span className="purchaseSuccess__icon" aria-hidden="true">
          <MailCheck size={32} />
        </span>
        <h1 className="ui-headline">You are invited to join a workspace</h1>
        <p className="ui-muted">
          Sign in or create an account to accept the invitation. Your role, capabilities, and brand assets will be ready when you arrive.
        </p>
      </header>
      <footer className="purchaseSuccess__actions">
        <Link href="/signup" className="ui-btn ui-btn--primary ui-btn--md">Create an account</Link>
        <Link href="/login" className="ui-btn ui-btn--secondary ui-btn--md">Sign in to accept</Link>
      </footer>
    </div>
  );
}
