import Link from 'next/link';
import { ArrowRight, History, RefreshCcw } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getJobsForUser, type JobRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function JobsPage() {
  const user = await requirePageUser('/app');
  const jobs = await getJobsForUser(user.id).catch(() => [] as JobRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-jobs">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Jobs</span>
          <h1 className="ui-display-md">Job history</h1>
          <p className="ui-muted">Every generation in the last 30 days. Re-run failed jobs, refund credits, or open the result in the editor.</p>
        </div>
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
          Start a new job
        </Link>
      </header>

      {jobs.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><History size={28} /></span>
          <h2 className="ui-title">No job history yet</h2>
          <p className="ui-muted">Submit your first generation to see live progress and recovery options here.</p>
        </div>
      ) : (
        <div className="ui-table-wrap">
          <table className="ui-table">
            <caption className="ui-sr-only">Recent generation jobs</caption>
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Project</th>
                <th scope="col">Status</th>
                <th scope="col" className="ui-table__numeric">Credits</th>
                <th scope="col">Started</th>
                <th scope="col" className="ui-table__numeric">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="ui-table__row">
                  <td><Link href={`/app/jobs/${j.id}`}>{j.id.slice(0, 8)}</Link></td>
                  <td>{j.projectName ?? 'Unassigned'}</td>
                  <td>
                    <span className={`ui-badge ui-badge--${j.status === 'SUCCEEDED' ? 'good' : j.status === 'FAILED' ? 'bad' : j.status === 'RUNNING' ? 'processing' : 'neutral'}`}>
                      <span className="ui-pill__dot" /> {j.status}
                    </span>
                  </td>
                  <td className="ui-table__numeric">{j.costCredits}</td>
                  <td>{j.createdAt.toLocaleString()}</td>
                  <td className="ui-table__numeric">
                    {j.status === 'FAILED' ? (
                      <button type="button" className="ui-btn ui-btn--link ui-btn--sm">
                        <RefreshCcw size={12} /> Retry
                      </button>
                    ) : (
                      <Link href={`/app/jobs/${j.id}`} className="ui-btn ui-btn--link ui-btn--sm">
                        Open <ArrowRight size={12} />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
