import type { Metadata } from "next";

import { V3Pricing } from "@/components/marketing/v3-landing/v3-pricing";

export const metadata: Metadata = {
  title: "APZHUB pricing — start with what you need",
  description:
    "Start with APZPRD, APZQEP or APZPEN. Published amounts are confirmed with you — not invented on this page.",
  metadataBase: new URL("https://apzhub.com"),
  alternates: { canonical: "https://apzhub.com/pricing" },
};

export default function PricingPage() {
  return <V3Pricing />;
}
