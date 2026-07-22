import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Film, LifeBuoy, ShieldCheck } from 'lucide-react';
import { PageHero } from '@/components/marketing/PageHero';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = {
  title: 'AI Media Resources and Guides | Kalpivo',
  description: 'Practical guides for prompts, product ads, video generation, editing, collaboration, credits and safe publishing.',
};

const resources = [
  { title: 'Product-ad playbook', body: 'Structure a brief, lock product details, build a storyboard and export every channel format.', href: '/product-ad-generator', icon: Film },
  { title: 'Prompt and model guide', body: 'Choose the right model, aspect ratio and prompt structure for the result you need.', href: '/models', icon: BookOpen },
  { title: 'Trust and safe publishing', body: 'Understand storage, access, provenance, moderation and review controls.', href: '/trust', icon: ShieldCheck },
  { title: 'Help centre', body: 'Setup, billing, credits, troubleshooting and workflow documentation.', href: '/help', icon: LifeBuoy },
] as const;

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Guides and resources"
        title="Practical help for shipping better media."
        subtitle="Clear guides for the creative decisions you make in Kalpivo — from first prompt to approved export."
        primaryCta={{ label: 'Browse the help centre', href: '/help' }}
        secondaryCta={{ label: 'Read the journal', href: '/blog' }}
        asset="ast5"
      />
      <section className="band">
        <div className="band__inner">
          <div className="resourceGrid">
            {resources.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="resourceCard ui-card ui-card--md">
                  <Icon size={22} aria-hidden="true" />
                  <h2 className="ui-title">{item.title}</h2>
                  <p className="ui-muted">{item.body}</p>
                  <span className="ui-btn ui-btn--link ui-btn--sm">Open guide <ArrowRight size={14} aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <ConversionBand cream title="Need help with a specific workflow?" body="The help centre covers setup, jobs, assets, billing, credits and export." primaryCta={{ label: 'Visit help centre', href: '/help' }} secondaryCta={{ label: 'Contact support', href: '/contact?intent=support' }} />
    </>
  );
}
