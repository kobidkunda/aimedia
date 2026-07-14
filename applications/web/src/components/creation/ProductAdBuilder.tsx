'use client';

import { useState } from 'react';
import { ArrowRight, RefreshCcw, Sparkles, Square, Wand2 } from 'lucide-react';

const STEPS = ['Product', 'Campaign', 'Concepts', 'Storyboard', 'Generate', 'Edit', 'Export'] as const;
type Step = typeof STEPS[number];

const SCENES = [
  { id: 's1', title: 'Hero shot', duration: '3s', model: 'Hero 4', cost: 4, state: 'done' as const },
  { id: 's2', title: 'Lifestyle', duration: '6s', model: 'Motion Pro', cost: 8, state: 'done' as const },
  { id: 's3', title: 'Detail', duration: '2s', model: 'Hero 4', cost: 4, state: 'running' as const },
  { id: 's4', title: 'Outro card', duration: '4s', model: 'Lite Draft', cost: 2, state: 'queued' as const },
];

export function ProductAdBuilder() {
  const [step, setStep] = useState<Step>('Storyboard');

  return (
    <div className="productAd" data-analytics-id="component-product-ad">
      <header>
        <span className="ui-eyebrow">Product ad</span>
        <h1 className="ui-title">Product advertisement builder</h1>
        <p className="ui-muted">Seven steps. Regenerate one scene at a time. Brand locks travel across every frame.</p>
      </header>

      <ol className="productAd__steps" aria-label="Builder steps">
        {STEPS.map((s, i) => (
          <li key={s} className={'productAd__step' + (s === step ? ' productAd__step--active' : '')} aria-current={s === step ? 'step' : undefined}>
            <span className="productAd__stepIndex" aria-hidden="true">{i + 1}</span>
            <span className="productAd__stepLabel">{s}</span>
          </li>
        ))}
      </ol>

      <section className="productAd__scenes">
        {SCENES.map((scene) => (
          <article key={scene.id} className="ui-card productAd__scene">
            <span className="productAd__sceneIcon" aria-hidden="true"><Square size={20} /></span>
            <header>
              <h2 className="ui-title">{scene.title}</h2>
              <p className="ui-muted">{scene.duration} · {scene.model} · {scene.cost} credits</p>
            </header>
            <span className={`ui-badge ui-badge--${scene.state === 'done' ? 'good' : scene.state === 'running' ? 'processing' : 'neutral'}`}>
              <span className="ui-pill__dot" /> {scene.state}
            </span>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">
              <RefreshCcw size={12} /> Regenerate scene
            </button>
          </article>
        ))}
      </section>

      <footer className="productAd__footer">
        <p className="ui-muted">
          <Wand2 size={14} /> Total estimated cost: <strong className="ui-numeric">{SCENES.reduce((sum, s) => sum + s.cost, 0)}</strong> credits
        </p>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Sparkles size={14} /> Generate storyboard <ArrowRight size={14} />
        </button>
      </footer>
    </div>
  );
}
