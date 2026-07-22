import type { Metadata } from 'next';
import { ResetPasswordForm } from './ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Set a new password · Kalpivo',
  description: 'Choose a new password for your Kalpivo account.',
};

export default function ResetPasswordPage() {
  return (
    <div className="authCard" data-analytics-id="page-reset-password">
      <header>
        <h1 className="ui-headline">Set a new password</h1>
        <p className="ui-muted">Use a strong, unique passphrase. We will sign you out of every other device once you reset.</p>
      </header>
      <ResetPasswordForm />
    </div>
  );
}
