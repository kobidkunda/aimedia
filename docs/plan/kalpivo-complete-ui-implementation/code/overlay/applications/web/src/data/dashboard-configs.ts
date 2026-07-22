import type { DashboardConfig, Metric, TableColumn, TableRow, Tone } from "./types";

const customers = [
  { customer: "Acme Corporation", plan: "Enterprise", status: "Active", amount: "$12,450", date: "Jun 15, 2025" },
  { customer: "Vertex Labs", plan: "Growth", status: "Active", amount: "$8,940", date: "Jun 08, 2025" },
  { customer: "Pioneer Co", plan: "Pro", status: "Past due", amount: "$4,950", date: "May 28, 2025" },
  { customer: "Northfield Inc.", plan: "Growth", status: "Active", amount: "$4,200", date: "Jun 21, 2025" },
  { customer: "Bluepeak Studio", plan: "Pro", status: "Trial", amount: "$3,600", date: "Jun 25, 2025" },
  { customer: "Summit Analytics", plan: "Enterprise", status: "Active", amount: "$12,000", date: "Aug 01, 2025" }
];

const commonColumns = [
  { key: "customer", label: "Customer" },
  { key: "plan", label: "Plan" },
  { key: "status", label: "Status" },
  { key: "amount", label: "MRR" },
  { key: "date", label: "Renewal" }
];

