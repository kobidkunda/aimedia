import type { Metadata } from 'next';
import Link from 'next/link';
import { SignupForm } from './SignupForm';

export const metadata: Metadata = {
  title: 'Create your Kalpivo account',
  description: 'Start with 80 free credits. No credit card required.',
};

export default function SignupPage() {
  return (
    <div className="authCard" data-analytics-id="page-signup">
      <header>
        <h1 className="ui-headline">Create your Kalpivo account</h1>
        <p className="ui-muted">Start with 80 free credits. No credit card required. Cancel anytime.</p>
      </header>
      <SignupForm />
      <footer>
        <p className="ui-muted">
          Already have an account?{' '}
          <Link href="/login" className="ui-btn ui-btn--link ui-btn--sm">Sign in</Link>
        </p>
      </footer>
    </div>
  );
}
