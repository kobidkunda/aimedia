export interface ContentSafetyRow {
  label: string;
  detail: string;
}

const ROWS: ContentSafetyRow[] = [
  { label: 'Provenance', detail: 'Asset lineage and important project actions are recorded so teams can review where an output came from.' },
  { label: 'Brand locks', detail: 'Logos, products, characters and approved copy are locked at generation time.' },
  { label: 'Moderation', detail: 'Pre-publish checks against policy, with human review for edge cases.' },
  { label: 'Deletion workflow', detail: 'Removal requests can cover assets, derivatives and linked durable records according to workspace policy.' },
];

export function ContentSafety() {
  return (
    <section className="contentSafety">
      <header>
        <span className="ui-eyebrow">Content safety</span>
        <h2 className="ui-display-md">Responsible by design. Verifiable by default.</h2>
      </header>
      <ul className="contentSafety__list">
        {ROWS.map((r) => (
          <li key={r.label} className="ui-card ui-card--md">
            <strong className="ui-title">{r.label}</strong>
            <p className="ui-muted">{r.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
