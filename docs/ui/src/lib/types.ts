export type Metric = { label: string; value: string; change: string; tone?: "good" | "warn" | "bad" | "neutral"; };
export type Action = { label: string; href: string; variant?: "primary" | "secondary"; };
export type Panel = { title: string; description: string; items: string[]; cta?: string; };
export type TableRow = { name: string; status: string; detail: string; value: string; };
export type PageConfig = {
  role: "Admin" | "User";
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  accent: string;
  nav: { label: string; href: string }[];
  metrics: Metric[];
  actions: Action[];
  panels: Panel[];
  table: { title: string; rows: TableRow[] };
};
