import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'Creative Collaboration | Kalpivo', description: 'Project review links, comments, timeline annotations, approvals, roles, shared assets, export control and version history.' };

export default function CollaborationPage() {
  return (
    <>
      <PageHero eyebrow="Collaboration" title="Create, review and approve in one workspace." subtitle="Keep project review links, comments, timeline annotations, approvals, shared assets and version history connected to the work." primaryCta={{ label: 'Start collaborating', href: '/signup?intent=team' }} secondaryCta={{ label: 'See enterprise', href: '/enterprise' }} asset="ast10" priority />
      <FeatureBand eyebrow="Review in context" title="Feedback stays attached to the scene it refers to." body="Clients and teammates can comment on a project review link, annotate a timeline and approve or request changes." bullets={['Review links and client access', 'Comments and timeline annotations', 'Approval state and export control']} asset="ast10" />
      <FeatureBand eyebrow="Accountability" title="Know who changed, approved and exported each version." body="Workspace roles and version history make the project understandable after the meeting is over." bullets={['Workspace members and roles', 'Version history', 'Shared assets and export permissions']} asset="ast9" align="left" cream />
      <ConversionBand title="Give every reviewer one clear place to respond." primaryCta={{ label: 'Start collaborating', href: '/signup?intent=team' }} secondaryCta={{ label: 'Talk to sales', href: '/contact' }} />
    </>
  );
}
