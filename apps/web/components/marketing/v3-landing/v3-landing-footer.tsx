import { V3Mark } from "./v3-mark";

const COLUMNS = [
  {
    title: "Products",
    links: [
      { href: "/products", label: "All products" },
      { href: "/products/apzprd", label: "APZPRD" },
      { href: "/products/apzqep", label: "APZQEP" },
      { href: "/products/apzpen", label: "APZPEN" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { href: "/solutions", label: "Solutions" },
      { href: "/solutions/productivity", label: "Run the work" },
      { href: "/solutions/quality", label: "Assure quality" },
      { href: "/solutions/security", label: "Strengthen security" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/resources", label: "Resources" },
      { href: "/pricing", label: "Pricing" },
      { href: "/marketplace", label: "Marketplace" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/cookies", label: "Cookies" },
      { href: "/legal/disclaimer", label: "Disclaimer" },
    ],
  },
] as const;

export function V3LandingFooter() {
  return (
    <footer
      className="bg-[var(--v3-footer)] text-white"
      data-testid="v3-landing-footer"
    >
      <div className="mx-auto max-w-[var(--v3-max)] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_repeat(5,minmax(0,1fr))]">
          <div>
            <a href="/" className="inline-flex items-center gap-2.5 text-white">
              <V3Mark className="h-7 w-7" />
              <span className="text-lg font-semibold tracking-tight">APZHUB</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--v3-footer-muted)]">
              One workspace for the work your organisation needs to get done.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold">{column.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--v3-footer-muted)]">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <a href={link.href} className="hover:text-white">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-xs text-[var(--v3-footer-muted)]">
          © {new Date().getFullYear()} APZHUB. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
