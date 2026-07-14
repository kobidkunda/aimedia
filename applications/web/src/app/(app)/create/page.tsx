import Link from 'next/link';
import { ArrowRight, Film, ImageIcon, Megaphone, Mic, Scissors, Sparkles, Square, Wand2, Workflow } from 'lucide-react';

export const dynamic = 'force-dynamic';

const CREATE_TASKS: Array<{ id: string; title: string; description: string; href: string; icon: React.ComponentType<{ size?: number }>; credits: number; duration: string }> = [
  { id: 'product-ad', title: 'Product advertisement', description: 'Hero, storyboard, copy and export in one flow.', href: '/app/create/product-ad', icon: Megaphone, credits: 38, duration: '~6 min' },
  { id: 'video', title: 'Generate video', description: 'Text-to-video, image-to-video, first/last frame.', href: '/app/create/video', icon: Film, credits: 38, duration: '~3 min' },
  { id: 'image', title: 'Generate image', description: 'Studio-quality stills with brand locks.', href: '/app/create/image', icon: ImageIcon, credits: 4, duration: '~30s' },
  { id: 'director', title: 'Long-video director', description: 'Storyboard, characters, scenes, total cost preview.', href: '/app/create/director', icon: Workflow, credits: 120, duration: '~25 min' },
  { id: 'animate', title: 'Animate image', description: 'Subtle motion without losing composition.', href: '/app/create/video', icon: Sparkles, credits: 24, duration: '~2 min' },
  { id: 'joiner', title: 'Join clips', description: 'Smart joiner that handles seams and color.', href: '/app/create/joiner', icon: Scissors, credits: 12, duration: '~2 min' },
  { id: 'watermark', title: 'Remove visible watermark', description: 'You must own the source media.', href: '/app/create/watermark', icon: Square, credits: 6, duration: '~45s' },
  { id: 'voiceover', title: 'Voiceover', description: 'Studio voices in any language.', href: '/app/create/voiceover', icon: Mic, credits: 12, duration: '~90s' },
];

export default function CreateHubPage() {
  return (
    <div className="createHub" data-analytics-id="page-create-hub">
      <header className="createHub__head">
        <div>
          <span className="ui-eyebrow">Create</span>
          <h1 className="ui-display-md">Pick an outcome, we will route the studio.</h1>
          <p className="ui-muted">Every card shows the required inputs, expected duration and credit estimate up front.</p>
        </div>
      </header>
      <ul className="createHub__grid">
        {CREATE_TASKS.map((t) => {
          const Icon = t.icon;
          return (
            <li key={t.id}>
              <Link href={t.href} className="createHub__card ui-card">
                <span className="createHub__icon" aria-hidden="true"><Icon size={22} /></span>
                <header>
                  <h2 className="ui-title">{t.title}</h2>
                  <p className="ui-muted">{t.description}</p>
                </header>
                <footer>
                  <span className="ui-badge ui-badge--accent"><Wand2 size={12} /> {t.credits} credits</span>
                  <span className="ui-badge ui-badge--neutral">{t.duration}</span>
                  <span className="ui-btn ui-btn--link ui-btn--sm">Open <ArrowRight size={14} /></span>
                </footer>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