const adminConfigsRaw = {
  overview: {
    key: "overview", area: "admin" as const, title: "Admin Overview", subtitle: "Real-time insights and controls for your Kalpivo platform.", cta: "Create", variant: "overview" as const,
    metrics: [
      { label: "MRR", value: "$124,560", delta: "↑ 12.4% vs last month" },
      { label: "Active accounts", value: "2,340", delta: "↑ 8.7% vs last month", tone: "green" as Tone },
      { label: "New signups", value: "312", delta: "↑ 15.3% vs last month", tone: "cyan" as Tone },
      { label: "Churn rate", value: "2.48%", delta: "↓ 0.42pp vs last month", tone: "ruby" as Tone },
      { label: "Support SLA", value: "98.6%", delta: "↑ 1.3pp vs last month", tone: "orange" as Tone },
      { label: "System health", value: "All good", delta: "100% uptime", tone: "green" as Tone }
    ],
    chartTitle: "Revenue trend", chartValue: "$124,560", chartDelta: "↑ 12.4%", chartLegend: [
      { label: "Pro", value: "$62,280", share: "50%", tone: "indigo" as Tone },
      { label: "Growth", value: "$37,368", share: "30%", tone: "ruby" as Tone },
      { label: "Starter", value: "$18,684", share: "15%", tone: "orange" as Tone },
      { label: "Enterprise", value: "$6,228", share: "5%", tone: "green" as Tone }
    ],
    tableTitle: "Top accounts by MRR", columns: commonColumns, rows: customers,
    sideTitle: "Onboarding checklist", sideItems: ["Configure payment provider", "Set up first product", "Invite team members", "Connect analytics", "Review security settings", "Import customers"],
    activity: ["New account created · Brightwave LLC", "Subscription upgraded · Vertex Labs", "Payment received · Acme Corporation", "Invoice sent · Pioneer Co"],
    upgradeTitle: "Unlock more growth", upgradeCopy: "Upgrade to Enterprise for advanced controls, priority support, and unlimited scale."
  },
  users: {
    key: "users", area: "admin" as const, title: "User & Team Management", subtitle: "Manage users, roles, permissions, and access across your organization.", cta: "Invite user", variant: "users" as const,
    metrics: [
      { label: "Total users", value: "126", delta: "↑ 12.4% vs last month" },
      { label: "Active users", value: "98", delta: "↑ 8.7% vs last month", tone: "green" as Tone },
      { label: "Pending invites", value: "7", delta: "↓ 12.5% vs last month", tone: "orange" as Tone },
      { label: "Admin accounts", value: "12", delta: "↑ 9.1% vs last month" },
      { label: "Retention (30d)", value: "92.3%", delta: "↑ 3.6pp vs last month", tone: "ruby" as Tone }
    ],
    chartTitle: "User activity", chartValue: "98 active", chartDelta: "↑ 8.7%", chartLegend: [
      { label: "Admins", value: "12", share: "9.5%", tone: "indigo" as Tone }, { label: "Managers", value: "24", share: "19%", tone: "cyan" as Tone }, { label: "Editors", value: "48", share: "38%", tone: "ruby" as Tone }, { label: "Viewers", value: "42", share: "33.5%", tone: "green" as Tone }
    ],
    tableTitle: "All users", columns: [
      { key: "customer", label: "User" }, { key: "plan", label: "Role" }, { key: "workspace", label: "Workspace" }, { key: "status", label: "Status" }, { key: "date", label: "Last active" }
    ], rows: [
      { customer: "Alex Johnson", plan: "Admin", workspace: "Acme Corp", status: "Active", date: "2m ago" },
      { customer: "Sarah Chen", plan: "Manager", workspace: "Acme Corp", status: "Active", date: "1h ago" },
      { customer: "Michael Rivera", plan: "Editor", workspace: "Acme Corp", status: "Active", date: "3h ago" },
      { customer: "Priya Patel", plan: "Viewer", workspace: "Acme Corp", status: "Active", date: "1d ago" },
      { customer: "David Kim", plan: "Admin", workspace: "Bluepeak Studio", status: "Active", date: "15m ago" },
      { customer: "Olivia Martinez", plan: "Viewer", workspace: "Vertex Labs", status: "Pending", date: "—" }
    ],
    sideTitle: "Selected user", sideItems: ["Full access · User management", "Full access · Billing", "Read & write · Integrations", "Read only · Audit logs", "SSO enabled"],
    activity: ["Updated workspace settings", "Invited 2 users", "Changed role: Manager → Admin", "Logged in from Chrome"],
    upgradeTitle: "Advanced access controls", upgradeCopy: "Unlock SSO, SCIM, advanced permissions, audit retention, and priority support."
  },
  subscriptions: {
    key: "subscriptions", area: "admin" as const, title: "Subscriptions & Billing Admin", subtitle: "Manage platform subscriptions, billing health, and revenue operations.", cta: "Add subscription", variant: "billing" as const,
    metrics: [
      { label: "Active subscriptions", value: "2,340", delta: "↑ 8.7%" }, { label: "Trials in progress", value: "378", delta: "↑ 12.2%" }, { label: "Expansion revenue", value: "$18,730", delta: "↑ 15.4%", tone: "green" as Tone }, { label: "Failed renewals", value: "47", delta: "↑ 18.1%", tone: "ruby" as Tone }, { label: "Cancellations", value: "53", delta: "↓ 5.2%", tone: "orange" as Tone }, { label: "Recovered revenue", value: "$4,820", delta: "↑ 23.6%", tone: "green" as Tone }
    ], chartTitle: "Subscription growth", chartValue: "$124,560", chartDelta: "↑ 12.4%", chartLegend: [
      { label: "Pro", value: "$58,340", share: "46.9%", tone: "indigo" as Tone }, { label: "Growth", value: "$39,620", share: "31.8%", tone: "ruby" as Tone }, { label: "Starter", value: "$15,120", share: "12.2%", tone: "orange" as Tone }, { label: "Scale", value: "$8,950", share: "7.2%", tone: "cyan" as Tone }
    ], tableTitle: "Subscriptions", columns: commonColumns, rows: customers,
    sideTitle: "Dunning automation", sideItems: ["1,243 recovery emails sent", "24.6% recovery rate", "$4,820 recovered revenue", "7 active dunning cases"],
    activity: ["Failed renewal flagged", "Trial converted to Growth", "Card expiration reminder sent", "Enterprise renewal approved"],
    upgradeTitle: "Upgrade to Scale or Enterprise", upgradeCopy: "Add advanced dunning, billing workflows, consolidated invoicing, and a success manager."
  },
  revenue: {
    key: "revenue", area: "admin" as const, title: "Revenue & Finance", subtitle: "Comprehensive financial overview and revenue intelligence.", cta: "Download report", variant: "finance" as const,
    metrics: [
      { label: "Gross revenue", value: "$1,248,560", delta: "↑ 15.6%" }, { label: "Net revenue", value: "$1,082,430", delta: "↑ 13.2%", tone: "green" as Tone }, { label: "Payouts pending", value: "$185,240", delta: "↓ 4.3%", tone: "orange" as Tone }, { label: "Refund rate", value: "1.84%", delta: "↓ 0.28pp", tone: "ruby" as Tone }, { label: "Avg contract value", value: "$2,840", delta: "↑ 8.7%", tone: "cyan" as Tone }, { label: "Cash collected", value: "$965,210", delta: "↑ 11.9%", tone: "green" as Tone }
    ], chartTitle: "Revenue trend", chartValue: "$1,082,430", chartDelta: "↑ 13.2%", chartLegend: [
      { label: "Pro plan", value: "$512,340", share: "47.3%", tone: "indigo" as Tone }, { label: "Growth plan", value: "$312,420", share: "28.9%", tone: "ruby" as Tone }, { label: "Enterprise", value: "$182,210", share: "16.8%", tone: "orange" as Tone }, { label: "Add-ons", value: "$75,460", share: "7%", tone: "cyan" as Tone }
    ], tableTitle: "Recent transactions", columns: [
      { key: "customer", label: "Customer" }, { key: "invoice", label: "Invoice" }, { key: "date", label: "Issue date" }, { key: "amount", label: "Amount" }, { key: "status", label: "Status" }
    ], rows: customers.map((row, i) => ({ ...row, invoice: `INV-2025-${1048 - i}` })),
    sideTitle: "Collections summary", sideItems: ["$965,210 paid", "$142,680 overdue", "28 day DSO", "92.1% collection efficiency"],
    activity: ["Payout scheduled · $92,430", "Refund rate threshold exceeded", "3 overdue invoices", "Forecast updated"],
    upgradeTitle: "Premium insights", upgradeCopy: "Unlock advanced forecasting, cohort analysis, profitability by segment, and scenario planning."
  },
  analytics: {
    key: "analytics", area: "admin" as const, title: "Analytics & Growth Intelligence", subtitle: "Real-time insights to grow your business with confidence.", cta: "Export CSV", variant: "analytics" as const,
    metrics: [
      { label: "ARR", value: "$3.45M", delta: "↑ 18.7%" }, { label: "LTV (12mo)", value: "$4,820", delta: "↑ 12.4%", tone: "green" as Tone }, { label: "CAC blended", value: "$215", delta: "↓ 6.3%", tone: "ruby" as Tone }, { label: "Activation rate", value: "36.7%", delta: "↑ 7.3pp", tone: "cyan" as Tone }, { label: "Churn rate", value: "2.48%", delta: "↓ 0.42pp", tone: "ruby" as Tone }, { label: "Growth rate", value: "9.12%", delta: "↑ 2.1pp", tone: "green" as Tone }
    ], chartTitle: "MRR over time", chartValue: "$287,540", chartDelta: "↑ 12.4%", chartLegend: [
      { label: "Enterprise", value: "$128,450", share: "44.7%", tone: "indigo" as Tone }, { label: "Mid-market", value: "$96,230", share: "33.5%", tone: "cyan" as Tone }, { label: "SMB", value: "$42,870", share: "14.9%", tone: "ruby" as Tone }, { label: "Startup", value: "$19,540", share: "6.9%", tone: "orange" as Tone }
    ], tableTitle: "Key changes vs previous 30 days", columns: [
      { key: "customer", label: "Metric" }, { key: "current", label: "Current" }, { key: "previous", label: "Previous" }, { key: "amount", label: "Change" }, { key: "status", label: "Change %" }
    ], rows: [
      { customer: "MRR", current: "$287,540", previous: "$255,820", amount: "+$31,720", status: "+12.4%" }, { customer: "New customers", current: "1,240", previous: "1,012", amount: "+228", status: "+22.5%" }, { customer: "Churn rate", current: "2.48%", previous: "2.90%", amount: "-0.42pp", status: "-14.5%" }, { customer: "ARPU", current: "$262", previous: "$238", amount: "+$24", status: "+10.1%" }
    ],
    sideTitle: "AI growth opportunities", sideItems: ["Reduce Week 1 churn · High impact", "Improve trial conversion · High impact", "Expand in North America", "Win-back inactive users"],
    activity: ["Cohort retention improved", "Enterprise activation increased", "CAC reduced by 6.3%", "New benchmark available"],
    upgradeTitle: "Unlock advanced analytics", upgradeCopy: "Get cohort drilldowns, advanced forecasting, custom benchmarks, and anomaly alerts."
  },
  reports: {
    key: "reports", area: "admin" as const, title: "Reports & Exports", subtitle: "Create, schedule, and manage reports to monitor and grow your business.", cta: "Create report", variant: "reports" as const,
    metrics: [
      { label: "Total reports", value: "48", delta: "↑ 12" }, { label: "Scheduled reports", value: "16", delta: "↑ 4", tone: "cyan" as Tone }, { label: "Generated reports", value: "124", delta: "↑ 28", tone: "green" as Tone }, { label: "Exports this month", value: "312", delta: "↑ 34", tone: "ruby" as Tone }, { label: "Storage used", value: "128 GB", delta: "50% of 250 GB", tone: "orange" as Tone }
    ], chartTitle: "MRR & Growth Overview", chartValue: "$124,560", chartDelta: "↑ 12.4%", chartLegend: [
      { label: "New MRR", value: "$18,250", share: "+8.7%", tone: "indigo" as Tone }, { label: "Expansion MRR", value: "$9,420", share: "+15.3%", tone: "green" as Tone }, { label: "Churned MRR", value: "$3,110", share: "-2.4%", tone: "ruby" as Tone }, { label: "Net MRR", value: "$24,560", share: "+12.4%", tone: "cyan" as Tone }
    ], tableTitle: "Recent exports", columns: [
      { key: "customer", label: "Report" }, { key: "plan", label: "Type" }, { key: "owner", label: "Generated by" }, { key: "date", label: "Generated on" }, { key: "status", label: "Status" }
    ], rows: [
      { customer: "Revenue Report · May 2025", plan: "Scheduled", owner: "System", date: "May 31, 8:00 AM", status: "Completed" }, { customer: "Customer Report · May 2025", plan: "Scheduled", owner: "System", date: "May 31, 8:00 AM", status: "Completed" }, { customer: "Subscription Report · May 2025", plan: "Scheduled", owner: "System", date: "May 31, 8:00 AM", status: "Completed" }, { customer: "Product Report · Q2 2025", plan: "Manual", owner: "Alex Morgan", date: "May 29, 11:12 AM", status: "Completed" }
    ], sideTitle: "Schedule a report", sideItems: ["Monthly cadence", "3 recipients", "PDF + summary metrics", "Include Kalpivo branding"],
    activity: ["Revenue report exported", "Customer report scheduled", "Storage reached 50%", "Finance recipient added"],
    upgradeTitle: "Advanced reporting", upgradeCopy: "Automate branded reports and export to BigQuery, S3, Snowflake, or your data warehouse."
  },
  products: {
    key: "products", area: "admin" as const, title: "Products & Plans", subtitle: "Manage products, pricing, usage limits, and monetization.", cta: "New product", variant: "products" as const,
    metrics: [
      { label: "Total products", value: "6", delta: "↑ 1" }, { label: "Active plans", value: "18", delta: "↑ 2", tone: "green" as Tone }, { label: "Top selling plan", value: "Growth Pro", delta: "$124,560 MRR", tone: "orange" as Tone }, { label: "Trial conversion", value: "18.6%", delta: "↑ 2.4pp", tone: "cyan" as Tone }, { label: "Avg revenue/customer", value: "$72.40", delta: "↑ 8.7%", tone: "indigo" as Tone }
    ], chartTitle: "Revenue by product", chartValue: "$594,265", chartDelta: "MRR", chartLegend: [
      { label: "Kalpivo Core", value: "$441,873", share: "74.3%", tone: "indigo" as Tone }, { label: "Automations", value: "$86,432", share: "14.5%", tone: "ruby" as Tone }, { label: "Insights", value: "$53,120", share: "8.9%", tone: "orange" as Tone }, { label: "Add-ons", value: "$12,840", share: "2.3%", tone: "cyan" as Tone }
    ], tableTitle: "Product catalog", columns: [
      { key: "customer", label: "Product / Plan" }, { key: "plan", label: "Billing" }, { key: "price", label: "Price" }, { key: "status", label: "Status" }, { key: "amount", label: "MRR" }
    ], rows: [
      { customer: "Kalpivo Core · Starter", plan: "Monthly", price: "$0", status: "Active", amount: "$0" }, { customer: "Kalpivo Core · Pro", plan: "Monthly", price: "$29", status: "Active", amount: "$99,209" }, { customer: "Kalpivo Core · Growth", plan: "Monthly", price: "$79", status: "Active", amount: "$182,806" }, { customer: "Automations · Professional", plan: "Monthly", price: "$49", status: "Active", amount: "$41,629" }, { customer: "Insights · Enterprise", plan: "Annual", price: "$199", status: "Active", amount: "$20,721" }
    ], sideTitle: "Plan editor", sideItems: ["Unlimited records", "Advanced analytics", "Custom dashboards", "API access", "Priority support"],
    activity: ["Growth Pro price updated", "API Access add-on enabled", "New coupon created", "Enterprise plan published"],
    upgradeTitle: "Cross-sell opportunities", upgradeCopy: "Turn usage signals into product-led upsells with targeted plan recommendations."
  },
  integrations: {
    key: "integrations", area: "admin" as const, title: "Integrations & API", subtitle: "Manage connected apps, automation flows, webhooks, and API access.", cta: "Add integration", variant: "integrations" as const,
    metrics: [
      { label: "Connected apps", value: "12", delta: "↑ 2" }, { label: "Active automations", value: "8", delta: "↑ 1", tone: "cyan" as Tone }, { label: "Sync health", value: "99.8%", delta: "↑ 0.6%", tone: "green" as Tone }, { label: "API usage", value: "68.4K / 100K", delta: "↑ 12.4%", tone: "indigo" as Tone }
    ], chartTitle: "API usage", chartValue: "68,432", chartDelta: "requests", chartLegend: [
      { label: "Payments", value: "22,840", share: "33.4%", tone: "indigo" as Tone }, { label: "CRM", value: "18,730", share: "27.4%", tone: "cyan" as Tone }, { label: "Analytics", value: "15,482", share: "22.6%", tone: "green" as Tone }, { label: "Other", value: "11,380", share: "16.6%", tone: "orange" as Tone }
    ], tableTitle: "Connected integrations", columns: [
      { key: "customer", label: "Integration" }, { key: "plan", label: "Category" }, { key: "status", label: "Status" }, { key: "date", label: "Last sync" }, { key: "amount", label: "Events" }
    ], rows: [
      { customer: "PayGate", plan: "Payments", status: "Connected", date: "2m ago", amount: "12,580" }, { customer: "Nexus CRM", plan: "CRM", status: "Connected", date: "5m ago", amount: "8,240" }, { customer: "Mailflow", plan: "Email", status: "Connected", date: "12m ago", amount: "6,102" }, { customer: "Insightlytics", plan: "Analytics", status: "Connected", date: "18m ago", amount: "4,880" }, { customer: "LedgerPro", plan: "Accounting", status: "Connected", date: "25m ago", amount: "2,430" }
    ], sideTitle: "Automation flow", sideItems: ["New customer created", "Create subscription", "Send welcome email", "Notify success team"],
    activity: ["Payment sync completed", "Customer data synced", "Webhook delivered", "API key rotated"],
    upgradeTitle: "Unlock more power", upgradeCopy: "Access premium integrations, advanced automation, higher API limits, and priority sync."
  },
  support: {
    key: "support", area: "admin" as const, title: "Support & Success Center", subtitle: "Manage support operations and drive customer success.", cta: "New ticket", variant: "support" as const,
    metrics: [
      { label: "Open tickets", value: "132", delta: "↑ 18%", tone: "ruby" as Tone }, { label: "SLA compliance", value: "94.2%", delta: "↑ 6.3pp", tone: "green" as Tone }, { label: "CSAT score", value: "4.7 / 5", delta: "↑ 0.3", tone: "orange" as Tone }, { label: "First response", value: "32m", delta: "hover-12m", tone: "cyan" as Tone }, { label: "Escalations", value: "18", delta: "↑ 8", tone: "ruby" as Tone }, { label: "Renewal risk", value: "21", delta: "12% of customers", tone: "orange" as Tone }
    ], chartTitle: "Support workload", chartValue: "1,248", chartDelta: "tickets", chartLegend: [
      { label: "Resolved", value: "1,016", share: "81.4%", tone: "green" as Tone }, { label: "Open", value: "132", share: "10.6%", tone: "indigo" as Tone }, { label: "Pending", value: "72", share: "5.8%", tone: "orange" as Tone }, { label: "Escalated", value: "28", share: "2.2%", tone: "ruby" as Tone }
    ], tableTitle: "Tickets", columns: [
      { key: "customer", label: "Ticket" }, { key: "plan", label: "Priority" }, { key: "status", label: "Status" }, { key: "owner", label: "Assignee" }, { key: "date", label: "SLA" }
    ], rows: [
      { customer: "Unable to process ACH payment", plan: "High", status: "Open", owner: "Sarah K.", date: "-1h 12m" }, { customer: "Error exporting financial report", plan: "Medium", status: "In progress", owner: "Mike D.", date: "2h 45m" }, { customer: "Custom approval workflow", plan: "Low", status: "Pending", owner: "Priya N.", date: "4h 12m" }, { customer: "Subscription not renewing", plan: "High", status: "Open", owner: "Alex R.", date: "-45m" }, { customer: "QuickBooks integration help", plan: "Medium", status: "In progress", owner: "Laura B.", date: "1h 20m" }
    ], sideTitle: "Selected ticket", sideItems: ["Acme Corp · Active customer", "High priority", "Billing & Payments", "Response overdue", "3 internal notes"],
    activity: ["Ticket assigned to Sarah K.", "Customer replied", "SLA threshold crossed", "Success playbook started"],
    upgradeTitle: "AI support automation", upgradeCopy: "Add AI triage, smart replies, customer health scoring, and success playbooks."
  },
  settings: {
    key: "settings", area: "admin" as const, title: "Settings, Security & Audit Logs", subtitle: "Manage your organization, security controls, and account activity.", cta: "Save changes", variant: "settings" as const,
    metrics: [
      { label: "Team members", value: "24", delta: "↑ 4" }, { label: "API keys", value: "12", delta: "↑ 2", tone: "cyan" as Tone }, { label: "Security score", value: "92 / 100", delta: "↑ 8 pts", tone: "green" as Tone }, { label: "Account usage", value: "68%", delta: "↑ 12%", tone: "indigo" as Tone }, { label: "Active sessions", value: "5", delta: "View sessions", tone: "orange" as Tone }
    ], chartTitle: "Security activity", chartValue: "92 / 100", chartDelta: "Excellent", chartLegend: [
      { label: "2FA adoption", value: "96%", share: "Strong", tone: "green" as Tone }, { label: "SSO coverage", value: "82%", share: "Healthy", tone: "cyan" as Tone }, { label: "Password policy", value: "100%", share: "Strong", tone: "indigo" as Tone }, { label: "Risky sessions", value: "2", share: "Review", tone: "ruby" as Tone }
    ], tableTitle: "Audit log", columns: [
      { key: "customer", label: "Action" }, { key: "owner", label: "Actor" }, { key: "date", label: "Time" }, { key: "status", label: "Result" }, { key: "amount", label: "Source" }
    ], rows: [
      { customer: "User invited", owner: "Emily Johnson", date: "2m ago", status: "Success", amount: "Web" }, { customer: "Payment succeeded", owner: "System", date: "15m ago", status: "Success", amount: "API" }, { customer: "Plan changed", owner: "Alex Morgan", date: "1h ago", status: "Success", amount: "Web" }, { customer: "Login from new device", owner: "James Wilson", date: "2h ago", status: "Review", amount: "Chrome" }, { customer: "API key created", owner: "Alex Morgan", date: "3h ago", status: "Success", amount: "Web" }
    ], sideTitle: "Organization settings", sideItems: ["Acme Corporation · Verified", "SaaS / Software", "North America", "USD · US Dollar", "English (US)"],
    activity: ["2FA enforced", "SSO policy updated", "Payment method changed", "New API key created"],
    upgradeTitle: "Enterprise-grade security", upgradeCopy: "Unlock SCIM, advanced SSO and MFA policies, custom domains, audit retention, and SLA support."
  }
};

