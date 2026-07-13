import type { Metadata } from "next";
import { MarketingRenderer } from "@/components/marketing-renderer";
import { marketingConfigs } from "@/data/marketing-configs";

export const metadata: Metadata = { title: "Integrations" };
export default function Page() { return <MarketingRenderer config={marketingConfigs.integrations!} />; }
