import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';
import { displayableCompliance } from '@/data/compliance';

export const metadata: Metadata = { title: 'Trust and Security | Kalpivo', description: 'Kalpivo security controls: roles, permissions, audit history, private storage, retention, authentication, backups and incident reporting.' };

export default function TrustPage() {
  const compliance = displayableCompliance();
  return (
    <>
      <PageHero eyebrow="Trust centre" title="Security claims backed by controls and evidence." subtitle="Private object storage, encrypted transport, role-based access, audit history and configurable retention. Certifications appear here only when verified." primaryCta={{ label: 'Contact security', href: '/contact?intent=security' }} secondaryCta={{ label: 'View status', href: '/status' }} asset="ast9" priority />
      <FeatureBand eyebrow="Access and accountability" title="Roles, permissions and auditable workflows." body="Workspace roles limit who can create, approve, export or administer. Audit history records important account and project actions." bullets={['Role-based workspace access', 'Audit history for sensitive actions', 'Review and export approval controls']} asset="ast9" />
      <section className="band band--cream"><div className="band__inner band__inner--three">
        {[
          ['Private storage', 'Permanent media belongs in PostgreSQL-linked object storage, never Redis.'],
          ['Encrypted transport', 'TLS protects supported application and object-storage traffic in transit.'],
          ['Configurable retention', 'Workspace retention and deletion workflows are explicit and auditable.'],
          ['Authentication', 'Sessions, workspace membership and sensitive operations use scoped access controls.'],
          ['Backups and recovery', 'Operational backup and recovery work is handled by queued workers and documented procedures.'],
          ['Security contact', 'Report a concern through the contact page without including secrets or customer media.'],
        ].map(([title, body]) => <article key={title} className="ui-card ui-card--md"><h2 className="ui-title">{title}</h2><p className="ui-muted">{body}</p></article>)}
      </div></section>
      <section className="band"><div className="band__inner"><header className="sectionLead"><span>Certifications</span><h2>Verified evidence only.</h2><p>{compliance.length > 0 ? 'The following certifications have published evidence.' : 'No certification is currently displayed as held. This page will update when publishable evidence is available.'}</p></header></div></section>
      <FAQSection title="Security questions" items={[
        { q: 'Does Kalpivo claim SOC 2 Type II?', a: 'No certification is displayed as held until evidence is verified and approved for publication.' },
        { q: 'Where is permanent media stored?', a: 'In object storage linked to durable records. Redis is used only for ephemeral queues, cache, locks, rate limits and temporary state.' },
        { q: 'How do I report a vulnerability?', a: 'Use the security topic on the contact page. Do not include customer media, credentials or exploit data in an initial message.' },
      ]} />
      <ConversionBand cream title="Need evidence for procurement or security review?" primaryCta={{ label: 'Contact security', href: '/contact?intent=security' }} secondaryCta={{ label: 'View status', href: '/status' }} />
    </>
  );
}
