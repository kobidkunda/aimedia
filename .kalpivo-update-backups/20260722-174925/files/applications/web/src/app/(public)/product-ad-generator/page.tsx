import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { ProductWorkflowDemo } from '@/components/marketing/ProductWorkflowDemo';
import { ProductAdCalculator } from '@/components/marketing/ProductAdCalculator';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'AI Product Ad Generator | Kalpivo', description: 'Upload a product, confirm details, generate a storyboard, create scenes and export every channel format.' };

export default function ProductAdGeneratorPage() {
  return (
    <>
      <PageHero
        eyebrow="AI product ad generator"
        title="From one product image to a complete advertisement."
        subtitle="Upload a product, confirm the details that must stay true, choose a campaign direction, generate scenes and export every format."
        primaryCta={{ label: 'Create a product ad', href: '/signup?intent=product-ad' }}
        secondaryCta={{ label: 'See an example campaign', href: '#workflow' }}
        asset="ast2"
        priority
      />
      <div id="workflow"><ProductWorkflowDemo /></div>
      <section className="band band--cream"><div className="band__inner"><ProductAdCalculator /></div></section>
      <section className="band">
        <div className="band__inner band__inner--three">
          {[
            ['Product lock', 'Protect packaging, logos, labels and product geometry across every generated scene.'],
            ['Storyboard first', 'Review the narrative, scene length and copy before spending credits on final generation.'],
            ['Scene-level control', 'Regenerate one weak scene without paying to rerun the complete campaign.'],
          ].map(([title, body]) => <article key={title} className="ui-card ui-card--md"><h2 className="ui-title">{title}</h2><p className="ui-muted">{body}</p></article>)}
        </div>
      </section>
      <FAQSection title="Product-ad questions" items={[
        { q: 'What product files work best?', a: 'Use a clean, high-resolution PNG or JPEG with the product fully visible. Multiple angles improve consistency.' },
        { q: 'Can I protect specific product details?', a: 'Yes. Confirm the attributes that must not change before storyboarding and generation.' },
        { q: 'Can I export several aspect ratios?', a: 'Yes. Choose square, portrait, landscape and platform-specific variants before export.' },
      ]} />
      <ConversionBand cream title="Turn the product you already have into the campaign you need." primaryCta={{ label: 'Create a product ad', href: '/signup?intent=product-ad' }} secondaryCta={{ label: 'Compare plans', href: '/pricing' }} />
    </>
  );
}
