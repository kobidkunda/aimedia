import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = {
  title: 'Customer Workflows | Kalpivo',
  description: 'See example ecommerce, agency and FMCG workflows built with the Kalpivo AI media platform.',
};

const examples = [
  { team: 'Ecommerce team', workflow: 'Product launch', outcome: 'Product stills, five-scene video and marketplace exports', note: 'Illustrative workflow' },
  { team: 'Creative agency', workflow: 'Multi-brand production', outcome: 'Shared review links, comments, approvals and versioned exports', note: 'Illustrative workflow' },
  { team: 'FMCG team', workflow: 'Pack-safe campaign', outcome: 'Brand-locked product scenes with audit history and approved copy', note: 'Illustrative workflow' },
] as const;

export default function CustomersPage() {
  return (
    <>
      <PageHero
        eyebrow="Customer workflows"
        title="See how teams move from brief to approved media."
        subtitle="These examples show common Kalpivo workflows. We label sample content clearly and publish customer names or metrics only with permission."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'Talk to sales', href: '/contact' }}
        asset="ast10"
      />
      <section className="band">
        <div className="band__inner band__inner--three">
          {examples.map((example) => (
            <article key={example.team} className="ui-card ui-card--md customerExample">
              <span className="ui-badge ui-badge--neutral">{example.note}</span>
              <h2 className="ui-title">{example.team}</h2>
              <p className="ui-eyebrow ui-eyebrow--muted">{example.workflow}</p>
              <p className="ui-body">{example.outcome}</p>
            </article>
          ))}
        </div>
      </section>
      <ConversionBand
        cream
        title="Build the workflow your team needs."
        body="Start with a product, image, prompt or template. Keep every revision in one project."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'Explore solutions', href: '/solutions' }}
      />
    </>
  );
}
