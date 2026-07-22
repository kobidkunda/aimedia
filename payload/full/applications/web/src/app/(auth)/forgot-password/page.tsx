import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Reset your password · Kalpivo',
  description: 'Kalpivo will email you a secure recovery link.',
};

export default function ForgotPasswordPage() {
  return (
    <div className="authCard" data-analytics-id="page-forgot-password">
      <header>
        <h1 className="ui-headline">Reset your password</h1>
        <p className="ui-muted">Enter the email tied to your Kalpivo account. We will send you a secure recovery link.</p>
      </header>
      <ForgotPasswordForm />
      <footer>
        <p className="ui-muted">
          Remembered it?{' '}
          <Link href="/login" className="ui-btn ui-btn--link ui-btn--sm">Back to sign in</Link>
        </p>
      </footer>
    </div>
  );
}
