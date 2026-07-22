'use client';

import { useState } from 'react';
import { ArrowRight, Scissors, Upload, Wand2 } from 'lucide-react';

type Clip = { id: string; name: string; duration: number };

const SAMPLE_CLIPS: Clip[] = [
  { id: 'c1', name: 'intro-take-3.mp4', duration: 4.2 },
  { id: 'c2', name: 'demo-walkthrough.mp4', duration: 9.6 },
  { id: 'c3', name: 'outro-card.mp4', duration: 3.1 },
];

export function ClipJoiner() {
  const [clips, setClips] = useState<Clip[]>(SAMPLE_CLIPS);
  return (
    <div className="joiner" data-analytics-id="component-clip-joiner">
      <header>
        <span className="ui-eyebrow">Joiner</span>
        <h1 className="ui-title">Smart clip joiner</h1>
        <p className="ui-muted">Re-order clips, fix seams, and balance motion / colour / audio in one pass.</p>
      </header>

      <section className="ui-card">
        <h2 className="ui-title">Clips in order</h2>
        <ol className="joiner__list">
          {clips.map((c) => (
            <li key={c.id} className="joiner__row">
              <Scissors size={14} aria-hidden="true" />
              <strong>{c.name}</strong>
              <span className="ui-muted">{c.duration.toFixed(1)}s</span>
            </li>
          ))}
        </ol>
        <label className="watermark__dropzone">
          <Upload size={20} aria-hidden="true" />
          <strong>Add another clip</strong>
          <span className="ui-muted">MP4 / MOV up to 200 MB</span>
          <input type="file" accept="video/mp4,video/quicktime" onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setClips((cs) => [...cs, { id: `c_${Date.now()}`, name: file.name, duration: 5 }]);
          }} />
        </label>
      </section>

      <section className="ui-card">
        <h2 className="ui-title">Seam analysis</h2>
        <ul className="joiner__analysis">
          <li><span>Motion mismatch at 4.2s</span> <span className="ui-badge ui-badge--warn">Adjust</span></li>
          <li><span>Color temperature drift at 13.8s</span> <span className="ui-badge ui-badge--good">OK</span></li>
          <li><span>Audio gap at 16.9s</span> <span className="ui-badge ui-badge--bad">Fix</span></li>
        </ul>
      </section>

      <footer className="joiner__footer">
        <p className="ui-muted">
          <Wand2 size={14} /> Estimated cost: <strong className="ui-numeric">12</strong> credits
        </p>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          Join & balance <ArrowRight size={14} />
        </button>
      </footer>
    </div>
  );
}
