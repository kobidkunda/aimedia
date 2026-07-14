import type { ReactNode } from 'react';

export interface ModelColumn {
  id: string;
  name: string;
  modality: string;
  quality: number; // 0-100
  speed: number;   // 0-100
  cost: number;    // 0-100
  bestFor: string;
}

export interface ModelComparisonProps {
  models: ModelColumn[];
}

export function ModelComparison({ models }: ModelComparisonProps) {
  return (
    <section className="modelComparison">
      <header>
        <span className="ui-eyebrow">Models that fit the work</span>
        <h2 className="ui-display-md">Choose the right model for the right moment.</h2>
        <p className="ui-muted">Each model has a published quality, speed and cost profile so you can pick with confidence.</p>
      </header>
      <div className="modelComparison__grid">
        {models.map((m) => (
          <article key={m.id} className="modelComparison__card ui-card ui-card--md">
            <header>
              <h3 className="ui-title">{m.name}</h3>
              <span className="ui-badge ui-badge--accent">{m.modality}</span>
            </header>
            <p className="ui-muted">{m.bestFor}</p>
            <ul className="modelComparison__metrics">
              <li>
                <span>Quality</span>
                <span className="ui-progress"><span className="ui-progress__bar ui-progress__bar--gradient" style={{ width: `${m.quality}%` }} /></span>
                <span className="ui-numeric">{m.quality}</span>
              </li>
              <li>
                <span>Speed</span>
                <span className="ui-progress"><span className="ui-progress__bar" style={{ width: `${m.speed}%` }} /></span>
                <span className="ui-numeric">{m.speed}</span>
              </li>
              <li>
                <span>Cost</span>
                <span className="ui-progress"><span className="ui-progress__bar ui-progress__bar--good" style={{ width: `${m.cost}%` }} /></span>
                <span className="ui-numeric">{m.cost}</span>
              </li>
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export const DEFAULT_MODELS: ModelColumn[] = [
  { id: 'hero', name: 'Hero 4', modality: 'Image', quality: 96, speed: 74, cost: 78, bestFor: 'Hero product shots, lifestyle edits and brand campaigns.' },
  { id: 'motion', name: 'Motion Pro', modality: 'Video', quality: 92, speed: 62, cost: 70, bestFor: 'Premium product video and ad cuts.' },
  { id: 'lite', name: 'Lite Draft', modality: 'Image + Video', quality: 78, speed: 96, cost: 30, bestFor: 'Concept drafts, storyboards, low-stakes variants.' },
];
