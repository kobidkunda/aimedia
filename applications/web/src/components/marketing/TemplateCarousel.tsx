import type { ReactNode } from 'react';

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
  { id: 'hero', title: 'Ecommerce hero shot', category: 'Product', credits: 4, popularity: 1280, preview: <div className="ui-media-tile__placeholder">Product</div> },
  { id: 'carousel', title: 'Brand carousel (5 scenes)', category: 'Social', credits: 14, popularity: 942, preview: <div className="ui-media-tile__placeholder">Carousel</div> },
  { id: 'video-ad', title: '15s product video', category: 'Video', credits: 38, popularity: 1820, preview: <div className="ui-media-tile__placeholder">Video</div> },
  { id: 'voice', title: 'Voiceover explainer', category: 'Audio', credits: 12, popularity: 410, preview: <div className="ui-media-tile__placeholder">Audio</div> },
  { id: 'logo', title: 'Logo concepts (4x)', category: 'Brand', credits: 8, popularity: 720, preview: <div className="ui-media-tile__placeholder">Logo</div> },
  { id: 'watermark', title: 'Visible watermark removal', category: 'Utility', credits: 6, popularity: 540, preview: <div className="ui-media-tile__placeholder">Watermark</div> },
];
