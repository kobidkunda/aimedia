import type { Metadata } from "next";
import { DashboardRenderer } from "@/components/dashboard-renderer";
import { adminConfigs } from "@/data/dashboard-configs";

export const metadata: Metadata = { title: "Support Admin" };
export default function Page() { return <DashboardRenderer config={adminConfigs.support} />; }
