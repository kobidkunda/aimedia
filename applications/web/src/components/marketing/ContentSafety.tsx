export interface ContentSafetyRow {
  label: string;
  detail: string;
}

const ROWS: ContentSafetyRow[] = [
  { label: 'Provenance', detail: 'Every asset carries C2PA metadata and a tamper-evident audit trail.' },
  { label: 'Brand locks', detail: 'Logos, products, characters and approved copy are locked at generation time.' },
  { label: 'Moderation', detail: 'Pre-publish checks against policy, with human review for edge cases.' },
  { label: 'Right to be forgotten', detail: 'One-click removal across assets, derivatives and analytics.' },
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
