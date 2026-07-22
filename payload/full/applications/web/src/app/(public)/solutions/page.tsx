import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BriefcaseBusiness, Megaphone, ShoppingBag, Sparkles, Store, Users } from 'lucide-react';
import { PageHero } from '@/components/marketing/PageHero';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = {
  title: 'AI Media Solutions by Team | Kalpivo',
  description: 'Purpose-built AI media workflows for ecommerce, agencies, creators, marketing teams and local businesses.',
};

const solutions = [
  { title: 'Ecommerce', body: 'Turn product images into campaign-ready stills, videos and marketplace formats.', href: '/solutions/ecommerce', icon: ShoppingBag },
  { title: 'Agencies', body: 'Run many brands, reviewers and deliverables without losing project context.', href: '/solutions/agencies', icon: BriefcaseBusiness },
  { title: 'Creators', body: 'Generate, edit and repurpose content without a production crew.', href: '/solutions/creators', icon: Sparkles },
  { title: 'Marketing teams', body: 'Keep brand assets, approvals and channel exports in one workflow.', href: '/solutions/marketing', icon: Megaphone },
  { title: 'Local business', body: 'Create polished promotions, explainers and social media in-house.', href: '/solutions/local-business', icon: Store },
  { title: 'FMCG teams', body: 'Protect packs, product details and approved claims across every scene.', href: '/solutions/fmcg', icon: Users },
] as const;

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Solutions by team"
        title="Creative workflows shaped around the work you actually ship."
        subtitle="Kalpivo gives each team a clear starting point while keeping products, brands, projects and approvals connected."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'Talk to sales', href: '/contact' }}
        asset="ast2"
      />
      <section className="band">
        <div className="band__inner">
          <header className="sectionLead">
            <span>Choose your workflow</span>
            <h2>One platform. Different paths to a finished campaign.</h2>
            <p>Every solution uses the same shared assets, model controls, review history and export pipeline.</p>
          </header>
          <div className="solutionGrid">
            {solutions.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="solutionCard ui-card ui-card--md">
                  <Icon size={22} aria-hidden="true" />
                  <h2 className="ui-title">{item.title}</h2>
                  <p className="ui-muted">{item.body}</p>
                  <span className="ui-btn ui-btn--link ui-btn--sm">Explore <ArrowRight size={14} aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <ConversionBand
        cream
        title="Need a workflow shaped around your team?"
        body="Tell us what you produce, how you review it and where it needs to ship."
        primaryCta={{ label: 'Talk to sales', href: '/contact' }}
        secondaryCta={{ label: 'Start free', href: '/signup' }}
      />
    </>
  );
}
