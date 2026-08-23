import type { Metadata } from "next";

import { V3LandingHome } from "@/components/marketing/v3-landing/v3-landing-home";

export const metadata: Metadata = {
  title: "APZHUB — One workspace for your organisation",
  description:
    "APZHUB is the commercial SaaS suite for organisations: one workspace for people, projects, service, time, knowledge, quality and specialist operations.",
  metadataBase: new URL("https://apzhub.com"),
  alternates: { canonical: "https://apzhub.com" },
  openGraph: {
    url: "https://apzhub.com",
    title: "APZHUB — One workspace for your organisation",
    description:
      "APZHUB is the commercial SaaS suite for organisations: one workspace for people, projects, service, time, knowledge, quality and specialist operations.",
    siteName: "APZHUB",
    type: "website",
  },
};

export default function HubLandingPage() {
  return <V3LandingHome />;
}
