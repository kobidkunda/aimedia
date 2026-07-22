import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'Creative Analytics | Kalpivo', description: 'Measure campaign results, credit efficiency, downloads, exports, team output, turnaround time and cost comparisons.' };

export default function AnalyticsPage() {
  return (
    <>
      <PageHero eyebrow="Creative analytics" title="Measure the work without inventing the value." subtitle="Track campaign results, credit efficiency, downloads, exports, team output, turnaround time and cost comparisons using verified platform data." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Explore agency workflows', href: '/solutions/agencies' }} asset="ast7" priority />
      <FeatureBand eyebrow="Clear reporting" title="Every metric needs a source and context." body="Sample dashboards are labelled as samples. Customer data appears only with authorization. No generated image text is treated as evidence." bullets={['Campaign and asset output', 'Credit efficiency and turnaround time', 'Exports and team throughput']} asset="ast7" />
      <ConversionBand cream title="Make creative output visible to the whole team." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Talk to sales', href: '/contact' }} />
    </>
  );
}
