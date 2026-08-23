import type { Metadata } from "next";

import { V3Marketplace } from "@/components/marketing/v3-landing/v3-marketplace";

export const metadata: Metadata = {
  title: "APZHUB marketplace — start with what you need",
  description:
    "Choose APZPRD, APZQEP or APZPEN. Start with what you need. Add more when you are ready.",
  metadataBase: new URL("https://apzhub.com"),
  alternates: { canonical: "https://apzhub.com/marketplace" },
};

export default async function MarketplacePage({
  searchParams,
}: {
  readonly searchParams: Promise<{ readonly pillar?: string }>;
}) {
  const { pillar } = await searchParams;
  return <V3Marketplace pillar={pillar ?? "all"} />;
}
