import Link from 'next/link';

import { Field, Input } from '@iss/ui';

export default function SignupPage() {
  return (
    <div className="auth-form" data-analytics-id="page-signup">
      <h2>Create account</h2>
      <form className="generation-form" action="/api/auth/sign-up/email" method="post">
        <Field id="name" label="Name or workspace" required><Input id="name" name="name" required /></Field>
        <Field id="email" label="Email address" required><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
        <Field id="password" label="Password" required><Input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} /></Field>
        <label className="check-row"><input type="checkbox" required /> <span>I agree to the Terms of Service and Privacy Policy.</span></label>
        <button type="submit" className="button primary">Create account</button>
      </form>
      <p>Already have an account? <Link href="/login">Sign in</Link></p>
      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelector('.generation-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const form = e.target;
          const formData = new FormData(form);
          const data = Object.fromEntries(formData.entries());
          try {
            const response = await fetch(form.action, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify(data)
            });
            const result = await response.json();
            if (response.ok) {
              window.location.href = result.url || '/dashboard';
            } else {
              alert(result.message || 'Signup failed');
            }
          } catch (err) {
            alert('An error occurred during sign up');
          }
        });
      ` }} />
    </div>
  );
}
