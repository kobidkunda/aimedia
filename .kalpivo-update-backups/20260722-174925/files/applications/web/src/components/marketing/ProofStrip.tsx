import type { ReactNode } from 'react';

export interface ProofItem {
  label: string;
  value: string;
  caption?: string;
}

export interface ProofStripProps {
  items: ProofItem[];
  /** When true, renders the strip on a deep-navy band. */
  inverse?: boolean;
  note?: ReactNode;
}

export function ProofStrip({ items, inverse = false, note }: ProofStripProps) {
  return (
    <section className={`proofStrip${inverse ? ' proofStrip--inverse' : ''}`}>
      <div className="proofStrip__inner">
        {items.map((item) => (
          <div key={item.label} className="proofStrip__item">
            <strong className="ui-numeric">{item.value}</strong>
            <span>{item.label}</span>
            {item.caption && <small className="ui-muted">{item.caption}</small>}
          </div>
        ))}
        {note && <p className="proofStrip__note ui-muted">{note}</p>}
      </div>
    </section>
  );
}
