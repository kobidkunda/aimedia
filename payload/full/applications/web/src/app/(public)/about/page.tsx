import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = {
  title: 'About Kalpivo',
  description: 'Kalpivo is building a connected AI creative operating system for teams that care about craft, control and commercial usefulness.',
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Kalpivo"
        title="Creative ambition without production chaos."
        subtitle="We are building a connected AI creative operating system for teams that care about craft, control, safety and commercial usefulness."
        primaryCta={{ label: 'Explore the platform', href: '/features' }}
        secondaryCta={{ label: 'Contact us', href: '/contact' }}
        asset="ast1"
      />
      <FeatureBand
        eyebrow="Our product north star"
        title="Discover. Try. Create. Refine. Organise. Collaborate. Export. Measure."
        body="Every part of Kalpivo should help a visitor understand value, help a new customer reach a useful result, or help an active team finish work without losing context."
        bullets={['Value and progress before purchase pressure', 'Transparent credits, limits and ownership', 'Trust claims backed by evidence']}
        asset="ast10"
      />
      <FeatureBand
        eyebrow="How we build"
        title="Premium craftsmanship with operational discipline."
        body="Marketing stays editorial and spacious. The product becomes focused and practical. Long-running work is queued, permanent data stays in PostgreSQL and object storage, and Redis remains ephemeral."
        bullets={['One connected workspace, not isolated generators', 'Clear failure states and recovery paths', 'Accessibility and reduced motion by default']}
        asset="ast9"
        align="left"
        cream
      />
      <ConversionBand title="Help shape the future of Kalpivo." body="Tell us what you create and where your current workflow breaks." primaryCta={{ label: 'Contact the team', href: '/contact' }} secondaryCta={{ label: 'Start creating', href: '/signup' }} />
    </>
  );
}
