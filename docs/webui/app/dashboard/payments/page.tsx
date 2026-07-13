import type { Metadata } from "next";
import { DashboardRenderer } from "@/components/dashboard-renderer";
import { userConfigs } from "@/data/dashboard-configs";

export const metadata: Metadata = { title: "Payments" };
export default function Page() { return <DashboardRenderer config={userConfigs.payments} />; }
