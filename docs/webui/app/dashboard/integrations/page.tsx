import type { Metadata } from "next";
import { DashboardRenderer } from "@/components/dashboard-renderer";
import { userConfigs } from "@/data/dashboard-configs";

export const metadata: Metadata = { title: "Integrations" };
export default function Page() { return <DashboardRenderer config={userConfigs.integrations} />; }
