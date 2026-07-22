import { Database, Lock, Workflow } from 'lucide-react';

export function TrustPanel() {
  return (
    <section className="trustPanel">
      <header>
        <span className="ui-eyebrow">Trust & security</span>
        <h2 className="ui-display-md">Built for teams that take customer trust seriously.</h2>
      </header>
      <div className="trustPanel__grid">
        <article className="ui-card ui-card--md">
          <Database size={22} aria-hidden="true" />
          <h3 className="ui-title">Private object storage</h3>
          <p className="ui-muted">Permanent media lives in durable object storage with database-backed ownership records.</p>
        </article>
        <article className="ui-card ui-card--md">
          <Lock size={22} aria-hidden="true" />
          <h3 className="ui-title">Encrypted transport</h3>
          <p className="ui-muted">Supported application and storage traffic is protected in transit.</p>
        </article>
        <article className="ui-card ui-card--md">
          <Workflow size={22} aria-hidden="true" />
          <h3 className="ui-title">Granular access</h3>
          <p className="ui-muted">Roles, audit history and content provenance keep sensitive workflows accountable.</p>
        </article>
      </div>
    </section>
  );
}
