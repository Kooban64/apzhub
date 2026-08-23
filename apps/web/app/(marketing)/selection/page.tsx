import type { Metadata } from "next";

import { V3Configure } from "@/components/marketing/v3-landing/v3-configure";

export const metadata: Metadata = {
  title: "Confirm your APZHUB selection",
  description:
    "Review the Pillar or products you selected before we confirm pricing with you.",
  metadataBase: new URL("https://apzhub.com"),
  alternates: { canonical: "https://apzhub.com/selection" },
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function SelectionPage({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <V3Configure
      packageQuery={first(params["package"])}
      packagesQuery={first(params["packages"])}
    />
  );
}
