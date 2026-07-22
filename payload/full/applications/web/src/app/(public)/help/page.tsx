import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'Kalpivo Help Centre', description: 'Help for workspaces, generation jobs, assets, billing, credits, API, exports and troubleshooting.' };

export default function HelpPage() {
  return (
    <>
      <PageHero eyebrow="Help centre" title="Answers for the work in front of you." subtitle="Workspace setup, generation jobs, assets, billing, credits, exports, API and troubleshooting." primaryCta={{ label: 'Contact support', href: '/contact?intent=support' }} secondaryCta={{ label: 'Browse resources', href: '/resources' }} asset="ast1" />
      <FAQSection id="api" title="Popular help topics" items={[
        { q: 'How do generation jobs work?', a: 'Long-running generation work is queued. The jobs view shows progress, failures, retries and completed outputs.' },
        { q: 'Where are my assets stored?', a: 'Permanent assets live in object storage and durable database records. Redis is never used as permanent storage.' },
        { q: 'How do credits work?', a: 'The creation screen shows an estimate before generation. Actual use depends on model, duration, resolution and retries.' },
        { q: 'Can I use the API?', a: 'API and webhook support is available for configured deployments. Use scoped credentials and verify webhook signatures.' },
        { q: 'What should I include in a support request?', a: 'Include the job or project identifier and what you expected. Do not send API keys, prompts containing secrets or customer media.' },
      ]} />
      <ConversionBand cream title="Still stuck?" body="Send the job or project identifier and a clear description of what happened." primaryCta={{ label: 'Contact support', href: '/contact?intent=support' }} />
    </>
  );
}
