import { Download, Plus, Sparkles, Wand2 } from 'lucide-react';
import type { PreviewScreen } from '@/data/kalpivo-v2-preview-data';
import { Donut, ListRows, MetricCard, MiniBarChart, Panel, SpectrumButton } from './Primitives';
import { WorkspaceFrame, workspaceActiveForScreen } from './Shells';

export function WorkspaceScreen({ screen }: { screen: PreviewScreen }) {
  const studio = screen.key === 'image-studio' || screen.key === 'video-studio' || screen.key === 'product-ad';
  return (
    <WorkspaceFrame active={workspaceActiveForScreen[screen.key] ?? 'Home'}>
      <div className="kv2-workspace-page">
        <header className="kv2-page-heading">
          <div><span className="kv2-eyebrow">{screen.eyebrow}</span><h1>{screen.title}</h1><p>{screen.subtitle}</p></div>
          <div className="kv2-actions"><button type="button" className="kv2-button kv2-button--secondary"><Download size={16}/> Export</button><SpectrumButton><Plus size={16}/>{screen.primaryAction}</SpectrumButton></div>
        </header>

        {studio ? <StudioHero screen={screen} /> : <OverviewHero screen={screen} />}

        <section className="kv2-workspace-metrics">
          {screen.metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
        </section>

        <div className="kv2-dashboard-grid">
          {screen.sections.map((section, index) => (
            <Panel title={section.title} action="View all" key={section.title} className={index === 0 ? 'kv2-dashboard-grid__wide' : ''}>
              <ListRows items={section.items} />
            </Panel>
          ))}
          <Panel title="Performance overview" action="Last 7 days">
            <div className="kv2-chart-summary"><div><strong>1,245</strong><span>Images created</span></div><div><strong>128</strong><span>Videos created</span></div><div><strong>32</strong><span>Campaigns</span></div></div>
            <MiniBarChart values={[22, 35, 28, 48, 54, 62, 58, 74, 81, 94]} />
          </Panel>
          <Panel title="Workspace health" action="Open details">
            <div className="kv2-health-layout"><Donut value={85} label="Complete"/><div className="kv2-check-list"><span>✓ Logo and symbols</span><span>✓ Color palette</span><span>✓ Typography</span><span>• Brand guidelines</span></div></div>
          </Panel>
        </div>
      </div>
    </WorkspaceFrame>
  );
}

function OverviewHero({ screen }: { screen: PreviewScreen }) {
  if (!screen.heroAsset) return null;
  return (
    <section className="kv2-workspace-hero">
      <div><span className="kv2-eyebrow"><Sparkles size={14}/> Creative workspace</span><h2>{screen.title}</h2><p>{screen.subtitle}</p><SpectrumButton>{screen.primaryAction}</SpectrumButton></div>
      <img src={screen.heroAsset} alt="" />
    </section>
  );
}

function StudioHero({ screen }: { screen: PreviewScreen }) {
  return (
    <section className="kv2-studio-layout">
      <aside className="kv2-studio-controls">
        <h2>1. Describe your result</h2>
        <label>Prompt<textarea defaultValue="A premium product on a natural stone pedestal with brand-safe lighting, clean details and a cinematic spectrum atmosphere." /></label>
        <h2>2. Model & settings</h2>
        <label>Model<select defaultValue="Kalpivo Pro"><option>Kalpivo Pro</option><option>Fast model</option><option>Premium model</option></select></label>
        <div className="kv2-segmented"><button className="is-active">1:1</button><button>4:5</button><button>16:9</button><button>9:16</button></div>
        <label>Estimated cost<strong>20 credits</strong></label>
        <button className="kv2-button kv2-button--spectrum kv2-button--block" type="button"><Wand2 size={16}/>{screen.primaryAction}</button>
      </aside>
      <div className="kv2-studio-canvas">
        {screen.heroAsset ? <img src={screen.heroAsset} alt="" /> : null}
        <div className="kv2-studio-toolbar"><button>Edit</button><button>Upscale</button><button>Animate</button><button>Add to project</button><button>Download</button></div>
      </div>
      <aside className="kv2-studio-history"><h2>Generation history</h2>{[1,2,3].map((version) => <article key={version}><strong>Version 2.{4-version}</strong>{screen.heroAsset ? <img src={screen.heroAsset} alt=""/> : null}</article>)}</aside>
    </section>
  );
}
