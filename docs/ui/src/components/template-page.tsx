import Link from "next/link";
import type { PageConfig } from "@/lib/types";

const toneClass: Record<string, string> = {
  good: "tone-good", warn: "tone-warn", bad: "tone-bad", neutral: "tone-neutral",
};

export default function TemplatePage({ config }: { config: PageConfig }) {
  return (
    <main className="template-shell" style={{ "--accent": config.accent } as React.CSSProperties}>
      <aside className="sidebar" aria-label={`${config.role} navigation`}>
        <Link className="brand" href="/">
          <span className="brand-mark">ISS</span>
          <span><strong>Interface Studio</strong><small>{config.role} templates</small></span>
        </Link>
        <nav>
          {config.nav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">{item.label}</Link>
          ))}
        </nav>
      </aside>

      <section className="content">
        <header className="hero">
          <div>
            <p className="eyebrow">{config.eyebrow}</p>
            <h1><span aria-hidden="true">{config.icon}</span> {config.title}</h1>
            <p>{config.description}</p>
          </div>
          <div className="hero-actions">
            {config.actions.map((action) => (
              <Link key={action.label} className={`button ${action.variant === "primary" ? "button-primary" : "button-secondary"}`} href={action.href}>
                {action.label}
              </Link>
            ))}
          </div>
        </header>

        <section className="metrics" aria-label="Key metrics">
          {config.metrics.map((metric) => (
            <article className="card metric" key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <em className={toneClass[metric.tone ?? "neutral"]}>{metric.change}</em>
            </article>
          ))}
        </section>

        <section className="panel-grid">
          {config.panels.map((panel) => (
            <article className="card panel" key={panel.title}>
              <div>
                <h2>{panel.title}</h2>
                <p>{panel.description}</p>
              </div>
              <ul>
                {panel.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              {panel.cta ? <Link href="#" className="text-link">{panel.cta}</Link> : null}
            </article>
          ))}
        </section>

        <section className="card table-card">
          <div className="table-heading">
            <h2>{config.table.title}</h2>
            <span>Live operational snapshot</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Status</th><th>Detail</th><th>Value</th></tr></thead>
              <tbody>
                {config.table.rows.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td><td><span className="status">{row.status}</span></td><td>{row.detail}</td><td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
