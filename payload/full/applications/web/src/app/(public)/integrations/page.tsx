import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = {
  title: 'AI Media Integrations and Automation | Kalpivo',
  description: 'Connect storage, ecommerce, social, publishing, notifications, API and webhooks to your Kalpivo workflow.',
};

const integrations = [
  { name: 'S3-compatible storage', category: 'Storage', status: 'Available', auth: 'Access key', actions: 'Import and export assets', data: 'Object paths and media files', setup: '5–10 min' },
  { name: 'MinIO', category: 'Storage', status: 'Available', auth: 'Access key', actions: 'Import, export and archive', data: 'Object paths and media files', setup: '5–10 min' },
  { name: 'Shopify', category: 'Ecommerce', status: 'Planned', auth: 'OAuth', actions: 'Import products and publish media', data: 'Products, images and collections', setup: '10–15 min' },
  { name: 'Instagram', category: 'Social', status: 'Planned', auth: 'OAuth', actions: 'Publish approved exports', data: 'Account profile and post media', setup: '10 min' },
  { name: 'Slack', category: 'Notifications', status: 'Planned', auth: 'OAuth', actions: 'Send job, review and approval alerts', data: 'Workspace and channel metadata', setup: '5 min' },
  { name: 'Webhooks', category: 'Developer', status: 'Available', auth: 'Signing secret', actions: 'Receive job and asset events', data: 'Event payloads selected by you', setup: '10–20 min' },
] as const;

export default function IntegrationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Integrations and automation"
        title="Connect the systems around your creative workflow."
        subtitle="Every integration clearly states availability, authentication, supported actions, data accessed and setup time."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'View API docs', href: '/help#api' }}
        asset="ast8"
      />
      <section className="band">
        <div className="band__inner">
          <div className="integrationGrid">
            {integrations.map((integration) => (
              <article key={integration.name} className="integrationCard ui-card ui-card--md">
                <header>
                  <div><span className="ui-eyebrow ui-eyebrow--muted">{integration.category}</span><h2 className="ui-title">{integration.name}</h2></div>
                  <span className={`ui-badge ${integration.status === 'Available' ? 'ui-badge--good' : 'ui-badge--neutral'}`}>{integration.status}</span>
                </header>
                <dl>
                  <div><dt>Authentication</dt><dd>{integration.auth}</dd></div>
                  <div><dt>Supported actions</dt><dd>{integration.actions}</dd></div>
                  <div><dt>Data accessed</dt><dd>{integration.data}</dd></div>
                  <div><dt>Setup time</dt><dd>{integration.setup}</dd></div>
                </dl>
                <a className="ui-btn ui-btn--secondary ui-btn--sm" href={integration.status === 'Available' ? '/signup' : '/contact?intent=integration'}>{integration.status === 'Available' ? 'Connect' : 'Join waitlist'}</a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FAQSection
        title="Integration questions"
        items={[
          { q: 'Do planned integrations appear active?', a: 'No. Planned connectors are labelled clearly and cannot be connected until they are released.' },
          { q: 'How are webhook requests secured?', a: 'Webhook deliveries are signed. Validate the signing secret and reject stale timestamps before processing an event.' },
          { q: 'Can I build a custom integration?', a: 'Yes. Use the API and webhooks for custom ingestion, job monitoring and export automation.' },
        ]}
      />
      <ConversionBand cream title="Connect a workflow, not another silo." body="Start with storage and webhooks today. Ask us about planned connectors." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Contact integrations', href: '/contact?intent=integration' }} />
    </>
  );
}
