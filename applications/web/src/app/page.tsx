import Link from 'next/link';
import { PublicShell } from '@/components/shells/PublicShell';
import { GradientHero } from '@/components/marketing/GradientHero';
import { CreationPromptDemo } from '@/components/marketing/CreationPromptDemo';
import { ProofStrip } from '@/components/marketing/ProofStrip';
import { OutcomeSelector } from '@/components/marketing/OutcomeSelector';
import { ProductWorkflowDemo } from '@/components/marketing/ProductWorkflowDemo';
import { ModelComparison, DEFAULT_MODELS } from '@/components/marketing/ModelComparison';
import { CostComparison } from '@/components/marketing/CostComparison';
import { TemplateCarousel, DEFAULT_TEMPLATES } from '@/components/marketing/TemplateCarousel';
import { CaseStudyCard } from '@/components/marketing/CaseStudyCard';
import { PricingPreview } from '@/components/marketing/PricingPreview';
import { CreditCalculator } from '@/components/marketing/CreditCalculator';
import { TrustPanel } from '@/components/marketing/TrustPanel';
import { ContentSafety } from '@/components/marketing/ContentSafety';
import { FinalConversionBand } from '@/components/marketing/FinalConversionBand';
import { BeforeAfter } from '@/components/marketing/BeforeAfter';
import { EthicalUrgencyBanner } from '@/components/marketing/EthicalUrgencyBanner';

export const metadata = {
  title: 'Kalpivo — Every Model. Every Creative. One Platform.',
  description:
    'Generate, edit, organise, collaborate and export premium AI media. Trusted by ambitious ecommerce, agency and creator teams.',
};

export default function HomePage() {
  return (
    <PublicShell mesh>
      <GradientHero
        eyebrow="New: visible watermark workflow"
        title={<>One product.<br />An entire campaign.</>}
        subtitle="Generate, edit, organise, collaborate and export premium AI media in one calm, premium workspace."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'Upload an asset', href: '/app/assets' }}
        creditLine="Start with 80 free credits. No credit card required. Cancel anytime."
        proof={
          <ul className="marketingHero__proofList">
            <li><strong className="ui-numeric">1,200+</strong> active teams</li>
            <li><strong className="ui-numeric">38s</strong> avg. first result</li>
            <li><strong className="ui-numeric">99.95%</strong> uptime</li>
          </ul>
        }
        visual={<CreationPromptDemo />}
      />

      <ProofStrip
        items={[
          { label: 'Active creative teams', value: '1,200+', caption: 'across 22 countries' },
          { label: 'Average time to first result', value: '38s', caption: 'mock + production providers' },
          { label: 'Cost per campaign', value: '-$1,240', caption: 'vs. agency benchmark' },
          { label: 'Customer satisfaction', value: '4.8/5', caption: 'rolling 90-day NPS' },
        ]}
        note="Sample figures from internal cohort studies. Directional, not guarantees."
      />

      <section className="band band--cream">
        <div className="band__inner">
          <CreationPromptDemo />
        </div>
      </section>

      <OutcomeSelector />

      <ProductWorkflowDemo />

      <section className="band band--inverse">
        <div className="band__inner band__inner--two">
          <ModelComparison models={DEFAULT_MODELS} />
        </div>
      </section>

      <section className="band band--cream">
        <div className="band__inner band__inner--two">
          <CostComparison
            oldCost={486}
            newCost={38}
            oldLabel="Agency-produced hero asset"
            newLabel="Kalpivo-generated hero asset"
            unit="asset"
          />
          <BeforeAfter
            before={<div className="ui-media-tile__placeholder">Before</div>}
            after={<div className="ui-media-tile__placeholder">After</div>}
            caption="Drag the handle to see how Kalpivo reframes the same brief."
          />
        </div>
      </section>

      <TemplateCarousel templates={DEFAULT_TEMPLATES} />

      <section className="band">
        <div className="band__inner band__inner--three">
          <CaseStudyCard
            slug="northfield"
            customer="Northfield Goods"
            industry="Ecommerce"
            quote="We replaced a five-day agency cycle with a same-day Kalpivo workflow. Our hero campaign shipped before the deadline."
            metric={{ value: '94%', label: 'faster turnaround' }}
          />
          <CaseStudyCard
            slug="vertex-labs"
            customer="Vertex Labs"
            industry="Agency"
            quote="Our producers run storyboards, variants and exports from one place. The team gets back to creative work."
            metric={{ value: '3.1x', label: 'more variants shipped' }}
          />
          <CaseStudyCard
            slug="pioneer-co"
            customer="Pioneer Co"
            industry="FMCG"
            quote="Brand locks and provenance made legal signoff painless. We trust every asset that comes out of Kalpivo."
            metric={{ value: '0', label: 'legal escalations' }}
          />
        </div>
      </section>

      <PricingPreview
        plans={[
          {
            id: 'starter',
            name: 'Starter',
            price: '$0',
            cadence: '/ month',
            description: 'For solo creators kicking the tyres.',
            features: ['80 starter credits', '1 workspace', 'Standard models', 'Community support'],
            cta: { label: 'Start free', href: '/signup' },
          },
          {
            id: 'growth',
            name: 'Growth',
            price: '$49',
            cadence: '/ month',
            description: 'For teams shipping campaigns every week.',
            features: ['1,000 credits / month', 'Brand kits', 'Priority generation', 'Email support'],
            highlighted: true,
            cta: { label: 'Start 14-day trial', href: '/signup?plan=growth' },
          },
          {
            id: 'scale',
            name: 'Scale',
            price: '$199',
            cadence: '/ month',
            description: 'For studios and agencies running many brands.',
            features: ['5,000 credits / month', 'Premium models', 'Team workspaces', 'Priority support + SLA'],
            cta: { label: 'Talk to sales', href: '/contact' },
          },
        ]}
      />

      <section className="band band--cream">
        <div className="band__inner">
          <CreditCalculator />
        </div>
      </section>

      <TrustPanel />

      <ContentSafety />

      <section className="band">
        <div className="band__inner">
          <EthicalUrgencyBanner
            message="Annual pricing is available until the end of the quarter — saves up to 20% on every plan."
            expiresAt="2026-09-30T23:59:59Z"
            cta={{ label: 'Compare plans', href: '/pricing' }}
          />
        </div>
      </section>

      <FinalConversionBand
        title={<>Ready to ship your next campaign with Kalpivo?</>}
        body="Start with 80 free credits. No credit card required. Upgrade only when you need more capacity."
        primaryCta={{ label: 'Start creating', href: '/signup' }}
        secondaryCta={{ label: 'Talk to sales', href: '/contact' }}
        reassurance="Cancel anytime. SOC 2 Type II. GDPR ready."
      />
    </PublicShell>
  );
}
