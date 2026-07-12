import type { ReactNode } from 'react';
import Link from 'next/link';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-shell">
      <section className="auth-brand" aria-labelledby="auth-title">
        <Link href="/" className="app-brand"><span>ISS</span><strong>Platform</strong></Link>
        <h1 id="auth-title">Media generation for focused creative teams.</h1>
        <p>Sign in to manage projects, assets, credits and queued generation work.</p>
      </section>
      <section className="auth-panel" aria-label="Account access">
        {children}
      </section>
    </main>
  );
}
