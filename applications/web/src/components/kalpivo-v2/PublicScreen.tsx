import { ArrowRight, CheckCircle2, Play, Sparkles } from 'lucide-react';
import type { PreviewScreen } from '@/data/kalpivo-v2-preview-data';
import { MetricCard, Panel, SpectrumButton } from './Primitives';
import { PublicFrame, publicActiveForScreen } from './Shells';

export function PublicScreen({ screen }: { screen: PreviewScreen }) {
  const heroCopy = splitGradientWords(screen.title);
  return (
    <PublicFrame active={publicActiveForScreen[screen.key] ?? ''}>
      <main className="kv2-public-page">
        <section className="kv2-public-hero">
          <div className="kv2-public-hero__copy">
            <span className="kv2-eyebrow"><Sparkles size={14}/>{screen.eyebrow}</span>
            <h1>{heroCopy}</h1>
            <p>{screen.subtitle}</p>
            <div className="kv2-actions">
              <SpectrumButton>{screen.primaryAction}</SpectrumButton>
              {screen.secondaryAction ? <SpectrumButton secondary>{screen.secondaryAction}</SpectrumButton> : null}
            </div>
            <div className="kv2-trust-row">
              <span><CheckCircle2 size={15}/> No payment card required</span>
              <span><CheckCircle2 size={15}/> Commercial-ready exports</span>
              <span><CheckCircle2 size={15}/> Private by design</span>
            </div>
          </div>
          <div className="kv2-public-hero__visual">
            <div className="kv2-visual-glow"/>
            {screen.heroAsset ? <img src={screen.heroAsset} alt="" /> : null}
            <div className="kv2-floating-note kv2-floating-note--top"><Sparkles size={14}/> Creative workspace</div>
            <div className="kv2-floating-note kv2-floating-note--bottom"><Play size={14}/> Live product preview</div>
          </div>
        </section>

        <section className="kv2-public-metrics">
          {screen.metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
        </section>

        {screen.sections.map((section, sectionIndex) => (
          <section className="kv2-public-section" key={section.title}>
            <header>
              <span className="kv2-eyebrow">{String(sectionIndex + 1).padStart(2, '0')} · Kalpivo</span>
              <h2>{section.title}</h2>
              {section.copy ? <p>{section.copy}</p> : null}
            </header>
            <div className={`kv2-public-card-grid kv2-public-card-grid--${Math.min(section.items.length, 6)}`}>
              {section.items.map((item, index) => (
                <article className="kv2-public-card" key={`${item.title}-${index}`}>
                  {item.image ? <img src={item.image} alt="" /> : <span className="kv2-public-card__index">{String(index + 1).padStart(2, '0')}</span>}
                  <div>
                    <h3>{item.title}</h3>
                    {item.meta ? <p>{item.meta}</p> : null}
                    {item.value ? <strong>{item.value}</strong> : null}
                    {item.status ? <small>{item.status}</small> : null}
                  </div>
                  <ArrowRight size={18} aria-hidden="true" />
                </article>
              ))}
            </div>
          </section>
        ))}

        <section className="kv2-cta-band">
          <div>
            <span className="kv2-eyebrow">Every model. Every creative. One platform.</span>
            <h2>Create more. Convert more. <span>All in one place.</span></h2>
            <p>Use the visual reference as direction, then bind every section to verified production data.</p>
          </div>
          <SpectrumButton>{screen.primaryAction}</SpectrumButton>
        </section>

        <footer className="kv2-public-footer"><strong>Kalpivo✦</strong><span>Visual implementation preview · replace demo values with live data</span></footer>
      </main>
    </PublicFrame>
  );
}

function splitGradientWords(title: string) {
  const words = title.split(' ');
  const pivot = Math.max(1, Math.floor(words.length * 0.55));
  return <>{words.slice(0, pivot).join(' ')} <span>{words.slice(pivot).join(' ')}</span></>;
}
