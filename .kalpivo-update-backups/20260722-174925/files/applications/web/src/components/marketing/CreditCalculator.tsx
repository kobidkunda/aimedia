'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

const ACTIVITY_COST = {
  image: 4,
  video: 38,
  voiceover: 12,
  watermark: 6,
} as const;

type Activity = keyof typeof ACTIVITY_COST;

export function CreditCalculator() {
  const [image, setImage] = useState(20);
  const [video, setVideo] = useState(4);
  const [voiceover, setVoiceover] = useState(2);
  const [watermark, setWatermark] = useState(1);

  const total = useMemo(
    () => image * ACTIVITY_COST.image + video * ACTIVITY_COST.video + voiceover * ACTIVITY_COST.voiceover + watermark * ACTIVITY_COST.watermark,
    [image, video, voiceover, watermark],
  );

  const field = (label: string, value: number, set: (n: number) => void, suffix: string) => (
    <label className="ui-field">
      <span className="ui-field__label">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
        className="ui-input"
      />
      <span className="ui-field__hint">per month · {suffix}</span>
    </label>
  );

  return (
    <section className="creditCalculator ui-card ui-card--lg">
      <div>
        <span className="ui-eyebrow">Credit calculator</span>
        <h2 className="ui-display-md">Estimate the credits your team will need.</h2>
        <p className="ui-muted">Figures are directionally accurate against published model costs.</p>
      </div>
      <div className="creditCalculator__grid">
        {field('Image generations', image, setImage, `${ACTIVITY_COST.image} credits / image`)}
        {field('Video generations', video, setVideo, `${ACTIVITY_COST.video} credits / video`)}
        {field('Voiceover minutes', voiceover, setVoiceover, `${ACTIVITY_COST.voiceover} credits / minute`)}
        {field('Watermark removals', watermark, setWatermark, `${ACTIVITY_COST.watermark} credits / removal`)}
      </div>
      <div className="creditCalculator__total">
        <span>Estimated monthly usage</span>
        <strong className="ui-numeric">{total.toLocaleString()} credits</strong>
      </div>
      <div className="creditCalculator__actions">
        <Link href="/pricing" className="ui-btn ui-btn--primary ui-btn--md">
          See matching plans
        </Link>
        <Link href="/signup" className="ui-btn ui-btn--ghost ui-btn--md">
          Start with 80 free credits
        </Link>
      </div>
    </section>
  );
}
