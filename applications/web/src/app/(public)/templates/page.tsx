import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { TemplateCarousel, DEFAULT_TEMPLATES } from '@/components/marketing/TemplateCarousel';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = { title: 'AI Media Templates | Kalpivo', description: 'Browse product-ad, social-video, ecommerce and tutorial templates with clear credit estimates and editable settings.' };

const filters = ['Search', 'Industry', 'Platform', 'Aspect ratio', 'Free / Premium'] as const;
const categories = ['Trending', 'Recently added', 'Product ads', 'Social videos', 'Ecommerce', 'Tutorials', 'Saved templates'] as const;

export default function TemplatesPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Kalpivo AI Media Templates', url: new URL('/templates', siteUrl).toString() }} />
      <PageHero eyebrow="Template library" title="Start faster with ready-to-customize templates." subtitle="Templates carry prompts, brand defaults, aspect ratios and credit estimates while every card remains functional, searchable HTML." primaryCta={{ label: 'Browse templates', href: '#library' }} secondaryCta={{ label: 'Start from scratch', href: '/signup' }} asset="ast5" priority />
      <section id="library" className="band band--cream">
        <div className="band__inner templateLibrary">
          <div className="templateLibrary__filters" role="group" aria-label="Template filters">
            {filters.map((filter) => <button key={filter} type="button" className="ui-btn ui-btn--secondary ui-btn--sm">{filter}</button>)}
          </div>
          <nav className="templateLibrary__categories" aria-label="Template categories">
            {categories.map((category, index) => <button key={category} type="button" className={`ui-tabs__tab${index === 0 ? ' ui-tabs__tab--active' : ''}`}>{category}</button>)}
          </nav>
          <TemplateCarousel templates={DEFAULT_TEMPLATES.map((template) => ({ ...template, popularity: undefined }))} />
        </div>
      </section>
      <FAQSection title="Template questions" items={[
        { q: 'Are the template cards real HTML?', a: 'Yes. The generated product visual illustrates the library concept, but search, filters, cards and actions are semantic UI.' },
        { q: 'Do you show popularity counts?', a: 'Only when they are calculated from actual usage. No hard-coded popularity claims are displayed.' },
        { q: 'Can I save a customized template?', a: 'Yes. Save prompts, brand defaults, aspect ratio and export settings for your workspace.' },
      ]} />
      <ConversionBand cream title="Start with a useful structure, then make it yours." primaryCta={{ label: 'Browse templates', href: '#library' }} secondaryCta={{ label: 'Start creating', href: '/signup' }} />
    </>
  );
}
