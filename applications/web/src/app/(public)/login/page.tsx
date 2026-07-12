import Link from 'next/link';

import { Field, Input } from '@iss/ui';

export default async function LoginPage({ searchParams }: { searchParams?: Promise<{ returnTo?: string }> }) {
  const params = await searchParams;

  return (
    <div className="auth-form" data-analytics-id="page-login">
      <h2>Sign in</h2>
      <form className="generation-form" action="/api/auth/sign-in/email" method="post">
        <Field id="email" label="Email address" required><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
        <Field id="password" label="Password" required><Input id="password" name="password" type="password" autoComplete="current-password" required /></Field>
        <input type="hidden" name="callbackURL" value={params?.returnTo ?? '/dashboard'} />
        <div className="auth-row"><label><input type="checkbox" name="remember" /> Remember me</label><Link href="/forgot-password">Forgot password?</Link></div>
        <button type="submit" className="button primary">Sign in</button>
      </form>
      <p>New to ISS? <Link href="/signup">Create an account</Link></p>
      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelector('.generation-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const form = e.target;
          const formData = new FormData(form);
          const data = Object.fromEntries(formData.entries());
          data.rememberMe = form.remember?.checked !== false;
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
              const isAdmin = result.user?.role === 'ADMIN' || result.user?.email === 'admin@iss.media';
              const target = result.url && result.url !== '/dashboard' ? result.url : (isAdmin ? '/admin' : '/dashboard');
              window.location.href = target;
            } else {
              alert(result.message || 'Login failed');
            }
          } catch (err) {
            alert('An error occurred during sign in');
          }
        });
      ` }} />
    </div>
  );
}
