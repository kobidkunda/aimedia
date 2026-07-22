import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact Kalpivo',
  description: 'Contact Kalpivo sales, support, security or partnerships.',
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Kalpivo', url: new URL('/contact', siteUrl).toString() }} />
      <PageHero
        eyebrow="Contact Kalpivo"
        title="Tell us what you are building."
        subtitle="Sales, implementation, security, procurement, support and partnerships. We route your request to the right team."
        primaryCta={{ label: 'Start free', href: '/signup' }}
        secondaryCta={{ label: 'Visit help centre', href: '/help' }}
        asset="ast9"
      />
      <section className="band band--cream">
        <div className="band__inner contactSection">
          <form className="contactForm ui-card ui-card--lg" action="mailto:support@kalpivo.example" method="post" encType="text/plain">
            <header><span className="ui-eyebrow">Send a request</span><h2 className="ui-display-md">How can we help?</h2></header>
            <label className="ui-field"><span className="ui-field__label">Name</span><input className="ui-input" name="name" autoComplete="name" required /></label>
            <label className="ui-field"><span className="ui-field__label">Work email</span><input className="ui-input" type="email" name="email" autoComplete="email" required /></label>
            <label className="ui-field"><span className="ui-field__label">Topic</span><select className="ui-input" name="topic" defaultValue="sales"><option value="sales">Sales and pricing</option><option value="support">Product support</option><option value="security">Security and procurement</option><option value="partnership">Partnerships</option></select></label>
            <label className="ui-field"><span className="ui-field__label">Message</span><textarea className="ui-input" name="message" rows={6} required /></label>
            <button type="submit" className="ui-btn ui-btn--primary ui-btn--lg">Send request</button>
            <p className="ui-field__hint">Do not include prompts, customer media, API keys or other secrets.</p>
          </form>
          <aside className="contactAside">
            <article className="ui-card ui-card--md"><h2 className="ui-title">Sales</h2><p className="ui-muted">Plans, volume credits, implementation and procurement.</p></article>
            <article className="ui-card ui-card--md"><h2 className="ui-title">Support</h2><p className="ui-muted">Workspace, jobs, billing, credits and troubleshooting.</p></article>
            <article className="ui-card ui-card--md"><h2 className="ui-title">Security</h2><p className="ui-muted">Disclosure, data handling, controls and evidence requests.</p></article>
          </aside>
        </div>
      </section>
    </>
  );
}
