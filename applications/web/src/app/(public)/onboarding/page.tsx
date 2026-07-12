import Link from 'next/link';

import { Field, Select } from '@iss/ui';

export default function OnboardingPage() {
  return (
    <div className="auth-form" data-analytics-id="page-onboarding">
      <h2>Workspace setup</h2>
      <form className="generation-form">
        <Field id="intent" label="What are you planning to create?"><Select id="intent" defaultValue="ads"><option value="ads">Product advertisements</option><option value="social">Social clips</option><option value="film">Long-form video</option></Select></Field>
        <Field id="format" label="Default aspect ratio"><Select id="format" defaultValue="16:9"><option value="16:9">Widescreen 16:9</option><option value="9:16">Vertical 9:16</option><option value="1:1">Square 1:1</option></Select></Field>
        <div className="form-actions"><Link className="button" href="/dashboard">Skip setup</Link><Link className="button primary" href="/dashboard">Start generating</Link></div>
      </form>
    </div>
  );
}
