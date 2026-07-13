import type { DashboardConfig, Tone } from "@/data/types";
import { ArrowUpRight, CalendarDays, CheckCircle2, CircleDollarSign, Download, ShieldCheck, Sparkles, WandSparkles } from "lucide-react";
import { DashboardShell } from "./dashboard-shell";
import { ActivityList, Badge, Button, Checklist, FilterBar, MetricCard, MiniMenu, Panel } from "./ui";

const toneHex: Record<Tone, string> = {
  indigo: "#665efd", green: "#35d49a", ruby: "#f05a85", orange: "#f8b84e", cyan: "#52c7ea"
};

function AreaChart() {
  return (
    <svg className="areaChart" viewBox="0 0 760 265" preserveAspectRatio="none" role="img" aria-label="Growth chart trending upward">
      <defs>
        <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#665efd" stopOpacity=".58"/><stop offset="100%" stopColor="#665efd" stopOpacity="0"/></linearGradient>
        <linearGradient id="lineStroke" x1="0" x2="1"><stop offset="0%" stopColor="#7a68ff"/><stop offset="62%" stopColor="#c06cf5"/><stop offset="100%" stopColor="#f39be6"/></linearGradient>
      </defs>
      {[35, 90, 145, 200, 255].map(y => <line key={y} x1="0" x2="760" y1={y} y2={y} stroke="rgba(255,255,255,.08)" strokeWidth="1" />)}
      <path d="M0,225 C25,210 42,216 62,194 C85,171 107,179 128,155 C150,137 174,147 197,128 C222,109 243,117 268,100 C291,86 313,104 337,88 C360,75 385,84 408,69 C434,53 457,77 482,59 C507,40 529,60 554,43 C577,26 604,47 630,29 C656,17 680,37 704,22 C724,14 743,19 760,12 L760,265 L0,265 Z" fill="url(#areaFill)"/>
      <path d="M0,225 C25,210 42,216 62,194 C85,171 107,179 128,155 C150,137 174,147 197,128 C222,109 243,117 268,100 C291,86 313,104 337,88 C360,75 385,84 408,69 C434,53 457,77 482,59 C507,40 529,60 554,43 C577,26 604,47 630,29 C656,17 680,37 704,22 C724,14 743,19 760,12" fill="none" stroke="url(#lineStroke)" strokeWidth="4" strokeLinecap="round"/>
      <line x1="408" x2="408" y1="58" y2="265" stroke="rgba(255,255,255,.22)" strokeDasharray="5 6"/>
      <circle cx="408" cy="69" r="7" fill="#665efd" stroke="white" strokeWidth="3"/>
    </svg>
  );
}

function Donut({ items }: { items: DashboardConfig["chartLegend"] }) {
  const colors = items.map(item => toneHex[item.tone]).join(", ");
  return (
    <div className="donutWrap">
      <div className="donut" style={{ background: `conic-gradient(${colors})` }}><span><strong className="tabular">$124K</strong><small>total</small></span></div>
      <div className="legendList">{items.map(item => <div key={item.label}><i style={{ background: toneHex[item.tone] }} /><span>{item.label}</span><strong className="tabular">{item.value}</strong><small>{item.share}</small></div>)}</div>
    </div>
  );
}

function DarkChartCard({ config }: { config: DashboardConfig }) {
  return (
    <section className="darkPanel chartPanel">
      <div className="darkPanelHeader">
        <div><p>{config.chartTitle}</p><div className="chartValue"><strong className="tabular">{config.chartValue}</strong><Badge tone="green">{config.chartDelta}</Badge></div><small>Compared with the previous selected period</small></div>
        <div className="segmented"><button>Daily</button><button className="selected">Weekly</button><button>Monthly</button><MiniMenu /></div>
      </div>
      <div className="chartGrid">
        <div className="chartStage"><div className="chartYAxis"><span>$160K</span><span>$120K</span><span>$80K</span><span>$40K</span><span>$0</span></div><AreaChart /><div className="chartXAxis"><span>May 5</span><span>May 12</span><span>May 19</span><span>May 26</span><span>Jun 2</span></div><div className="chartTooltip"><small>May 19, 2025</small><strong className="tabular">$124,560</strong></div></div>
        <Donut items={config.chartLegend} />
      </div>
    </section>
  );
}

function DataTable({ config }: { config: DashboardConfig }) {
  return (
    <Panel title={config.tableTitle} action="View all" className="tablePanel">
      <FilterBar placeholder={`Search ${config.tableTitle.toLowerCase()}…`} />
      <div className="tableScroll"><table><thead><tr>{config.columns.map(column => <th key={column.key}>{column.label}</th>)}<th /></tr></thead><tbody>{config.rows.map((row, rowIndex) => <tr key={`${rowIndex}-${Object.values(row)[0]}`}>
        {config.columns.map((column, cellIndex) => {
          const value = row[column.key] ?? "—";
          const isStatus = column.key === "status";
          return <td key={column.key} className={/[0-9$%]/.test(value) ? "tabular" : ""}>{cellIndex === 0 ? <div className="entityCell"><span className="entityAvatar">{value.slice(0, 2).toUpperCase()}</span><div><strong>{value}</strong><small>{rowIndex % 2 ? "workspace.io" : "customer account"}</small></div></div> : isStatus ? <Badge tone={value.toLowerCase().includes("active") || value.toLowerCase().includes("success") || value.toLowerCase().includes("complete") || value.startsWith("+") ? "green" : value.toLowerCase().includes("past") || value.toLowerCase().includes("high") || value.toLowerCase().includes("overdue") || value.startsWith("-") ? "ruby" : "indigo"}>{value}</Badge> : value}</td>;
        })}<td><MiniMenu /></td></tr>)}</tbody></table></div>
      <div className="pagination"><span>Showing {config.rows.length} results</span><div><button>‹</button><button className="active">1</button><button>2</button><button>3</button><button>›</button></div></div>
    </Panel>
  );
}

