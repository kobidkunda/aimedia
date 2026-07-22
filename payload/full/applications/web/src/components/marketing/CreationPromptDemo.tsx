'use client';

import { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const SAMPLE_PROMPTS = [
  'Studio hero of a ceramic water bottle, soft morning light, eucalyptus leaves on a cream backdrop',
  'Lifestyle portrait of a chef cooking pasta in a sunlit kitchen, shallow depth of field',
  'Cozy bookshop window display, autumn rain, soft warm lights, 35mm film grain',
  'Top-down flat lay of a luxury skincare set on marble, soft shadows, editorial palette',
];

export function CreationPromptDemo() {
  const [value, setValue] = useState(SAMPLE_PROMPTS[0]);
  return (
    <div className="creationPromptDemo ui-card ui-card--lg">
      <div className="creationPromptDemo__head">
        <span className="ui-eyebrow">Try a prompt</span>
        <h2 className="ui-title">Describe the image. Refine. Export.</h2>
      </div>
      <div className="creationPromptDemo__input">
        <Sparkles size={16} aria-hidden="true" />
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Prompt"
          rows={3}
        />
        <Link href="/app/create/image" className="ui-btn ui-btn--primary ui-btn--md">
          Generate <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <div className="creationPromptDemo__examples">
        {SAMPLE_PROMPTS.map((p) => (
          <button key={p} type="button" className="creationPromptDemo__chip" onClick={() => setValue(p)}>
            {p}
          </button>
        ))}
      </div>
      <p className="ui-muted creationPromptDemo__hint">
        Runs against the mock AI provider in development. Production runs route to your configured providers.
      </p>
    </div>
  );
}
