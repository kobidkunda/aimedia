import { Mail, Plus, Users } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getTeamForUser, type TeamMember } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function TeamPage() {
  const user = await requirePageUser('/app');
  const team = await getTeamForUser(user.id).catch(() => [] as TeamMember[]);
  return (
    <div className="libraryPage" data-analytics-id="page-team">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Team</span>
          <h1 className="ui-display-md">Workspace team</h1>
          <p className="ui-muted">Members, roles, invitations and capability assignments for this workspace.</p>
        </div>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} aria-hidden="true" /> Invite member
        </button>
      </header>

      {team.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Users size={28} /></span>
          <h2 className="ui-title">Just you, for now</h2>
          <p className="ui-muted">Invite teammates to share projects, brand kits and review queues.</p>
        </div>
      ) : (
        <div className="ui-table-wrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Role</th>
                <th scope="col">Last active</th>
                <th scope="col" className="ui-table__numeric">Actions</th>
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id} className="ui-table__row">
                  <td>
                    <strong>{m.name}</strong>
                    <br />
                    <span className="ui-muted">{m.email}</span>
                  </td>
                  <td><span className="ui-badge ui-badge--accent">{m.role}</span></td>
                  <td>{m.lastActive?.toLocaleString() ?? '—'}</td>
                  <td className="ui-table__numeric">
                    <button type="button" className="ui-btn ui-btn--link ui-btn--sm">
                      <Mail size={12} /> Message
                    </button>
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
