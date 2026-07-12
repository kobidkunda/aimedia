import { BarChart, Card, StatusPill } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';

export default function AdminDashboardPage() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Admin"
        title="Operations console"
        description="Monitor user activity, revenue, provider health, moderation load and incident recovery."
        analyticsId="page-admin-overview"
      />
      <div className="metrics">
        <Metric label="ARR" value="$142.5k" detail="Billing reconciliation source: PostgreSQL" />
        <Metric label="Queues" value="4 jobs" detail="BullMQ workers active" />
        <Metric label="Provider latency" value="32 ms" detail="Weighted routing average" />
      </div>
      <div className="grid two">
        <Card>
          <h2>Provider routing</h2>
          <BarChart
            caption="Provider request distribution"
            data={[
              { label: 'Image', value: 58, tone: 'info' },
              { label: 'Video', value: 32, tone: 'accent' },
              { label: 'Media', value: 10, tone: 'good' },
            ]}
            unit="%"
          />
        </Card>
        <Card>
          <h2>Safety status</h2>
          <div className="page-list">
            <StatusPill tone="good">Audit logging enabled</StatusPill>
            <StatusPill tone="info">Support queue monitored</StatusPill>
            <StatusPill tone="warn">Manual review required for escalations</StatusPill>
          </div>
        </Card>
      </div>
      <StateGrid />
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}