export const adminConfigs: Record<string, DashboardConfig> = adminConfigsRaw;

export const userConfigs: Record<string, DashboardConfig> = {
  overview: {
    ...adminConfigsRaw.overview,
    area: "user" as const,
    title: "Good morning, Alex",
    subtitle: "Here’s what’s happening with your business today.",
    cta: "New invoice",
    variant: "overview" as const,
    sideTitle: "Complete your setup",
    upgradeTitle: "Your Growth Plan"
  },
  customers: {
    ...adminConfigsRaw.users,
    area: "user" as const,
    key: "customers",
    title: "Customers",
    subtitle: "Manage relationships, track customer health, and drive growth.",
    cta: "Add customer",
    variant: "users" as const,
    tableTitle: "All customers",
    sideTitle: "Customer profile",
    upgradeTitle: "Unlock customer intelligence"
  },
  subscriptions: {
    ...adminConfigsRaw.subscriptions,
    area: "user" as const,
    title: "Subscriptions",
    subtitle: "Manage subscriptions and understand plan performance.",
    cta: "Create plan"
  },
  invoices: {
    ...adminConfigsRaw.revenue,
    area: "user" as const,
    key: "invoices",
    title: "Invoices",
    subtitle: "Create, send, and manage every invoice in one place.",
    cta: "New invoice",
    variant: "finance" as const,
    tableTitle: "Invoices",
    sideTitle: "Collections summary",
    upgradeTitle: "Automate collections"
  },
  payments: {
    ...adminConfigsRaw.revenue,
    area: "user" as const,
    key: "payments",
    title: "Payments",
    subtitle: "Track payments, payouts, and checkout performance.",
    cta: "Create payment link",
    variant: "finance" as const,
    tableTitle: "Recent payments",
    sideTitle: "Payout schedule",
    upgradeTitle: "Recover more revenue"
  },
  analytics: {
    ...adminConfigsRaw.analytics,
    area: "user" as const,
    title: "Analytics",
    subtitle: "Advanced insights to help you grow smarter and faster.",
    cta: "Export",
    sideTitle: "AI recommendations"
  },
  reports: {
    ...adminConfigsRaw.reports,
    area: "user" as const,
    title: "Reports",
    subtitle: "Create, save, and export the insights that drive your business.",
    cta: "Create report"
  },
  products: {
    ...adminConfigsRaw.products,
    area: "user" as const,
    title: "Products",
    subtitle: "Manage your catalog, pricing plans, and monetization.",
    cta: "Add product"
  },
  integrations: {
    ...adminConfigsRaw.integrations,
    area: "user" as const,
    title: "Integrations",
    subtitle: "Connect your favorite tools and automate your workflows.",
    cta: "Browse apps"
  },
  settings: {
    ...adminConfigsRaw.settings,
    area: "user" as const,
    title: "Settings",
    subtitle: "Manage your account, team, billing, and preferences.",
    cta: "Save changes",
    upgradeTitle: "Upgrade to Scale"
  }
};
