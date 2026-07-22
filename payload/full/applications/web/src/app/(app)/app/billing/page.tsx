import Link from 'next/link';
import { ArrowRight, CheckCircle2, CreditCard, Receipt, Wallet } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getBillingData, type BillingData } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function BillingPage() {
  const user = await requirePageUser('/app');
  const data = await getBillingData(user.id);
  return (
    <div className="libraryPage" data-analytics-id="page-billing">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Billing</span>
          <h1 className="ui-display-md">Plans & credits</h1>
          <p className="ui-muted">Track your balance, forecast usage, top up, and audit every ledger entry.</p>
        </div>
        <Link href="/checkout?plan=growth" className="ui-btn ui-btn--primary ui-btn--md">
          Upgrade plan <ArrowRight size={14} />
        </Link>
      </header>

      <section className="dashboardHome__metrics" aria-label="Billing summary">
        <article className="ui-card">
          <span className="ui-stat__label">Available credits</span>
          <span className="ui-stat__value ui-numeric">{data.balance.available.toLocaleString()}</span>
          <span className="ui-stat__caption">{data.balance.reserved} reserved for in-flight jobs</span>
        </article>
        <article className="ui-card">
          <span className="ui-stat__label">Forecast next 30 days</span>
          <span className="ui-stat__value ui-numeric">{data.balance.forecast.toLocaleString()}</span>
          <span className="ui-stat__caption">Based on rolling usage</span>
        </article>
        <article className="ui-card">
          <span className="ui-stat__label">Plan</span>
          <span className="ui-stat__value">{data.plan.name}</span>
          <span className="ui-stat__caption">Renews {data.plan.renewsAt.toLocaleDateString()}</span>
        </article>
        <article className="ui-card">
          <span className="ui-stat__label">Top-up packs</span>
          <span className="ui-stat__value">3 ready</span>
          <span className="ui-stat__caption">Pay-as-you-go credits</span>
        </article>
      </section>

      <section className="billingPanels">
        <article className="ui-card">
          <header>
            <Wallet size={20} aria-hidden="true" />
            <h2 className="ui-title">Top up credits</h2>
          </header>
          <p className="ui-muted">Add credits without changing your plan. They roll over as long as your workspace is active.</p>
          <Link href="/checkout" className="ui-btn ui-btn--secondary ui-btn--sm">
            Choose top-up pack <ArrowRight size={14} />
          </Link>
        </article>
        <article className="ui-card">
          <header>
            <CreditCard size={20} aria-hidden="true" />
            <h2 className="ui-title">Payment methods</h2>
          </header>
          <p className="ui-muted">Cards on file, billing email, and tax IDs. Update without contacting support.</p>
          <Link href="/app/settings#billing" className="ui-btn ui-btn--secondary ui-btn--sm">
            Manage payment methods <ArrowRight size={14} />
          </Link>
        </article>
        <article className="ui-card">
          <header>
            <Receipt size={20} aria-hidden="true" />
            <h2 className="ui-title">Invoices</h2>
          </header>
          <p className="ui-muted">Download PDF invoices, including VAT and billing entity details.</p>
          <Link href="#invoices" className="ui-btn ui-btn--secondary ui-btn--sm">
            See all invoices <ArrowRight size={14} />
          </Link>
        </article>
      </section>

      <section className="ui-card">
        <h2 className="ui-title">Credit ledger</h2>
        {data.ledger.length === 0 ? (
          <p className="ui-muted">No ledger activity yet.</p>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <caption className="ui-sr-only">Credit ledger</caption>
              <thead>
                <tr>
                  <th scope="col">Reason</th>
                  <th scope="col" className="ui-table__numeric">Delta</th>
                  <th scope="col" className="ui-table__numeric">Balance after</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>
              <tbody>
                {data.ledger.map((row) => (
                  <tr key={row.id} className="ui-table__row">
                    <td>{row.reason}</td>
                    <td className={`ui-table__numeric ${row.delta >= 0 ? 'ui-stat__delta--up' : 'ui-stat__delta--down'}`}>
                      {row.delta >= 0 ? '+' : ''}{row.delta}
                    </td>
                    <td className="ui-table__numeric">{row.balanceAfter}</td>
                    <td>{row.createdAt.toLocaleString()}</td>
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
