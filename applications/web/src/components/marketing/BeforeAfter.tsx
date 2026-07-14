import type { ReactNode } from 'react';

export interface BeforeAfterProps {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  caption?: string;
}

export function BeforeAfter({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  caption,
}: BeforeAfterProps) {
  return (
    <figure className="beforeAfter">
      <div className="ui-comparison">
        <div className="ui-comparison__panel">{before}</div>
        <div className="ui-comparison__panel" style={{ clipPath: 'inset(0 0 0 50%)' }}>
          {after}
        </div>
        <span className="ui-comparison__handle" style={{ left: '50%' }} aria-hidden="true" />
        <span className="beforeAfter__label beforeAfter__label--before">{beforeLabel}</span>
        <span className="beforeAfter__label beforeAfter__label--after">{afterLabel}</span>
      </div>
      {caption && <figcaption className="ui-muted">{caption}</figcaption>}
    </figure>
  );
}
