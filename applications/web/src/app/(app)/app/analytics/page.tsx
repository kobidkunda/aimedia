import { BarChart, type BarChartProps, type BarDatum } from '@iss/ui';
import { requirePageUser } from '@/lib/page-auth';
import { getAnalyticsForUser, type AnalyticsData } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const user = await requirePageUser('/app');
  const data = await getAnalyticsForUser(user.id).catch(() => null as AnalyticsData | null);
  return (
    <div className="libraryPage" data-analytics-id="page-analytics">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Analytics</span>
          <h1 className="ui-display-md">Workspace analytics</h1>
          <p className="ui-muted">Credits used, throughput, model mix and error rates across your last 30 days.</p>
        </div>
      </header>

      {data ? (
        <>
          <section className="dashboardHome__metrics" aria-label="Top-line numbers">
            <Stat label="Credits used" value={data.creditsUsed.toLocaleString()} hint="Rolling 30 days" />
            <Stat label="Generations" value={data.generations.toLocaleString()} hint="Successful jobs" />
            <Stat label="Avg. turnaround" value={`${data.avgTurnaroundSeconds}s`} hint="From submit to first preview" />
            <Stat label="Failure rate" value={`${data.failureRate.toFixed(1)}%`} hint="Across all models" />
          </section>
          <section>
            <h2 className="ui-title">Daily credit usage</h2>
            <BarChart
              data={data.creditSeries.map((d) => ({ label: d.label, value: d.value, tone: d.value > 100 ? 'good' : 'accent' }))}
            />
          </section>
        </>
      ) : (
        <div className="ui-page-state">
          <h2 className="ui-title">No analytics yet</h2>
          <p className="ui-muted">Run a few generations to start seeing trends here.</p>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="ui-card">
      <span className="ui-stat__label">{label}</span>
      <span className="ui-stat__value">{value}</span>
      <span className="ui-stat__caption">{hint}</span>
    </article>
  );
}
