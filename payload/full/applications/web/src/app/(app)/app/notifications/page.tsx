import { Bell, CheckCheck } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getNotificationsForUser, type NotificationRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const user = await requirePageUser('/app');
  const items = await getNotificationsForUser(user.id).catch(() => [] as NotificationRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-notifications">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Inbox</span>
          <h1 className="ui-display-md">Notifications</h1>
          <p className="ui-muted">Job results, brand-kit updates, billing events and team activity.</p>
        </div>
        <button type="button" className="ui-btn ui-btn--secondary ui-btn--md">
          <CheckCheck size={14} /> Mark all read
        </button>
      </header>

      {items.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Bell size={28} /></span>
          <h2 className="ui-title">No notifications</h2>
          <p className="ui-muted">You are all caught up. We will let you know when something important happens.</p>
        </div>
      ) : (
        <ul className="notifications">
          {items.map((n) => (
            <li key={n.id} className={n.unread ? 'notifications__item notifications__item--unread' : 'notifications__item'}>
              <span className={`ui-badge ui-badge--${n.tone}`}>{n.category}</span>
              <div>
                <strong>{n.title}</strong>
                <p className="ui-muted">{n.body}</p>
                <small className="ui-muted">{n.createdAt.toLocaleString()}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
