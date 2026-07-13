export type Tone = "indigo" | "green" | "ruby" | "orange" | "cyan";

export interface Metric {
  label: string;
  value: string;
  delta: string;
  tone?: Tone;
}

export interface TableColumn {
  key: string;
  label: string;
}

export interface TableRow {
  [key: string]: string;
}

export interface DashboardConfig {
  key: string;
  area: "admin" | "user";
  title: string;
  subtitle: string;
  eyebrow?: string;
  cta: string;
  metrics: Metric[];
  chartTitle: string;
  chartValue: string;
  chartDelta: string;
  chartLegend: Array<{ label: string; value: string; share: string; tone: Tone }>;
  tableTitle: string;
  columns: TableColumn[];
  rows: TableRow[];
  sideTitle: string;
  sideItems: string[];
  activity: string[];
  upgradeTitle: string;
  upgradeCopy: string;
  variant: "overview" | "users" | "billing" | "finance" | "analytics" | "reports" | "products" | "integrations" | "support" | "settings";
}

export interface MarketingConfig {
  key: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  primaryCta: string;
  secondaryCta: string;
  proof: string;
  features: Array<{ title: string; copy: string }>;
  stat: string;
  statLabel: string;
  variant: "home" | "features" | "pricing" | "solutions" | "customers" | "integrations" | "resources" | "blog" | "about" | "contact";
}
