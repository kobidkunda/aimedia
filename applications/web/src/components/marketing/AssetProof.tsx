import type { ReactNode } from 'react';

export interface AssetProofItem {
  label: string;
  value: string;
  caption?: string;
}

export interface AssetProofProps {
  items: AssetProofItem[];
  note?: ReactNode;
}

/** Small proof row rendered next to or beneath a product visual. */
export function AssetProof({ items, note }: AssetProofProps) {
  return (
    <div className="assetProof">
      <dl className="assetProof__list">
        {items.map((item) => (
          <div key={item.label} className="assetProof__item">
            <dt className="ui-numeric">{item.value}</dt>
            <dd>
              <span>{item.label}</span>
              {item.caption && <small className="ui-muted">{item.caption}</small>}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="assetProof__note ui-muted">{note}</p>}
    </div>
  );
}
