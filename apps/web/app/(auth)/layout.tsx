import Link from "next/link";
import type { ReactNode } from "react";

import { CookieNotice } from "@/components/marketing/cookie-notice";
import { V3Mark } from "@/components/marketing/v3-landing/v3-mark";

import "@/components/marketing/v3-landing/v3-landing.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="v3-landing flex min-h-full flex-col bg-[var(--v3-bg-subtle)]">
      <header className="border-b border-[var(--v3-border)] bg-[var(--v3-bg)]">
        <div className="mx-auto flex h-16 w-full max-w-lg items-center justify-between px-4 sm:px-6">
          <a className="v3-skip-link" href="#main-content">
            Skip to content
          </a>
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--v3-navy)]"
            aria-label="APZHUB home"
          >
            <V3Mark className="h-7 w-7" />
            <span className="text-lg font-semibold tracking-tight">APZHUB</span>
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-[var(--v3-slate-dark)] hover:text-[var(--v3-navy)]"
          >
            Sign in
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center sm:px-6 sm:py-16"
      >
        <div className="v3-card w-full max-w-md p-6 sm:p-8">{children}</div>
      </main>
      <footer className="px-4 py-6 text-center text-xs text-[var(--v3-slate)]">
        <Link href="/legal/privacy" className="hover:text-[var(--v3-navy)]">
          Privacy
        </Link>
        <span aria-hidden> · </span>
        <Link href="/legal/terms" className="hover:text-[var(--v3-navy)]">
          Terms
        </Link>
      </footer>
      <CookieNotice />
    </div>
  );
}
