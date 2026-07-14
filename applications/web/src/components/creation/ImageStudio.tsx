'use client';

import { useState } from 'react';
import { ArrowRight, ImageIcon, Sparkles, Wand2 } from 'lucide-react';
import { Field, Input, Select, Textarea } from '@iss/ui';

const ASPECTS = [
  { id: '1:1', label: '1:1 Square' },
  { id: '16:9', label: '16:9 Widescreen' },
  { id: '9:16', label: '9:16 Vertical' },
  { id: '4:5', label: '4:5 Portrait' },
];

const MODELS = [
  { id: 'hero-4', label: 'Hero 4 — premium stills' },
  { id: 'motion-pro', label: 'Motion Pro — premium motion' },
  { id: 'lite-draft', label: 'Lite Draft — concept drafts' },
];

export function ImageStudio() {
  const [prompt, setPrompt] = useState('Studio hero shot of a ceramic water bottle, soft morning light, eucalyptus leaves on a cream backdrop');
  const [aspect, setAspect] = useState('1:1');
  const [model, setModel] = useState('hero-4');
  const [variations, setVariations] = useState(4);
  const [negative, setNegative] = useState('');
  const [seed, setSeed] = useState('');
  const [history, setHistory] = useState<Array<{ id: string; label: string; tone: 'good' | 'bad' | 'neutral' }>>([]);

  const generate = () => {
    const id = `v_${Date.now()}`;
    setHistory((h) => [
      { id, label: `${aspect} · ${model} · ${variations} variations`, tone: 'neutral' },
      ...h,
    ]);
  };

  return (
    <div className="studio" data-analytics-id="component-image-studio">
      <header className="studio__head">
        <div>
          <span className="ui-eyebrow">Image studio</span>
          <h1 className="ui-title">Generate image</h1>
          <p className="ui-muted">Three-column composition. Prompt + references on the left, result canvas in the centre, history on the right.</p>
        </div>
      </header>

      <div className="studio__grid">
        <section className="studio__panel studio__panel--left" aria-label="Prompt and parameters">
          <Field id="prompt" label="Prompt" required>
            <Textarea id="prompt" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          </Field>
          <Field id="negative" label="Negative prompt" hint="What to avoid in the output.">
            <Textarea id="negative" rows={2} value={negative} onChange={(e) => setNegative(e.target.value)} placeholder="blurry, low-resolution, harsh shadows" />
          </Field>
          <div className="studio__row">
            <Field id="aspect" label="Aspect ratio">
              <Select id="aspect" value={aspect} onChange={(e) => setAspect(e.target.value)}>
                {ASPECTS.map((a) => (<option key={a.id} value={a.id}>{a.label}</option>))}
              </Select>
            </Field>
            <Field id="model" label="Model">
              <Select id="model" value={model} onChange={(e) => setModel(e.target.value)}>
                {MODELS.map((m) => (<option key={m.id} value={m.id}>{m.label}</option>))}
              </Select>
            </Field>
            <Field id="variations" label="Variations">
              <Input id="variations" type="number" min={1} max={8} value={variations} onChange={(e) => setVariations(Math.max(1, Math.min(8, Number(e.target.value) || 1)))} />
            </Field>
            <Field id="seed" label="Seed (optional)">
              <Input id="seed" value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Any integer" />
            </Field>
          </div>
          <button type="button" className="ui-btn ui-btn--primary ui-btn--lg" onClick={generate} data-analytics-id="image-generate">
            <Sparkles size={16} /> Generate <ArrowRight size={14} />
          </button>
          <p className="ui-muted studio__estimate">
            <Wand2 size={12} /> Estimated cost: <strong className="ui-numeric">{variations * 4}</strong> credits · ~{Math.max(1, variations * 8)}s
          </p>
        </section>

        <section className="studio__panel studio__panel--center" aria-label="Result canvas">
          <div className="ui-media-preview" role="img" aria-label="Generated image canvas">
            <div className="studio__canvasEmpty">
              <ImageIcon size={48} aria-hidden="true" />
              <h2 className="ui-title">Generate to see the result</h2>
              <p className="ui-muted">Mock provider renders deterministic placeholders until real providers are configured.</p>
            </div>
          </div>
          <div className="ui-comparison" aria-label="Before/after comparison">
            <div className="ui-comparison__panel">Reference</div>
            <div className="ui-comparison__panel" style={{ clipPath: 'inset(0 0 0 50%)' }}>Generation</div>
            <span className="ui-comparison__handle" style={{ left: '50%' }} />
          </div>
          <p className="ui-muted studio__legend">Compare mode is on by default. Drag the handle in the editor to slide between reference and generation.</p>
        </section>

        <section className="studio__panel studio__panel--right" aria-label="History and versions">
          <h2 className="ui-title">History</h2>
          {history.length === 0 ? (
            <p className="ui-muted">No generations yet.</p>
          ) : (
            <ol className="studio__history">
              {history.map((h) => (
                <li key={h.id} className="studio__historyItem">
                  <span className={`ui-badge ui-badge--${h.tone}`}>{h.tone}</span>
                  <strong>{h.label}</strong>
                  <small className="ui-muted">just now</small>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
