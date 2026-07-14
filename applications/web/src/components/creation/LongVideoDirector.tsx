'use client';

import { useState } from 'react';
import { ArrowRight, Film, Sparkles, Users, Wand2 } from 'lucide-react';

const STORY_BEATS = [
  { id: 'b1', title: 'Cold open', summary: 'Visual hook tied to a clear product promise.', duration: 8 },
  { id: 'b2', title: 'Problem', summary: 'Relatable pain, paced for short attention spans.', duration: 12 },
  { id: 'b3', title: 'Solution', summary: 'Product reveal with brand and copy lock.', duration: 16 },
  { id: 'b4', title: 'Proof', summary: 'Two to three social-proof beats.', duration: 14 },
  { id: 'b5', title: 'Call to action', summary: 'Clear next step and brand-voice ending.', duration: 10 },
];

export function LongVideoDirector() {
  const [selected, setSelected] = useState<string | null>('b3');
  const total = STORY_BEATS.reduce((s, b) => s + b.duration, 0);
  const cost = Math.round(total * 1.2);
  return (
    <div className="director" data-analytics-id="component-long-video-director">
      <header>
        <span className="ui-eyebrow">Director</span>
        <h1 className="ui-title">Long-video director</h1>
        <p className="ui-muted">Story structure first, scene by scene. Total cost and duration update live as you edit.</p>
      </header>

      <section className="director__story">
        <header>
          <h2 className="ui-title">Story structure</h2>
          <p className="ui-muted">{total}s · <span className="ui-numeric">{cost}</span> credits projected</p>
        </header>
        <ol className="director__beats">
          {STORY_BEATS.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                className={'director__beat' + (selected === b.id ? ' director__beat--active' : '')}
                onClick={() => setSelected(b.id)}
                aria-pressed={selected === b.id}
              >
                <span className="director__beatTitle">{b.title}</span>
                <span className="ui-muted">{b.summary}</span>
                <span className="ui-numeric">{b.duration}s</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="director__scene" aria-label="Selected scene">
        <header>
          <Users size={20} aria-hidden="true" />
          <h2 className="ui-title">Selected scene</h2>
        </header>
        <p className="ui-muted">
          {selected ? STORY_BEATS.find((b) => b.id === selected)?.summary : 'Select a beat to edit its scene controls.'}
        </p>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Sparkles size={14} /> Generate this scene <ArrowRight size={14} />
        </button>
      </section>

      <footer className="director__footer">
        <p className="ui-muted">
          <Film size={14} /> Total runtime: <strong className="ui-numeric">{total}s</strong> · Estimated cost: <strong className="ui-numeric">{cost}</strong> credits
        </p>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Wand2 size={14} /> Generate entire film
        </button>
      </footer>
    </div>
  );
}
