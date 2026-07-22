import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'Kalpivo Enterprise', description: 'Enterprise AI media workflows with team collaboration, governance, analytics, private storage and volume pricing.' };

export default function EnterprisePage() {
  return (
    <>
      <PageHero eyebrow="Kalpivo Enterprise" title="Creative production with the controls larger teams need." subtitle="Coordinate teams, clients, brands and approvals with private storage, role-based access, audit history and volume capacity." primaryCta={{ label: 'Contact sales', href: '/contact?intent=enterprise' }} secondaryCta={{ label: 'Read trust centre', href: '/trust' }} asset="ast10" priority />
      <FeatureBand eyebrow="Team collaboration" title="Create, review and approve together." body="Share projects, collect comments, annotate timelines, manage approvals and preserve version history." bullets={['Client review links', 'Comments and timeline annotations', 'Approvals and export control']} asset="ast10" />
      <FeatureBand eyebrow="Permissions and governance" title="Control access without slowing the work." body="Workspace roles, private storage, audit history and configurable retention keep creative work accountable." bullets={['Role-based permissions', 'Auditable sensitive actions', 'Retention and deletion controls']} asset="ast9" align="left" cream />
      <FeatureBand eyebrow="Analytics and ROI" title="Measure output, turnaround and credit efficiency." body="Understand campaign volume, team throughput, exports and cost comparisons using verified platform data." bullets={['Campaign and asset output', 'Turnaround time and team throughput', 'Credit efficiency and export reporting']} asset="ast7" />
      <ConversionBand cream title="Plan an enterprise rollout around your real workflow." body="Discuss volume credits, storage, access, procurement and support." primaryCta={{ label: 'Contact sales', href: '/contact?intent=enterprise' }} secondaryCta={{ label: 'Compare plans', href: '/pricing' }} />
    </>
  );
}
