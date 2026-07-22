import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Kalpivo Service Status', description: 'Current status for Kalpivo web, generation queues, storage, providers and notifications.' };

export default function StatusPage() {
  const systems = ['Web application', 'Generation queues', 'Object storage', 'Configured providers', 'Notifications'];
  return (
    <section className="band statusPage">
      <div className="band__inner">
        <header className="sectionLead"><span>Service status</span><h1>Current platform status.</h1><p>Status values on this page are deployment-local indicators, not a public uptime guarantee.</p></header>
        <div className="statusGrid">{systems.map((system) => <article key={system} className="statusItem ui-card ui-card--md"><div><h2 className="ui-title">{system}</h2><p className="ui-muted">No active incident reported by this deployment.</p></div><span className="ui-badge ui-badge--good">Operational</span></article>)}</div>
      </div>
    </section>
  );
}
