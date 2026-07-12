const userPages = [
  { name: 'Dashboard', detail: 'Credits, active generations, alerts, and recent assets.' },
  { name: 'Generate', detail: 'Prompt input, model selection, cost preview, and queue submission.' },
  { name: 'Jobs', detail: 'Queued, running, completed, failed, cancelled, and refunded work.' },
  { name: 'Assets', detail: 'Generated media library with filters, downloads, and metadata.' },
  { name: 'Billing', detail: 'Credit balance, usage ledger, invoices, and plan renewal.' },
  { name: 'Account', detail: 'Profile, API keys, team access, notification, and security settings.' },
];

const adminPages = [
  { name: 'Admin Overview', detail: 'System health, revenue, usage, incidents, and moderation load.' },
  { name: 'Users', detail: 'Customer lookup, role management, credit adjustments, and account status.' },
  { name: 'Jobs', detail: 'Global queue inspection, retries, cancellation, refunds, and audit trails.' },
  { name: 'Providers', detail: 'Provider status, model routing, capacity, latency, and failover controls.' },
  { name: 'Billing Ops', detail: 'Plans, transactions, credit grants, invoices, and dispute handling.' },
  { name: 'Moderation', detail: 'Policy queues, flagged prompts, asset review, and enforcement history.' },
];

const jobs = [
  { id: 'job_2104', label: 'Hero product animation', status: 'Running', progress: 68, credits: 24 },
  { id: 'job_2103', label: 'Editorial portrait set', status: 'Complete', progress: 100, credits: 8 },
  { id: 'job_2102', label: 'Catalog background pack', status: 'Queued', progress: 0, credits: 12 },
];

const providers = [
  { name: 'Mock Image Provider', mode: 'Image', status: 'Healthy', latency: '24ms', queue: 3 },
  { name: 'Mock Video Provider', mode: 'Video', status: 'Healthy', latency: '41ms', queue: 1 },
];

const auditEvents = [
  'admin@example.com granted 100 credits to user_1882',
  'provider mock-video failover check passed',
  'job_2098 refund approved after provider timeout',
];

export default function HomePage() {
  return (
    <main className="shell">
      <section className="hero" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">ISS platform control plane</p>
          <h1 id="page-title">Media generation workspace with user and admin operations.</h1>
          <p className="hero-copy">
            A functional Next.js surface for the pages documented in docs/pages/userpages.md and
            docs/pages/adminpages.md, backed by local mock API routes for health, jobs, credits,
            and providers.
          </p>
          <div className="hero-actions" aria-label="Primary workflows">
            <a className="button primary" href="#generate">Create generation</a>
            <a className="button" href="#admin">Open admin ops</a>
          </div>
        </div>

        <aside className="status-card" aria-label="Account status">
          <span className="status-pill">Healthy</span>
          <strong>472 credits available</strong>
          <p>24 credits reserved by running jobs. Renewal adds 500 credits on Aug 10, 2026.</p>
        </aside>
      </section>

      <section className="metrics" aria-label="Platform metrics">
        <Metric label="Active jobs" value="3" detail="1 running, 1 queued" />
        <Metric label="Provider latency" value="32ms" detail="weighted average" />
        <Metric label="Moderation queue" value="7" detail="2 high priority" />
        <Metric label="Failure rate" value="0.4%" detail="last 24 hours" />
      </section>

      <section className="grid two" id="generate">
        <article className="panel generation-panel">
          <div className="section-heading">
            <p className="eyebrow">User workflow</p>
            <h2>Create a generation</h2>
          </div>
          <form className="generation-form">
            <label>
              Prompt
              <textarea defaultValue="A cinematic product reveal with glass reflections" />
            </label>
            <div className="form-grid">
              <label>
                Type
                <select defaultValue="video">
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </label>
              <label>
                Quality
                <select defaultValue="standard">
                  <option value="draft">Draft</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                </select>
              </label>
            </div>
            <div className="cost-box">
              <span>Estimated cost</span>
              <strong>24 credits</strong>
            </div>
            <button className="button primary" type="button">Queue generation</button>
          </form>
        </article>

        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Live jobs</p>
            <h2>Generation queue</h2>
          </div>
          <div className="job-list">
            {jobs.map((job) => (
              <div className="job-row" key={job.id}>
                <div>
                  <strong>{job.label}</strong>
                  <span>{job.id} · {job.credits} credits</span>
                </div>
                <div className="progress" aria-label={`${job.label} progress ${job.progress}%`}>
                  <span style={{ width: `${job.progress}%` }} />
                </div>
                <em>{job.status}</em>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid two">
        <PageInventory title="User Pages" eyebrow="Customer application" pages={userPages} />
        <PageInventory title="Admin Pages" eyebrow="Operations console" pages={adminPages} />
      </section>

      <section className="grid two" id="admin">
        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Admin operations</p>
            <h2>Provider routing</h2>
          </div>
          <div className="provider-list">
            {providers.map((provider) => (
              <div className="provider-row" key={provider.name}>
                <div>
                  <strong>{provider.name}</strong>
                  <span>{provider.mode} · queue {provider.queue}</span>
                </div>
                <span className="status-pill">{provider.status}</span>
                <em>{provider.latency}</em>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Compliance</p>
            <h2>Audit and failure handling</h2>
          </div>
          <ul className="audit-list">
            {auditEvents.map((event) => (
              <li key={event}>{event}</li>
            ))}
          </ul>
          <p className="safe-error">User-facing errors stay generic; structured logs keep internal details.</p>
        </article>
      </section>
    </main>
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

function PageInventory({
  title,
  eyebrow,
  pages,
}: {
  title: string;
  eyebrow: string;
  pages: { name: string; detail: string }[];
}) {
  return (
    <article className="panel">
      <div className="section-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div className="page-list">
        {pages.map((page) => (
          <div className="page-row" key={page.name}>
            <strong>{page.name}</strong>
            <span>{page.detail}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
