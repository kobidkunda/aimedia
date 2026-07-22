'use client';

import { useEffect, useState } from 'react';

import type { ServiceStatusReport, StatusRow, StatusState } from '@/lib/service-status';
import { Badge } from '@iss/ui';

function stateTone(state: StatusState): 'good' | 'warn' | 'bad' | 'neutral' {
  if (state === 'operational') return 'good';
  if (state === 'degraded') return 'warn';
  if (state === 'down') return 'bad';
  return 'neutral';
}

function stateLabel(state: StatusState): string {
  return state === 'operational'
    ? 'Operational'
    : state === 'degraded'
      ? 'Degraded'
      : state === 'down'
        ? 'Down'
        : state === 'disabled'
          ? 'Disabled'
          : 'Not configured';
}

function formatLatency(latencyMs: number | undefined): string {
  if (typeof latencyMs !== 'number' || Number.isNaN(latencyMs)) return '—';
  return latencyMs < 1000 ? `${Math.round(latencyMs)} ms` : `${(latencyMs / 1000).toFixed(2)} s`;
}

function formatCheckedAt(checkedAt: string): string {
  const date = new Date(checkedAt);
  return Number.isNaN(date.valueOf()) ? checkedAt : date.toLocaleString();
}

function groupRows(report: ServiceStatusReport, key: StatusRow['group']) {
  return report.rows.filter((row) => row.group === key);
}

function Rows({ rows }: { rows: StatusRow[] }) {
  return (
    <tbody>
      {rows.map((row) => (
        <tr key={row.id}>
          <td><div className="ui-title">{row.label}</div><div className="ui-muted">{row.detail}</div></td>
          <td><Badge tone={stateTone(row.state)}>{stateLabel(row.state)}</Badge></td>
          <td className="ui-muted">{formatLatency(row.latencyMs)}</td>
          <td className="ui-muted">{formatCheckedAt(row.checkedAt)}</td>
          <td className="ui-muted">{row.message ?? '—'}</td>
        </tr>
      ))}
    </tbody>
  );
}

export function StatusClient({ initialReport }: { initialReport: ServiceStatusReport }) {
  const [report, setReport] = useState(initialReport);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      setRefreshing(true);
      try {
        const response = await fetch('/api/admin/status', { cache: 'no-store' });
        if (!response.ok) return;
        const body = (await response.json()) as { report?: ServiceStatusReport };
        if (body.report) setReport(body.report);
      } finally {
        setRefreshing(false);
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div aria-live="polite" data-refreshing={refreshing ? 'true' : 'false'}>
      <div className="adminStatus__summary" role="group" aria-label="Status summary">
        {(['operational', 'degraded', 'down', 'disabled', 'not-configured'] as StatusState[]).map((state) => (
          <div key={state} className="adminStatus__summaryTile">
            <span className="ui-muted ui-micro-cap">{stateLabel(state)}</span>
            <span className="ui-title">{report.summary[state]}</span>
          </div>
        ))}
      </div>
      <div className="adminStatus__groups">
        {([
          ['infrastructure', 'Infrastructure'],
          ['runtime', 'Application runtime'],
          ['capability', 'AI capabilities'],
        ] as const).map(([key, title]) => {
          const rows = groupRows(report, key);
          if (!rows.length) return null;
          return (
            <section key={key} className="adminStatus__group" aria-label={title}>
              <h2 className="ui-display-sm">{title}</h2>
              <div className="adminCard ui-card ui-card--lg">
                <table className="ui-table">
                  <caption className="ui-muted">{title} status</caption>
                  <thead><tr><th>Service</th><th>State</th><th>Latency</th><th>Checked</th><th>Detail</th></tr></thead>
                  <Rows rows={rows} />
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
