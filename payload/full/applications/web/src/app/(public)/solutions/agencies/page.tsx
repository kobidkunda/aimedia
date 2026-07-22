import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'AI Media for Agencies | Kalpivo', description: 'Run many brands, reviewers and deliverables with shared projects, analytics, approvals and export control.' };

export default function AgenciesPage() {
  return (
    <>
      <PageHero eyebrow="For agencies" title="More campaigns without losing control of the review loop." subtitle="Run many brands, collaborators and deliverables from shared projects with clear credit estimates, version history and client approvals." primaryCta={{ label: 'Start an agency workspace', href: '/signup?intent=agency' }} secondaryCta={{ label: 'Talk to sales', href: '/contact?intent=agency' }} asset="ast7" priority />
      <FeatureBand eyebrow="Multi-brand workflow" title="Keep each client, project and brand context separate." body="Brand kits, product locks, project assets and approved copy travel with the campaign." bullets={['Workspace and project roles', 'Brand and product locks', 'Client review links']} asset="ast10" />
      <FeatureBand eyebrow="Business visibility" title="Measure output, turnaround and credit efficiency." body="Track how much work ships, how quickly it moves through review and where credits are being used." bullets={['Campaign volume and exports', 'Turnaround time', 'Credit efficiency']} asset="ast7" align="left" cream />
      <ConversionBand title="Plan an agency workflow around your client load." primaryCta={{ label: 'Start an agency workspace', href: '/signup?intent=agency' }} secondaryCta={{ label: 'Contact sales', href: '/contact?intent=agency' }} />
    </>
  );
}
