import Link from 'next/link';
import { Image as ImageIcon, Megaphone, Mic, Scissors, Sparkles, Video } from 'lucide-react';
import type { ReactNode } from 'react';

const OUTCOMES: Array<{
  id: string;
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'product-ad', title: 'Product advertisement', description: 'Hero, storyboard, copy and export in one flow.', href: '/app/create/product-ad', icon: Megaphone },
  { id: 'video', title: 'Generate video', description: 'Text-to-video, image-to-video, first/last frame.', href: '/app/create/video', icon: Video },
  { id: 'image', title: 'Generate image', description: 'Studio-quality stills with brand locks.', href: '/app/create/image', icon: ImageIcon },
  { id: 'animate', title: 'Animate image', description: 'Subtle motion without losing composition.', href: '/app/create/video', icon: Sparkles },
  { id: 'joiner', title: 'Join clips', description: 'Smart joiner that handles seams and color.', href: '/app/create/joiner', icon: Scissors },
  { id: 'voiceover', title: 'Voiceover', description: 'Studio voices in any language.', href: '/app/create/voiceover', icon: Mic },
];

export function OutcomeSelector() {
  return (
    <section className="outcomeSelector">
      <header>
        <span className="ui-eyebrow">Start with an outcome</span>
        <h2 className="ui-display-md">Pick a result. We will route you to the right studio.</h2>
        <p className="ui-muted">Every creation path keeps your brand, products, characters and history in sync.</p>
      </header>
      <div className="outcomeSelector__grid">
        {OUTCOMES.map((o) => {
          const Icon = o.icon;
          return (
            <Link key={o.id} href={o.href} className="outcomeSelector__card ui-card ui-card--md">
              <span className="outcomeSelector__icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <h3 className="ui-title">{o.title}</h3>
              <p className="ui-muted">{o.description}</p>
              <span className="ui-btn ui-btn--link ui-btn--sm">
                Open <ArrowRightInline />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function ArrowRightInline() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
