import type { Metadata } from "next";

import { V3ProductsDiscovery } from "@/components/marketing/v3-landing/v3-products-discovery";

export const metadata: Metadata = {
  title: "APZHUB products — choose what your organisation needs",
  description:
    "Discover the APZHUB suite. Start with APZPRD, APZQEP or APZPEN. One organisation. One identity. Built to grow.",
  metadataBase: new URL("https://apzhub.com"),
  alternates: { canonical: "https://apzhub.com/products" },
  openGraph: {
    url: "https://apzhub.com/products",
    title: "APZHUB products — choose what your organisation needs",
    description:
      "Discover the APZHUB suite. Start with APZPRD, APZQEP or APZPEN. One organisation. One identity. Built to grow.",
    siteName: "APZHUB",
    type: "website",
  },
};

export default function ProductsIndexPage() {
  return <V3ProductsDiscovery />;
}
