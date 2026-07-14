import type { ReactNode } from 'react';

export interface FeatureStoryProps {
  eyebrow?: string;
  title: ReactNode;
  body: ReactNode;
  visual: ReactNode;
  /** "left" places visual on the left, "right" places it on the right. */
  align?: 'left' | 'right';
}

export function FeatureStory({ eyebrow, title, body, visual, align = 'right' }: FeatureStoryProps) {
  return (
    <section className={`featureStory featureStory--${align}`}>
      <div className="featureStory__visual">{visual}</div>
      <div className="featureStory__copy">
        {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
        <h2 className="ui-display-md">{title}</h2>
        <p className="ui-body">{body}</p>
      </div>
    </section>
  );
}
