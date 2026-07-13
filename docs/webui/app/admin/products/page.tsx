import type { Metadata } from "next";
import { DashboardRenderer } from "@/components/dashboard-renderer";
import { adminConfigs } from "@/data/dashboard-configs";

export const metadata: Metadata = { title: "Products Admin" };
export default function Page() { return <DashboardRenderer config={adminConfigs.products} />; }
