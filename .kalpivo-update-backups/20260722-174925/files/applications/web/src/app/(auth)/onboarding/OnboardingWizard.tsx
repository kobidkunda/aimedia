'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mic, Sparkles, Square, Wand2 } from 'lucide-react';

interface Option<T extends string> {
  id: T;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
}

const GOALS: Array<Option<'product-ad' | 'video' | 'image' | 'voice'>> = [
  { id: 'product-ad', label: 'Product advertisements', description: 'Hero shots, storyboards, ad cuts and exports.', icon: Square },
  { id: 'video', label: 'Long or short video', description: 'Clips, ads, storyboards and joins.', icon: Wand2 },
  { id: 'image', label: 'Image generation', description: 'Studio-quality stills with brand locks.', icon: Sparkles },
  { id: 'voice', label: 'Voiceover & audio', description: 'Studio voices in any language.', icon: Mic },
];

const PLATFORMS: Array<Option<'meta' | 'tiktok' | 'youtube' | 'web' | 'amazon'>> = [
  { id: 'meta', label: 'Meta (Facebook & Instagram)', description: '1:1, 4:5, 9:16 placements.', icon: Sparkles },
  { id: 'tiktok', label: 'TikTok', description: 'Vertical-first 9:16 video.', icon: Sparkles },
  { id: 'youtube', label: 'YouTube', description: '16:9 horizontal with hooks.', icon: Sparkles },
  { id: 'web', label: 'Web & landing pages', description: '16:9 hero, 3:2 product frames.', icon: Sparkles },
  { id: 'amazon', label: 'Amazon & marketplaces', description: '1:1 product hero, infographic layouts.', icon: Sparkles },
];

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<typeof GOALS[number]['id'] | null>(null);
  const [platform, setPlatform] = useState<typeof PLATFORMS[number]['id'] | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const goNext = () => {
    if (step === 1 && goal) setStep(2);
    else if (step === 2 && platform) setStep(3);
  };

  const goBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const finish = async () => {
    setSubmitting(true);
    try {
      await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: { goal, platform } }),
      }).catch(() => null);
      router.push('/app/create');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="onboardingWizard">
      <ol className="onboardingWizard__steps" aria-label="Onboarding progress">
        {[1, 2, 3].map((n) => (
          <li
            key={n}
            className={
              'onboardingWizard__step' +
              (step === n ? ' onboardingWizard__step--active' : '') +
              (step > n ? ' onboardingWizard__step--done' : '')
            }
            aria-current={step === n ? 'step' : undefined}
          >
            <span className="onboardingWizard__marker" aria-hidden="true">{n}</span>
            <span className="onboardingWizard__label">
              {n === 1 ? 'Goal' : n === 2 ? 'Platform' : 'First project'}
            </span>
          </li>
        ))}
      </ol>

      {step === 1 && (
        <fieldset className="onboardingWizard__panel">
          <legend className="ui-title">What are you planning to create first?</legend>
          <div className="onboardingWizard__options">
            {GOALS.map((g) => {
              const Icon = g.icon;
              const active = goal === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  className={'onboardingWizard__option' + (active ? ' onboardingWizard__option--active' : '')}
                  onClick={() => setGoal(g.id)}
                  aria-pressed={active}
                >
                  <span className="onboardingWizard__optionIcon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <strong>{g.label}</strong>
                  <span className="ui-muted">{g.description}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="onboardingWizard__panel">
          <legend className="ui-title">Where will most of this work live?</legend>
          <div className="onboardingWizard__options onboardingWizard__options--compact">
            {PLATFORMS.map((p) => {
              const active = platform === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={'onboardingWizard__option' + (active ? ' onboardingWizard__option--active' : '')}
                  onClick={() => setPlatform(p.id)}
                  aria-pressed={active}
                >
                  <strong>{p.label}</strong>
                  <span className="ui-muted">{p.description}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="onboardingWizard__panel">
          <legend className="ui-title">Start a first project</legend>
          <p className="ui-muted">
            We will create a draft project preloaded with your goal, platform, and the matching model defaults.
            You can rename, share, or delete it at any time.
          </p>
          <div className="onboardingWizard__summary">
            <div>
              <span className="ui-eyebrow">Goal</span>
              <strong>{GOALS.find((g) => g.id === goal)?.label}</strong>
            </div>
            <div>
              <span className="ui-eyebrow">Default platform</span>
              <strong>{PLATFORMS.find((p) => p.id === platform)?.label}</strong>
            </div>
          </div>
        </fieldset>
      )}

      <div className="onboardingWizard__actions">
        {step > 1 && (
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--md" onClick={goBack}>
            Back
          </button>
        )}
        {step < 3 && (
          <button
            type="button"
            className="ui-btn ui-btn--primary ui-btn--md"
            onClick={goNext}
            disabled={(step === 1 && !goal) || (step === 2 && !platform)}
          >
            Continue <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
        {step === 3 && (
          <button
            type="button"
            className="ui-btn ui-btn--primary ui-btn--md"
            onClick={finish}
            disabled={submitting}
            data-analytics-id="onboarding-finish"
          >
            {submitting ? 'Creating your workspace...' : 'Open my workspace'} <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
