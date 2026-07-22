import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { ModelComparison, DEFAULT_MODELS } from '@/components/marketing/ModelComparison';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'AI Media Models | Kalpivo', description: 'Compare image and video models by quality, speed, cost and best use case.' };

export default function ModelsPage() {
  return (
    <>
      <PageHero eyebrow="AI models" title="Choose the model that fits the work." subtitle="Compare quality, speed, credit cost and best use case before generation. Availability depends on configured providers." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Generate video', href: '/ai-video-generator' }} asset="ast3" />
      <section className="band band--inverse"><div className="band__inner"><ModelComparison models={DEFAULT_MODELS} /></div></section>
      <ConversionBand cream title="See the estimate before every run." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Compare pricing', href: '/pricing' }} />
    </>
  );
}
