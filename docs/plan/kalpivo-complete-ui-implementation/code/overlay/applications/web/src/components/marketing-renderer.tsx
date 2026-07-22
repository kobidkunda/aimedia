import type { MarketingConfig } from '@/data/types';
import { ArrowRight, Check, Code2, Image as ImageIcon, Megaphone, ShieldCheck, Video, Workflow } from 'lucide-react';
import { MarketingShell } from './marketing-shell';
import { Button } from './ui';

function ProductMockup({ variant }: { variant: MarketingConfig['variant'] }) {
  return (
    <div className={`productMockup mockup-${variant}`}>
      <div className="mockupTop"><span/><span/><span/><b>Kalpivo workspace</b></div>
      <div className="mockupBody">
        <aside><i/><i/><i/><i/><i/></aside>
        <main>
          <div className="mockupMetricRow">
            <span><small>Model routes</small><strong>12 active</strong></span>
            <span><small>Creative jobs</small><strong>28 ready</strong></span>
            <span><small>Credits</small><strong>8,420</strong></span>
          </div>
          <div className="mockupDark">
            <div className="mockLine"><i/><i/><i/><i/><i/><i/></div>
            <div className="mockDonut"/>
          </div>
          <div className="mockupRows">{['Product input', 'Storyboard', 'Generated scenes', 'Channel exports'].map((label) => <span key={label}><i/><b>{label}</b><em/></span>)}</div>
        </main>
        <section><div/><div/><div/></section>
      </div>
    </div>
  );
}

function PricingVisual() {
  const tiers: Array<[string, string, string]> = [
    ['Free', '$0', 'Create a first result'],
    ['Creator', '$29', 'For regular creation'],
    ['Pro', '$99', 'Premium models and tools'],
    ['Agency', 'Custom', 'Teams and higher volume'],
  ];
  return <div className="pricingVisual">{tiers.map(([name, price, copy], i) => <article className={i === 2 ? 'pricingCard featured' : 'pricingCard'} key={name}><span>{copy}</span><h3>{name}</h3><strong>{price}</strong><small>{price.startsWith('$') && price !== '$0' ? '/ month' : price === '$0' ? 'Starter credits' : 'Talk to sales'}</small><ul><li><Check/>Model API access</li><li><Check/>Images and video</li><li><Check/>Project workspace</li><li><Check/>Commercial exports</li></ul><Button secondary={i !== 2}>Choose {name}</Button></article>)}</div>;
}

function ContactVisual() {
  return <div className="contactVisual"><div><label>Name<input placeholder="Alex Morgan"/></label><label>Work email<input placeholder="alex@company.com"/></label><label>Request type<select defaultValue="creative"><option value="creative">Creative production</option><option value="api">Model API integration</option><option value="enterprise">Enterprise</option><option value="support">Support</option></select></label><label>What are you trying to build?<textarea placeholder="Tell us about the product, model, workflow, volume and timeline."/></label><Button>Send request <ArrowRight size={15}/></Button></div><aside><span><Code2/>Model APIs and providers</span><span><ImageIcon/>Product images</span><span><Video/>Video production</span><span><Megaphone/>Ads and campaigns</span></aside></div>;
}

export function MarketingRenderer({ config }: { config: MarketingConfig }) {
  const showPricing = config.variant === 'pricing';
  const showContact = config.variant === 'contact';
  return (
    <MarketingShell>
      <main>
        <section className="marketingHero">
          <div className="marketingMesh"><i/><i/><i/></div>
          <div className="heroCopy">
            <span className="marketingEyebrow">✦ {config.eyebrow}</span>
            <h1>{config.title}</h1>
            <p>{config.subtitle}</p>
            <div className="heroButtons"><Button>{config.primaryCta} <ArrowRight size={15}/></Button><Button secondary>{config.secondaryCta}</Button></div>
            <small>{config.proof}</small>
          </div>
          {!showPricing && !showContact && <ProductMockup variant={config.variant}/>} 
          {showPricing && <PricingVisual/>}
          {showContact && <ContactVisual/>}
        </section>

        <section className="trustBand"><span>MODEL APIs</span><span>PRODUCT IMAGES</span><span>VIDEOS</span><span>VOICEOVERS</span><span>ADS</span><span>BRAND ASSETS</span></section>

        <section className="featureBand">
          <div className="sectionLead"><span>Why Kalpivo</span><h2>From model call to finished creative output.</h2><p>Each surface answers what the user can create, what it will cost, what is happening now and what they can do next.</p></div>
          <div className="featureGrid">{config.features.map((feature, index) => <article key={feature.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{feature.title}</h3><p>{feature.copy}</p><a>Learn more <ArrowRight size={14}/></a></article>)}</div>
        </section>

        <section className="darkMarketingBand">
          <div><span>Connected outcome</span><strong>{config.stat}</strong><p>{config.statLabel}</p></div>
          <div className="darkMiniChart"><i/><i/><i/><i/><i/><i/></div>
          <div><h2>Every model. Every creative. One platform.</h2><p>Give developers and creative teams one reliable place to access models, protect brand identity, manage generation jobs and publish finished media.</p><Button>See the platform <ArrowRight size={15}/></Button></div>
        </section>

        <section className="finalCta"><span>Ready to connect model access with real production?</span><h2>Start with one product, prompt or API request.</h2><div><Button>Start creating <ArrowRight size={15}/></Button><Button secondary>Talk to our team</Button></div></section>
      </main>
    </MarketingShell>
  );
}
