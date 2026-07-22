import type { Metadata } from 'next';
import Link from 'next/link';
import { OnboardingWizard } from './OnboardingWizard';

export const metadata: Metadata = {
  title: 'Welcome to Kalpivo · Set up your workspace',
  description: 'Tell us what you are creating and we will tailor the workspace for you.',
};

export default function OnboardingPage() {
  return (
    <div className="authCard authCard--wide" data-analytics-id="page-onboarding">
      <header>
        <h1 className="ui-headline">Welcome to Kalpivo</h1>
        <p className="ui-muted">
          Three short questions and we will set up your workspace, seed your starter credits, and route you to your first result.
        </p>
      </header>
      <OnboardingWizard />
      <footer>
        <p className="ui-muted">
          Want to skip?{' '}
          <Link href="/app" className="ui-btn ui-btn--link ui-btn--sm">Use sensible defaults</Link>
        </p>
      </footer>
    </div>
  );
}
