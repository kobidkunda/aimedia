import Link from 'next/link';
import { LifeBuoy, Mail, MessageSquare, Ticket } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getSupportTicketsForUser, type SupportTicket } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function HelpPage() {
  const user = await requirePageUser('/app');
  const tickets = await getSupportTicketsForUser(user.id).catch(() => [] as SupportTicket[]);
  return (
    <div className="libraryPage" data-analytics-id="page-help">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Help</span>
          <h1 className="ui-display-md">Help & support</h1>
          <p className="ui-muted">Search the help center, open a ticket, or check the system status.</p>
        </div>
        <Link href="#new" className="ui-btn ui-btn--primary ui-btn--md">
          Open a ticket
        </Link>
      </header>

      <section className="dashboardHome__metrics" aria-label="Help shortcuts">
        <article className="ui-card">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><LifeBuoy size={22} /></span>
          <h2 className="ui-title">Help center</h2>
          <p className="ui-muted">Step-by-step guides, FAQs and best practices.</p>
        </article>
        <article className="ui-card">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><MessageSquare size={22} /></span>
          <h2 className="ui-title">Live chat</h2>
          <p className="ui-muted">Available on Growth and above.</p>
        </article>
        <article className="ui-card">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Mail size={22} /></span>
          <h2 className="ui-title">Email support</h2>
          <p className="ui-muted">Typical first reply under one business day.</p>
        </article>
        <article className="ui-card">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Ticket size={22} /></span>
          <h2 className="ui-title">System status</h2>
          <p className="ui-muted">Live availability for every region and provider.</p>
          <Link href="/status" className="ui-btn ui-btn--link ui-btn--sm">View status page</Link>
        </article>
      </section>

      <section id="new" className="ui-card">
        <h2 className="ui-title">Your tickets</h2>
        {tickets.length === 0 ? (
          <p className="ui-muted">You have no open tickets. Open a new one any time.</p>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th scope="col">Subject</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="ui-table__row">
                    <td><Link href={`/app/help/${t.id}`}>{t.subject}</Link></td>
                    <td><span className={`ui-badge ui-badge--${t.status === 'OPEN' ? 'processing' : 'good'}`}>{t.status}</span></td>
                    <td>{t.updatedAt.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
