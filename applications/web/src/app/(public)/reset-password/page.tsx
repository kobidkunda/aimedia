import { Field, Input } from '@iss/ui';

export default function ResetPasswordPage() {
  return (
    <div className="auth-form" data-analytics-id="page-reset-password">
      <h2>Set new password</h2>
      <form className="generation-form" action="/api/auth/reset-password" method="post">
        <Field id="password" label="New password" required><Input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} /></Field>
        <Field id="confirmPassword" label="Confirm new password" required><Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} /></Field>
        <button type="submit" className="button primary">Reset password</button>
      </form>
    </div>
  );
}
