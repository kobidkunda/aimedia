import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ChevronDown, PanelLeftClose, Search } from "lucide-react";
import { Brand } from "./brand";
import { iconMap, type IconName } from "./icons";
import { Button } from "./ui";

const adminNav: Array<[string, string, IconName]> = [
  ["Overview", "/admin/overview", "dashboard"], ["Users & Teams", "/admin/users", "users"], ["Subscriptions", "/admin/subscriptions", "billing"], ["Revenue & Finance", "/admin/revenue", "payments"], ["Analytics", "/admin/analytics", "chart"], ["Reports & Exports", "/admin/reports", "report"], ["Products & Plans", "/admin/products", "products"], ["Integrations & API", "/admin/integrations", "integration"], ["Support & Success", "/admin/support", "support"], ["Settings & Security", "/admin/settings", "settings"]
];

const userNav: Array<[string, string, IconName]> = [
  ["Dashboard", "/dashboard/overview", "dashboard"], ["Customers", "/dashboard/customers", "users"], ["Subscriptions", "/dashboard/subscriptions", "billing"], ["Invoices", "/dashboard/invoices", "invoice"], ["Payments", "/dashboard/payments", "payments"], ["Analytics", "/dashboard/analytics", "chart"], ["Reports", "/dashboard/reports", "report"], ["Products", "/dashboard/products", "products"], ["Integrations", "/dashboard/integrations", "integration"], ["Settings", "/dashboard/settings", "settings"]
];

export function DashboardShell({ area, activeKey, cta, children }: { area: "admin" | "user"; activeKey: string; cta: string; children: ReactNode }) {
  const nav = area === "admin" ? adminNav : userNav;
  return (
    <div className="appShell">
      <aside className="sidebar">
        <Brand />
        {area === "admin" && <span className="adminLabel">ADMIN</span>}
        <nav className="sideNav">
          {nav.map(([label, href, icon]) => {
            const Icon = iconMap[icon];
            const active = href.endsWith(`/${activeKey}`);
            return <Link className={active ? "sideLink active" : "sideLink"} href={href} key={href}><Icon size={17} /><span>{label}</span></Link>;
          })}
        </nav>
        <div className="sidebarBottom">
          <div className="helpCard"><span>?</span><div><strong>Need help?</strong><small>Visit our Help Center</small></div></div>
          <div className="planCard">
            <div><strong>{area === "admin" ? "Platform Plan" : "Growth Plan"}</strong><span>{area === "admin" ? "Enterprise" : "Manage"}</span></div>
            <p className="tabular">$5,000 / $10,000 MRR</p>
            <div className="progress"><i /></div>
            <small>50% of limit used</small>
            <Button small>Upgrade plan</Button>
          </div>
          <button className="collapseButton"><PanelLeftClose size={16} /> Collapse</button>
        </div>
      </aside>
      <main className="appMain">
        <div className="meshBackdrop" aria-hidden="true"><i /><i /><i /></div>
        <header className="topbar">
          <nav className="topNav"><Link href="/">Overview</Link><Link href="/customers">Customers</Link><Link href="/pricing">Revenue</Link><Link href="/features">Products</Link><Link href="/resources">Reports</Link></nav>
          <div className="topActions">
            <label className="topSearch"><Search size={15} /><input aria-label="Global search" placeholder="Search customers, invoices…" /><kbd>⌘ K</kbd></label>
            <button className="notification"><Bell size={18} /><span>3</span></button>
            <div className="avatar">AM</div>
            <Button>{cta} <ChevronDown size={14} /></Button>
          </div>
        </header>
        <div className="pageCanvas">{children}</div>
      </main>
    </div>
  );
}
