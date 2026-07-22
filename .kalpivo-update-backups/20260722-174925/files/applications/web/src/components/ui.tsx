import type { ReactNode } from "react";
import type { Metric, Tone } from "@/data/types";
import { ArrowUpRight, Check, MoreHorizontal, Search } from "lucide-react";

export function Button({ children, secondary = false, small = false }: { children: ReactNode; secondary?: boolean; small?: boolean }) {
  return <button className={`button ${secondary ? "buttonSecondary" : "buttonPrimary"} ${small ? "buttonSmall" : ""}`}>{children}</button>;
}

export function Badge({ children, tone = "indigo" }: { children: ReactNode; tone?: Tone | "neutral" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function MetricCard({ metric, index }: { metric: Metric; index: number }) {
  const tone = metric.tone ?? (["indigo", "green", "ruby", "cyan", "orange"][index % 5] as Tone);
  return (
    <article className="metricCard">
      <div className={`metricIcon tone-${tone}`}><span>{index + 1}</span></div>
      <p>{metric.label}</p>
      <strong className="tabular">{metric.value}</strong>
      <small className={metric.delta.includes("↓") && !metric.delta.includes("0.42") ? "negative" : "positive"}>{metric.delta}</small>
      <div className={`spark spark-${tone}`} aria-hidden="true"><i /><i /><i /><i /><i /></div>
    </article>
  );
}

export function Panel({ title, action, children, className = "" }: { title: string; action?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      <header className="panelHeader">
        <h2>{title}</h2>
        {action && <button className="textAction">{action} <ArrowUpRight size={14} /></button>}
      </header>
      {children}
    </section>
  );
}

export function FilterBar({ placeholder = "Search…", cta }: { placeholder?: string; cta?: string }) {
  return (
    <div className="filterBar">
      <label className="searchBox"><Search size={16} /><input aria-label={placeholder} placeholder={placeholder} /><kbd>⌘ K</kbd></label>
      <button className="filterPill">All segments</button>
      <button className="filterPill">All status</button>
      <button className="filterPill">More filters</button>
      {cta && <Button small>{cta}</Button>}
    </div>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return <div className="checklist">{items.map((item, index) => (
    <div className="checkItem" key={item}>
      <span className={index < Math.ceil(items.length * .65) ? "checkDone" : "checkOpen"}>{index < Math.ceil(items.length * .65) && <Check size={12} />}</span>
      <p>{item}</p>
    </div>
  ))}</div>;
}

export function ActivityList({ items }: { items: string[] }) {
  return <div className="activityList">{items.map((item, index) => (
    <div className="activityItem" key={item}>
      <span className={`activityDot dot-${["indigo", "green", "orange", "ruby"][index % 4]}`} />
      <div><strong>{item.split("·")[0]}</strong><small>{item.split("·")[1] ?? "Platform event"}</small></div>
      <time>{["2m", "15m", "1h", "3h"][index % 4]} ago</time>
    </div>
  ))}</div>;
}

export function MiniMenu() {
  return <button className="iconButton" aria-label="More options"><MoreHorizontal size={17} /></button>;
}
