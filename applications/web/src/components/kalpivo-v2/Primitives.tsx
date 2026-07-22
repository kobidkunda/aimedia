import type { ReactNode } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';

export function SpectrumButton({ children, href = '#', secondary = false }: { children: ReactNode; href?: string; secondary?: boolean }) {
  return (
    <a className={secondary ? 'kv2-button kv2-button--secondary' : 'kv2-button kv2-button--spectrum'} href={href}>
      <span>{children}</span><ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

export function Badge({ children, tone = 'violet' }: { children: ReactNode; tone?: string }) {
  return <span className={`kv2-badge kv2-badge--${tone}`}>{children}</span>;
}

export function MetricCard({ label, value, delta, tone = 'violet' }: { label: string; value: string; delta?: string; tone?: string }) {
  return (
    <article className={`kv2-metric kv2-tone-${tone}`}>
      <span className="kv2-metric__label">{label}</span>
      <strong className="kv2-metric__value">{value}</strong>
      {delta ? <span className="kv2-metric__delta">{delta}</span> : <Sparkline tone={tone} />}
    </article>
  );
}

export function Sparkline({ tone = 'violet' }: { tone?: string }) {
  return (
    <svg className={`kv2-sparkline kv2-tone-${tone}`} viewBox="0 0 120 34" role="img" aria-label="Trend increasing">
      <path d="M1 27 C18 20 24 25 38 16 S62 22 74 11 S96 18 119 3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M1 27 C18 20 24 25 38 16 S62 22 74 11 S96 18 119 3 L119 34 L1 34 Z" fill="currentColor" opacity=".08" />
    </svg>
  );
}

export function Panel({ title, action, children, className = '' }: { title: string; action?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`kv2-panel ${className}`}>
      <header className="kv2-panel__header">
        <h2>{title}</h2>
        {action ? <button type="button" className="kv2-link-button">{action}<ChevronRight size={14} /></button> : null}
      </header>
      {children}
    </section>
  );
}

export function ListRows({ items }: { items: Array<{ title: string; meta?: string; value?: string; image?: string; status?: string }> }) {
  return (
    <div className="kv2-list">
      {items.map((item, index) => (
        <article className="kv2-list__row" key={`${item.title}-${index}`}>
          {item.image ? <img src={item.image} alt="" className="kv2-list__image" /> : <span className="kv2-list__icon" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
          <div className="kv2-list__copy">
            <strong>{item.title}</strong>
            {item.meta ? <span>{item.meta}</span> : null}
          </div>
          {item.value ? <strong className="kv2-list__value">{item.value}</strong> : null}
          {item.status ? <Badge tone={statusTone(item.status)}>{item.status}</Badge> : null}
          <ChevronRight size={15} className="kv2-list__chevron" aria-hidden="true" />
        </article>
      ))}
    </div>
  );
}

function statusTone(status: string): string {
  const value = status.toLowerCase();
  if (value.includes('healthy') || value.includes('active') || value.includes('completed') || value.includes('paid') || value.includes('good') || value.includes('live')) return 'green';
  if (value.includes('critical') || value.includes('failed') || value.includes('suspended') || value.includes('past due') || value.includes('reject')) return 'pink';
  if (value.includes('warning') || value.includes('risk') || value.includes('attention') || value.includes('medium') || value.includes('delayed')) return 'orange';
  return 'violet';
}

export function MiniBarChart({ values = [32, 41, 38, 52, 61, 58, 73, 82, 78, 91] }: { values?: number[] }) {
  return (
    <div className="kv2-bar-chart" aria-label="Illustrative trend chart">
      {values.map((value, index) => <span key={index} style={{ height: `${value}%` }} />)}
    </div>
  );
}

export function Donut({ value, label }: { value: number; label: string }) {
  return (
    <div className="kv2-donut" style={{ '--kv2-progress': `${value * 3.6}deg` } as React.CSSProperties}>
      <div><strong>{value}%</strong><span>{label}</span></div>
    </div>
  );
}
