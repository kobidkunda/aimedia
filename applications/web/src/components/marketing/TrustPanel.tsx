import { Lock, ShieldCheck, Workflow } from 'lucide-react';

export function TrustPanel() {
  return (
    <section className="trustPanel">
      <header>
        <span className="ui-eyebrow">Trust & security</span>
        <h2 className="ui-display-md">Built for teams that take customer trust seriously.</h2>
      </header>
      <div className="trustPanel__grid">
        <article className="ui-card ui-card--md">
          <ShieldCheck size={22} aria-hidden="true" />
          <h3 className="ui-title">SOC 2 Type II</h3>
          <p className="ui-muted">Independent audit of our security, availability and confidentiality controls.</p>
        </article>
        <article className="ui-card ui-card--md">
          <Lock size={22} aria-hidden="true" />
          <h3 className="ui-title">Encryption everywhere</h3>
          <p className="ui-muted">TLS in transit. AES-256 at rest. Bring your own keys on Enterprise plans.</p>
        </article>
        <article className="ui-card ui-card--md">
          <Workflow size={22} aria-hidden="true" />
          <h3 className="ui-title">Granular access</h3>
          <p className="ui-muted">Roles, audit logs, region pinning, and content provenance baked in.</p>
        </article>
      </div>
    </section>
  );
}
