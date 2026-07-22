import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginFormWithReturnTo } from './LoginForm';

export const metadata: Metadata = {
  title: 'Sign in · Kalpivo',
  description: 'Sign in to manage projects, assets, credits and queued generation work.',
};

export default function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  return (
    <div className="authCard" data-analytics-id="page-login">
      <header>
        <h1 className="ui-headline">Sign in</h1>
        <p className="ui-muted">Welcome back. Continue your last campaign, pick up a queued job, or start a new one.</p>
      </header>
      <LoginFormWithReturnTo searchParams={searchParams} />
      <footer>
        <Link href="/forgot-password" className="ui-btn ui-btn--link ui-btn--sm">Forgot password?</Link>
        <p className="ui-muted">
          New to Kalpivo? <Link href="/signup" className="ui-btn ui-btn--link ui-btn--sm">Create an account</Link>
        </p>
      </footer>
    </div>
  );
}
