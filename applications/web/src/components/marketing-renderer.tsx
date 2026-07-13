import type { MarketingConfig } from "@/data/types";
import { ArrowRight, Check, CircleDollarSign, Layers3, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { MarketingShell } from "./marketing-shell";
import { Button } from "./ui";

function ProductMockup({ variant }: { variant: MarketingConfig["variant"] }) {
  return (
    <div className={`productMockup mockup-${variant}`}>
      <div className="mockupTop"><span/><span/><span/><b>Lunexa workspace</b></div>
      <div className="mockupBody">
        <aside><i/><i/><i/><i/><i/></aside>
        <main>
          <div className="mockupMetricRow"><span><small>MRR</small><strong>$124,560</strong></span><span><small>Growth</small><strong>+12.4%</strong></span><span><small>Customers</small><strong>2,340</strong></span></div>
          <div className="mockupDark"><div className="mockLine"><i/><i/><i/><i/><i/><i/></div><div className="mockDonut"/></div>
          <div className="mockupRows">{[1,2,3,4].map(i => <span key={i}><i/><b/><em/></span>)}</div>
        </main>
        <section><div/><div/><div/></section>
      </div>
    </div>
  );
}

function PricingVisual() {
  const tiers: Array<[string, string, string]> = [
    ["Starter", "$0", "For early teams"], ["Growth", "$79", "Most popular"], ["Scale", "$199", "For scaling teams"], ["Enterprise", "Custom", "Maximum control"]
  ];
  return <div className="pricingVisual">{tiers.map(([name, price, copy], i) => <article className={i === 1 ? "pricingCard featured" : "pricingCard"} key={name}><span>{copy}</span><h3>{name}</h3><strong>{price}</strong><small>{(price ?? "").startsWith("$") ? "/ month" : "Talk to sales"}</small><ul><li><Check/>Customer intelligence</li><li><Check/>Revenue analytics</li><li><Check/>Automation workflows</li><li><Check/>Team collaboration</li></ul><Button secondary={i !== 1}>Choose {name}</Button></article>)}</div>;
}

function ContactVisual() {
  return <div className="contactVisual"><div><label>Name<input placeholder="Alex Morgan"/></label><label>Work email<input placeholder="alex@company.com"/></label><label>Company<input placeholder="Acme Corporation"/></label><label>What can we help with?<textarea placeholder="Tell us about your goals, stack, and timeline."/></label><Button>Send request <ArrowRight size={15}/></Button></div><aside><span><CircleDollarSign/>Sales and pricing</span><span><ShieldCheck/>Security and procurement</span><span><Workflow/>Implementation planning</span><span><Layers3/>Partnership opportunities</span></aside></div>;
}

export function MarketingRenderer({ config }: { config: MarketingConfig }) {
  const showPricing = config.variant === "pricing";
  const showContact = config.variant === "contact";
  return (
    <MarketingShell>
      <main>
        <section className="marketingHero">
          <div className="marketingMesh"><i/><i/><i/></div>
          <div className="heroCopy">
            <span className="marketingEyebrow"><Sparkles size={15}/>{config.eyebrow}</span>
            <h1>{config.title}</h1>
            <p>{config.subtitle}</p>
            <div className="heroButtons"><Button>{config.primaryCta} <ArrowRight size={15}/></Button><Button secondary>{config.secondaryCta}</Button></div>
            <small>{config.proof}</small>
          </div>
          {!showPricing && !showContact && <ProductMockup variant={config.variant}/>} 
          {showPricing && <PricingVisual/>}
          {showContact && <ContactVisual/>}
        </section>

        <section className="trustBand"><span>ACME</span><span>VERTEX</span><span>PIONEER</span><span>BLUEPEAK</span><span>NORTHFIELD</span><span>SUMMIT</span></section>

        <section className="featureBand">
          <div className="sectionLead"><span>Why Lunexa</span><h2>Designed for decisions, not dashboard noise.</h2><p>Every surface follows a clear hierarchy: understand what changed, why it matters, and what to do next.</p></div>
          <div className="featureGrid">{config.features.map((feature, index) => <article key={feature.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{feature.title}</h3><p>{feature.copy}</p><a>Learn more <ArrowRight size={14}/></a></article>)}</div>
        </section>

        <section className="darkMarketingBand">
          <div><span>Measurable impact</span><strong>{config.stat}</strong><p>{config.statLabel}</p></div>
          <div className="darkMiniChart"><i/><i/><i/><i/><i/><i/></div>
          <div><h2>One shared operating rhythm.</h2><p>Give every team a reliable view of the customer and the tools to act without waiting for another spreadsheet or handoff.</p><Button>See the platform <ArrowRight size={15}/></Button></div>
        </section>

        <section className="finalCta"><span>Ready to build a healthier growth system?</span><h2>Bring your customer, revenue, and product workflows together.</h2><div><Button>Start free <ArrowRight size={15}/></Button><Button secondary>Talk to our team</Button></div></section>
      </main>
    </MarketingShell>
  );
}
