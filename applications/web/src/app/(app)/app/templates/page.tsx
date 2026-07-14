import Link from 'next/link';
import { ArrowRight, Plus, Shapes } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getTemplatesForUser, type TemplateSummary } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage() {
  const user = await requirePageUser('/app');
  const templates = await getTemplatesForUser(user.id).catch(() => [] as TemplateSummary[]);
  return (
    <div className="libraryPage" data-analytics-id="page-templates">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Templates</span>
          <h1 className="ui-display-md">Templates</h1>
          <p className="ui-muted">Saved, recommended and brand-compatible starting points for every campaign.</p>
        </div>
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} aria-hidden="true" /> New template
        </Link>
      </header>

      {templates.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Shapes size={28} /></span>
          <h2 className="ui-title">No templates saved yet</h2>
          <p className="ui-muted">Save a generation flow as a template to reuse its prompts, brand defaults and credit estimate.</p>
          <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
            Open the create hub <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {templates.map((tpl) => (
            <li key={tpl.id}>
              <Link href={`/app/templates/${tpl.id}`} className="libraryPage__card ui-card">
                <div className="libraryPage__cardPreview" aria-hidden="true"><Shapes size={22} /></div>
                <header>
                  <strong>{tpl.name}</strong>
                  <span className="ui-muted">{tpl.category}</span>
                </header>
                <footer>
                  <span className="ui-muted">{tpl.credits} credits</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </footer>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
