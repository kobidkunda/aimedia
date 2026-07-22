'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

export function ProductAdCalculator() {
  const [products, setProducts] = useState(1);
  const [scenes, setScenes] = useState(5);
  const [formats, setFormats] = useState(3);
  const [languages, setLanguages] = useState(1);
  const credits = useMemo(() => Math.max(120, products * scenes * formats * languages * 40), [products, scenes, formats, languages]);
  const recommended = credits <= 400 ? 'Creator' : credits <= 1200 ? 'Pro' : 'Agency';

  const input = (label: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <label className="ui-field">
      <span className="ui-field__label">{label}</span>
      <input className="ui-input ui-numeric" type="number" min={min} max={max} value={value} onChange={(e) => set(Math.min(max, Math.max(min, Number(e.target.value) || min)))} />
    </label>
  );

  return (
    <section className="productAdCalculator ui-card ui-card--lg" aria-labelledby="product-ad-calculator-title">
      <header><span className="ui-eyebrow">Campaign estimate</span><h2 id="product-ad-calculator-title" className="ui-display-md">Plan the campaign before you generate.</h2><p className="ui-muted">This is an estimate. Model choice, duration, resolution and retries can change actual credit use.</p></header>
      <div className="productAdCalculator__grid">
        {input('Number of products', products, setProducts, 1, 50)}
        {input('Scenes per product', scenes, setScenes, 1, 20)}
        {input('Output formats', formats, setFormats, 1, 8)}
        {input('Languages', languages, setLanguages, 1, 20)}
      </div>
      <div className="productAdCalculator__result">
        <div><span>Estimated credits</span><strong className="ui-numeric">{credits.toLocaleString()}</strong></div>
        <div><span>Recommended plan</span><strong>{recommended}</strong></div>
        <Link href={`/signup?plan=${recommended.toLowerCase()}&intent=product-ad`} className="ui-btn ui-btn--primary ui-btn--md">Start with {recommended}</Link>
      </div>
    </section>
  );
}
