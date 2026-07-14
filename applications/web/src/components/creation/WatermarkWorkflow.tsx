'use client';

import { useState } from 'react';
import { ArrowRight, ShieldAlert, Sparkles, Upload, Wand2 } from 'lucide-react';

type Stage = 'upload' | 'detect' | 'remove' | 'export';

export function WatermarkWorkflow() {
  const [stage, setStage] = useState<Stage>('upload');
  const [owned, setOwned] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="watermark" data-analytics-id="component-watermark-workflow">
      <header>
        <span className="ui-eyebrow">Watermark</span>
        <h1 className="ui-title">Remove a visible watermark</h1>
        <p className="ui-muted">Designed for assets you own or have permission to edit. ISS verifies ownership before each removal.</p>
      </header>

      <ol className="watermark__steps">
        {(['upload', 'detect', 'remove', 'export'] as Stage[]).map((s, i) => (
          <li key={s} className={'watermark__step' + (stage === s ? ' watermark__step--active' : '')}>
            <span className="watermark__stepIndex" aria-hidden="true">{i + 1}</span>
            <span className="watermark__stepLabel">{s === 'upload' ? 'Upload' : s === 'detect' ? 'Detect' : s === 'remove' ? 'Process' : 'Export'}</span>
          </li>
        ))}
      </ol>

      {error && (
        <div className="ui-page-state ui-page-state--error" role="alert">
          <h2 className="ui-title">We cannot process this asset</h2>
          <p>{error}</p>
        </div>
      )}

      {stage === 'upload' && (
        <section className="ui-card">
          <h2 className="ui-title">Upload the asset</h2>
          <p className="ui-muted">PNG, JPG or WebP up to 25 MB. The original file stays on your device until you submit.</p>
          <label className="watermark__dropzone">
            <Upload size={28} aria-hidden="true" />
            <strong>Drop a file or click to upload</strong>
            <span className="ui-muted">Up to 25 MB · PNG, JPG, WebP</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={() => setStage('detect')} />
          </label>
          <label className="authCheck">
            <input type="checkbox" checked={owned} onChange={(e) => setOwned(e.target.checked)} />
            <span>I own this asset or have written permission to modify it.</span>
          </label>
          <button
            type="button"
            className="ui-btn ui-btn--primary ui-btn--md"
            disabled={!owned}
            onClick={() => {
              if (!owned) {
                setError('You must confirm ownership before ISS will process the asset.');
                return;
              }
              setError(null);
              setStage('detect');
            }}
          >
            Continue <ArrowRight size={14} />
          </button>
        </section>
      )}

      {stage === 'detect' && (
        <section className="ui-card">
          <h2 className="ui-title">Detecting watermark</h2>
          <p className="ui-muted">ISS looks for a single visible watermark and proposes a region. You can adjust it next.</p>
          <div className="ui-progress"><span className="ui-progress__bar ui-progress__bar--indeterminate" /></div>
          <button type="button" className="ui-btn ui-btn--primary ui-btn--md" onClick={() => setStage('remove')}>
            Continue <ArrowRight size={14} />
          </button>
        </section>
      )}

      {stage === 'remove' && (
        <section className="ui-card">
          <h2 className="ui-title">Process</h2>
          <p className="ui-muted">Estimated cost: <strong className="ui-numeric">6</strong> credits · ~45s</p>
          <button type="button" className="ui-btn ui-btn--primary ui-btn--md" onClick={() => setStage('export')}>
            <Wand2 size={14} /> Process now <ArrowRight size={14} />
          </button>
        </section>
      )}

      {stage === 'export' && (
        <section className="ui-page-state ui-page-state--success">
          <Sparkles size={36} aria-hidden="true" />
          <h2 className="ui-title">Watermark removed</h2>
          <p className="ui-muted">The cleaned asset is now in your library. Original is preserved for audit.</p>
          <a className="ui-btn ui-btn--primary ui-btn--md" href="/app/assets">
            Open in library <ArrowRight size={14} />
          </a>
        </section>
      )}

      <footer className="watermark__notice">
        <ShieldAlert size={14} aria-hidden="true" /> ISS will refuse to process assets it cannot verify ownership for. See the
        <a href="/acceptable-use" className="ui-btn ui-btn--link ui-btn--sm"> acceptable use policy</a>.
      </footer>
    </div>
  );
}
