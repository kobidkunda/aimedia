import type { ReactNode } from 'react';
import { Image as ImageIcon, Layers3, Mic, Play, ShieldCheck, Sparkles } from 'lucide-react';

export interface TemplateCard {
  id: string;
  title: string;
  category: string;
  preview: ReactNode;
  credits: number;
  popularity?: number;
}

export interface TemplateCarouselProps {
  templates: TemplateCard[];
}

export function TemplateCarousel({ templates }: TemplateCarouselProps) {
  return (
    <section className="templateCarousel">
      <header>
        <span className="ui-eyebrow">Trending templates</span>
        <h2 className="ui-display-md">Start from a template. Ship in minutes.</h2>
        <p className="ui-muted">Templates carry prompts, brand defaults, aspect ratios and credit estimates.</p>
      </header>
      <div className="templateCarousel__rail">
        {templates.map((t) => (
          <article key={t.id} className="templateCarousel__card ui-card">
            <div className="templateCarousel__preview">{t.preview}</div>
            <div className="templateCarousel__body">
              <span className="ui-eyebrow ui-eyebrow--muted">{t.category}</span>
              <h3 className="ui-subtitle">{t.title}</h3>
              <div className="templateCarousel__meta">
                <span className="ui-numeric">{t.credits} credits</span>
                {t.popularity !== undefined && <span className="ui-muted">{t.popularity.toLocaleString()} teams using it</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export const DEFAULT_TEMPLATES: TemplateCard[] = [
  { id: 'hero', title: 'Ecommerce hero shot', category: 'Product', credits: 4, preview: <div className="templatePreview templatePreview--product"><ImageIcon size={28} aria-hidden="true" /><span>Product hero</span></div> },
  { id: 'carousel', title: 'Brand carousel (5 scenes)', category: 'Social', credits: 14, preview: <div className="templatePreview templatePreview--social"><Layers3 size={28} aria-hidden="true" /><span>5-scene carousel</span></div> },
  { id: 'video-ad', title: '15s product video', category: 'Video', credits: 38, preview: <div className="templatePreview templatePreview--video"><Play size={28} aria-hidden="true" /><span>15-second video</span></div> },
  { id: 'voice', title: 'Voiceover explainer', category: 'Audio', credits: 12, preview: <div className="templatePreview templatePreview--audio"><Mic size={28} aria-hidden="true" /><span>Voiceover explainer</span></div> },
  { id: 'logo', title: 'Logo concepts (4x)', category: 'Brand', credits: 8, preview: <div className="templatePreview templatePreview--brand"><Sparkles size={28} aria-hidden="true" /><span>Logo concepts</span></div> },
  { id: 'watermark', title: 'Visible watermark workflow', category: 'Utility', credits: 6, preview: <div className="templatePreview templatePreview--utility"><ShieldCheck size={28} aria-hidden="true" /><span>Watermark workflow</span></div> },
];
