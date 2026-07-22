import type { Metadata } from 'next';
import { TwoFactorForm } from './TwoFactorForm';

export const metadata: Metadata = {
  title: 'Two-factor authentication · Kalpivo',
  description: 'Confirm a one-time code from your authenticator app.',
};

export default function TwoFactorPage() {
  return (
    <div className="authCard" data-analytics-id="page-two-factor">
      <header>
        <h1 className="ui-headline">Two-factor authentication</h1>
        <p className="ui-muted">Enter the six-digit code from your authenticator app. Codes refresh every 30 seconds.</p>
      </header>
      <TwoFactorForm />
    </div>
  );
}
