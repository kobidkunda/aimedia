import { Download, Plus, RefreshCw } from 'lucide-react';
import type { PreviewScreen } from '@/data/kalpivo-v2-preview-data';
import { Donut, ListRows, MetricCard, MiniBarChart, Panel, SpectrumButton } from './Primitives';
import { AdminFrame, adminActiveForScreen } from './Shells';

export function AdminScreen({ screen }: { screen: PreviewScreen }) {
  return (
    <AdminFrame active={adminActiveForScreen[screen.key] ?? 'Overview'}>
      <div className="kv2-admin-page">
        <header className="kv2-page-heading">
          <div><span className="kv2-eyebrow">{screen.eyebrow}</span><h1>{screen.title}</h1><p>{screen.subtitle}</p></div>
          <div className="kv2-actions"><button type="button" className="kv2-button kv2-button--secondary"><RefreshCw size={16}/> Refresh</button><SpectrumButton><Plus size={16}/>{screen.primaryAction}</SpectrumButton></div>
        </header>

        <section className="kv2-admin-metrics">
          {screen.metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
        </section>

        <div className="kv2-admin-grid">
          <Panel title={screen.sections[0]?.title ?? 'Operations'} action="View all" className="kv2-admin-grid__main">
            <ListRows items={screen.sections[0]?.items ?? []} />
          </Panel>
          <Panel title={screen.sections[1]?.title ?? 'Details'} action="Open details" className="kv2-admin-grid__side">
            <ListRows items={screen.sections[1]?.items ?? []} />
          </Panel>
          <Panel title="Operational trend" action="This month">
            <div className="kv2-chart-summary"><div><strong>98.2%</strong><span>Success rate</span></div><div><strong>18.4s</strong><span>Average time</span></div><div><strong>$0.038</strong><span>Average cost</span></div></div>
            <MiniBarChart values={[22, 31, 44, 38, 57, 66, 61, 78, 72, 91]} />
          </Panel>
          <Panel title="Health and capacity" action="Open monitor">
            <div className="kv2-health-layout"><Donut value={92} label="Healthy"/><div className="kv2-check-list"><span>✓ Database</span><span>✓ Queues</span><span>✓ Storage</span><span>• One provider degraded</span></div></div>
          </Panel>
        </div>
      </div>
    </AdminFrame>
  );
}
