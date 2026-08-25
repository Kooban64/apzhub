"use client";

import type { CSSProperties, ReactNode } from "react";
import { usePathname } from "next/navigation";

import { CookieNotice } from "@/components/marketing/cookie-notice";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import type { MarketingSiteConfig } from "@/lib/marketing/sites";

import { isV3CommercialPath } from "./v3-chrome-paths";
import { V3LandingFooter } from "./v3-landing-footer";
import { V3LandingHeader } from "./v3-landing-header";

import "./v3-landing.css";

export function MarketingRouteShell({
  site,
  children,
}: {
  readonly site: MarketingSiteConfig;
  readonly children: ReactNode;
}) {
  const pathname = usePathname();
  const isV3PublicChrome = site.id === "hub" && isV3CommercialPath(pathname);

  if (isV3PublicChrome) {
    return (
      <div className="v3-landing flex min-h-full flex-col">
        <V3LandingHeader />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <V3LandingFooter />
        <CookieNotice />
      </div>
    );
  }

  return (
    <div
      className="marketing-surface flex min-h-full flex-col"
      style={
        {
          "--font-display":
            '"IBM Plex Sans Condensed", "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
        } as CSSProperties
      }
    >
      <MarketingHeader site={site} />
      <main className="flex-1">{children}</main>
      <MarketingFooter site={site} />
      <CookieNotice />
    </div>
  );
}
