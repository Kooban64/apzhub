import { MarketingRouteShell } from "@/components/marketing/v3-landing/marketing-route-shell";
import { getMarketingSite, resolveMarketingSiteFromHost } from "@/lib/marketing/sites";
import type { ReactNode } from "react";
import { headers } from "next/headers";

export default async function MarketingLayout({ children }: { children: ReactNode }) {
  const host = (await headers()).get("host");
  const site = getMarketingSite(resolveMarketingSiteFromHost(host));

  return <MarketingRouteShell site={site}>{children}</MarketingRouteShell>;
}
