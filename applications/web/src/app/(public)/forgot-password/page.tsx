import Link from 'next/link';

import { Field, Input } from '@iss/ui';

export default function ForgotPasswordPage() {
  return (
    <div className="auth-form" data-analytics-id="page-forgot-password">
      <h2>Reset password</h2>
      <p>Enter your email address and ISS will send a recovery link.</p>
      <form className="generation-form" action="/api/auth/forget-password" method="post">
        <Field id="email" label="Email address" required><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
        <button type="submit" className="button primary">Send recovery link</button>
      </form>
      <p><Link href="/login">Back to sign in</Link></p>
    </div>
  );
}
