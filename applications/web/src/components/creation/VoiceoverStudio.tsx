'use client';

import { useState } from 'react';
import { ArrowRight, Mic, Play, Sparkles, Wand2 } from 'lucide-react';

const VOICES = [
  { id: 'aria', label: 'Aria', accent: 'UK · warm, neutral', pace: 'Normal' },
  { id: 'mateo', label: 'Mateo', accent: 'Latin America · confident', pace: 'Normal' },
  { id: 'noor', label: 'Noor', accent: 'MENA · measured', pace: 'Slow' },
];

export function VoiceoverStudio() {
  const [voice, setVoice] = useState('aria');
  const [script, setScript] = useState('A short, premium voiceover that turns a product story into a reason to care.');
  return (
    <div className="voiceover" data-analytics-id="component-voiceover">
      <header>
        <span className="ui-eyebrow">Voiceover</span>
        <h1 className="ui-title">Voiceover studio</h1>
        <p className="ui-muted">Pick a voice, paste your script, generate, and drop the result into your project.</p>
      </header>

      <section className="ui-card">
        <h2 className="ui-title">Voices</h2>
        <div className="voiceover__voices" role="radiogroup" aria-label="Voice">
          {VOICES.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={voice === v.id}
              className={'voiceover__voice' + (voice === v.id ? ' voiceover__voice--active' : '')}
              onClick={() => setVoice(v.id)}
            >
              <span className="voiceover__voiceIcon" aria-hidden="true"><Mic size={18} /></span>
              <strong>{v.label}</strong>
              <span className="ui-muted">{v.accent} · {v.pace}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ui-card">
        <h2 className="ui-title">Script</h2>
        <textarea
          className="ui-textarea"
          rows={6}
          value={script}
          onChange={(e) => setScript(e.target.value)}
        />
        <p className="ui-muted">{(script.trim().split(/\s+/).filter(Boolean).length)} words · ~{Math.max(1, Math.round(script.length / 800))}s preview</p>
      </section>

      <footer className="voiceover__footer">
        <button type="button" className="ui-btn ui-btn--secondary ui-btn--md">
          <Play size={14} /> Preview
        </button>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Sparkles size={14} /> Generate voiceover <ArrowRight size={14} />
        </button>
      </footer>
    </div>
  );
}