function UpgradeCard({ config }: { config: DashboardConfig }) {
  return (
    <section className="upgradeCard">
      <div><span className="eyebrowOnDark"><Sparkles size={14} /> Premium</span><h3>{config.upgradeTitle}</h3><p>{config.upgradeCopy}</p><ul><li><CheckCircle2 size={15}/> Advanced automation</li><li><CheckCircle2 size={15}/> Deeper analytics</li><li><CheckCircle2 size={15}/> Priority support</li></ul><Button small>Upgrade plan <ArrowUpRight size={14}/></Button></div>
      <div className="upgradeArt"><i /><i /><i /><WandSparkles size={42}/></div>
    </section>
  );
}

function AnalyticsExtras() {
  const heat = [100,68,45,32,25,16,9,100,71,48,34,27,17,10,100,70,46,33,24,15,9,100,69,44,31,23,14,8];
  return <div className="analyticsExtras">
    <Panel title="Cohort retention heatmap"><div className="heatmap">{heat.map((v, i) => <span key={i} style={{ opacity: .18 + v / 125 }}>{v}%</span>)}</div></Panel>
    <Panel title="Activation funnel"><div className="funnel"><i/><i/><i/><i/><i/></div><div className="funnelLabels"><span>Visited · 27,845</span><span>Signed up · 9,742</span><span>Trial · 6,213</span><span>Activated · 3,428</span><span>Paid · 1,842</span></div></Panel>
  </div>;
}

function ProductExtras() {
  return <Panel title="Plan editor" action="Editing"><div className="toggleList">{["Unlimited records","Advanced analytics","Custom dashboards","API access","White label","Priority support","SSO / SAML","Audit logs"].map((item, index) => <div key={item}><span>{item}</span><i className={index === 4 || index === 6 ? "toggle" : "toggle on"}/></div>)}</div><Button small>Save changes</Button></Panel>;
}

function IntegrationExtras() {
  return <Panel title="Automation flow" action="View all"><div className="flow"><span>New customer created</span><b>↓</b><span>Create subscription</span><b>↓</b><span>Send welcome email</span><b>↓</b><span>Notify success team</span></div></Panel>;
}

function SettingsExtras() {
  return <div className="settingsGrid">
    <Panel title="Notification preferences" action="Edit"><div className="toggleList">{["Invoice & billing alerts","Security alerts","Product updates","Marketing updates"].map((item, index) => <div key={item}><span>{item}</span><i className={index < 2 ? "toggle on" : "toggle"}/></div>)}</div></Panel>
    <Panel title="Security settings"><div className="settingsList">{["Two-factor authentication","Single Sign-On (SSO)","Password policy","Session timeout"].map((item, index) => <div key={item}><span>{item}</span><Badge tone={index < 3 ? "green" : "neutral"}>{index < 3 ? "On" : "30 min"}</Badge></div>)}</div></Panel>
  </div>;
}

function VariantExtras({ variant }: { variant: DashboardConfig["variant"] }) {
  if (variant === "analytics") return <AnalyticsExtras />;
  if (variant === "products") return <ProductExtras />;
  if (variant === "integrations") return <IntegrationExtras />;
  if (variant === "settings") return <SettingsExtras />;
  return null;
}

export function DashboardRenderer({ config }: { config: DashboardConfig }) {
  return (
    <DashboardShell area={config.area} activeKey={config.key} cta={config.cta}>
      <section className="pageIntro">
        <div><span className="statusPill"><ShieldCheck size={14}/> All systems operational</span><h1>{config.title}</h1><p>{config.subtitle}</p></div>
        <div className="introActions"><button className="datePill"><CalendarDays size={16}/> May 5 – Jun 2, 2025</button><button className="datePill"><Download size={16}/> Export</button></div>
      </section>
      <section className="metricsGrid">{config.metrics.map((metric, index) => <MetricCard key={metric.label} metric={metric} index={index} />)}</section>
      <section className="dashboardHeroGrid">
        <DarkChartCard config={config} />
        <div className="heroSideStack">
          <Panel title={config.sideTitle} action="Manage"><div className="progress topProgress"><i /></div><Checklist items={config.sideItems} /></Panel>
          <UpgradeCard config={config} />
        </div>
      </section>
      <VariantExtras variant={config.variant} />
      <section className="dashboardBottomGrid">
        <DataTable config={config} />
        <div className="bottomSideStack"><Panel title="Recent activity" action="View all"><ActivityList items={config.activity} /></Panel><Panel title="Account health"><div className="healthScore"><CircleDollarSign size={32}/><div><strong>Excellent</strong><span>92 / 100</span></div></div><div className="healthBars"><i style={{width:"92%"}}/><i style={{width:"76%"}}/><i style={{width:"84%"}}/></div></Panel></div>
      </section>
    </DashboardShell>
  );
}
