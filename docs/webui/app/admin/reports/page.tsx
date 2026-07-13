import type { Metadata } from "next";
import { DashboardRenderer } from "@/components/dashboard-renderer";
import { adminConfigs } from "@/data/dashboard-configs";

export const metadata: Metadata = { title: "Reports Admin" };
export default function Page() { return <DashboardRenderer config={adminConfigs.reports} />; }
