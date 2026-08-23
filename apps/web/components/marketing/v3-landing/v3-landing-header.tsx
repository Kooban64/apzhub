"use client";

import { usePathname } from "next/navigation";

import { V3Mark } from "./v3-mark";

const NAV = [
  { href: "/products", label: "Products", match: "products" },
  { href: "/solutions", label: "Solutions", match: "exact" },
  { href: "/resources", label: "Resources", match: "exact" },
  { href: "/pricing", label: "Pricing", match: "pricing" },
  { href: "/about", label: "Company", match: "exact" },
] as const;

function isCurrent(pathname: string, item: (typeof NAV)[number]): boolean {
  if (item.match === "products") {
    return pathname === "/products" || pathname.startsWith("/products/");
  }
  if (item.match === "pricing") {
    return (
      pathname === "/pricing" ||
      pathname === "/marketplace" ||
      pathname.startsWith("/marketplace/") ||
      pathname === "/configure" ||
      pathname === "/pricing/configure" ||
      pathname === "/selection" ||
      pathname === "/account" ||
      pathname === "/onboarding/organisation" ||
      pathname === "/onboarding/welcome" ||
      pathname === "/pricing/checkout" ||
      pathname.startsWith("/checkout/")
    );
  }
  return pathname === item.href;
}

export function V3LandingHeader() {
  const pathname = usePathname();
  const frozenExploreCta = pathname === "/" || pathname === "/products";

  return (
    <header
      className="sticky top-0 z-30 border-b border-[var(--v3-border)] bg-[var(--v3-bg)]/95 backdrop-blur-sm"
      data-testid="v3-landing-header"
    >
      <a className="v3-skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-[var(--v3-max)] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="flex items-center gap-2.5 text-[var(--v3-navy)]"
          aria-label="APZHUB home"
        >
          <V3Mark />
          <span className="text-lg font-semibold tracking-tight">APZHUB</span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV.map((item) => {
            const current = isCurrent(pathname, item);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`rounded-[var(--v3-radius-control)] px-3 py-2 text-sm font-medium ${
                  current
                    ? "text-[var(--v3-primary)]"
                    : "text-[var(--v3-slate-dark)] hover:text-[var(--v3-navy)]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/login"
            className="hidden text-sm font-medium text-[var(--v3-slate-dark)] hover:text-[var(--v3-navy)] sm:inline"
          >
            Sign in
          </a>
          {frozenExploreCta ? (
            <a
              href="/products"
              className="v3-landing-btn-primary px-3 py-2 text-sm sm:px-4"
              data-testid="v3-header-explore-products"
            >
              Explore products
            </a>
          ) : (
            <a
              href="/contact"
              className="v3-landing-btn-primary px-3 py-2 text-sm sm:px-4"
              data-testid="v3-header-talk-to-us"
            >
              Talk to us
            </a>
          )}
          <details className="v3-mobile-nav relative lg:hidden">
            <summary
              className="cursor-pointer rounded-[var(--v3-radius-control)] border border-[var(--v3-border)] px-3 py-2 text-sm font-medium"
              aria-label="Open menu"
            >
              Menu
            </summary>
            <div className="absolute right-0 z-40 mt-2 w-56 rounded-[var(--v3-radius-card)] border border-[var(--v3-border)] bg-[var(--v3-bg)] py-2 shadow-[var(--v3-shadow)]">
              <nav className="flex flex-col" aria-label="Mobile">
                {NAV.map((item) => {
                  const current = isCurrent(pathname, item);
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      className={`px-4 py-2.5 text-sm hover:bg-[var(--v3-bg-subtle)] ${
                        current ? "text-[var(--v3-primary)]" : "text-[var(--v3-navy)]"
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
                <a
                  href="/login"
                  className="px-4 py-2.5 text-sm text-[var(--v3-navy)] hover:bg-[var(--v3-bg-subtle)] sm:hidden"
                >
                  Sign in
                </a>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
