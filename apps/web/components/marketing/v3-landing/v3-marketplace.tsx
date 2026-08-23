import {
  PACKAGE_CATALOGUE,
  type PackageCatalogueEntry,
} from "@/lib/commercial/catalogue";
import { buildPathWithCart } from "@/lib/commercial/commerce-cart";

import { PillarMark, SectionEyebrow } from "./v3-primitives";

const PACKAGE_TITLE: Record<string, string> = {
  "pkg.apzprd.projects": "Projects",
  "pkg.apzprd.time": "Time",
  "pkg.apzprd.service": "Support",
  "pkg.apzprd.workflow": "Workflow",
  "pkg.apzprd.knowledge": "Knowledge",
  "pkg.apzprd.analytics": "Analytics",
  "pkg.apzqep.starter": "APZQEP",
  "pkg.apzqep.collaborator": "APZQEP Collaborator",
  "pkg.apzpen.starter": "APZPEN",
  "pkg.apzpen.collaborator": "APZPEN Collaborator",
};

const PILLAR_PACKAGES = [
  {
    id: "apzprd",
    mark: "P",
    code: "APZPRD",
    title: "Run the work.",
    body: "Start with Projects today. Add Time, Support, Workflow, Knowledge and Analytics when they are commercially available.",
    packageId: "pkg.apzprd.projects",
  },
  {
    id: "apzqep",
    mark: "Q",
    code: "APZQEP",
    title: "Assure the quality.",
    body: "A complete quality engineering Pillar — requirements, testing, evidence and readiness together.",
    packageId: "pkg.apzqep.starter",
  },
  {
    id: "apzpen",
    mark: "S",
    code: "APZPEN",
    title: "Strengthen the security.",
    body: "Authorised testing, findings, evidence and reporting in one security assurance Pillar.",
    packageId: "pkg.apzpen.starter",
  },
] as const;

const APZPRD_PRODUCT_PACKAGE_IDS = [
  "pkg.apzprd.projects",
  "pkg.apzprd.time",
  "pkg.apzprd.service",
  "pkg.apzprd.workflow",
  "pkg.apzprd.knowledge",
  "pkg.apzprd.analytics",
] as const;

function packageTitle(pkg: PackageCatalogueEntry): string {
  return PACKAGE_TITLE[pkg.packageId] ?? pkg.name;
}

function configureHref(packageId: string): string {
  return buildPathWithCart("/selection", {
    packageIds: [packageId],
    planId: "plan.business",
    seats: 1,
  });
}

export function V3Marketplace({ pillar = "all" }: { readonly pillar?: string }) {
  const prdPackages = APZPRD_PRODUCT_PACKAGE_IDS.map((id) =>
    PACKAGE_CATALOGUE.find((pkg) => pkg.packageId === id),
  ).filter((pkg): pkg is PackageCatalogueEntry => Boolean(pkg));

  const showPillars = pillar === "all";
  const showPrd = pillar === "all" || pillar === "productivity";

  return (
    <div data-testid="marketplace-page">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Marketplace
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Choose the right starting point.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Start with what you need. Add more when you&apos;re ready. Pricing is
            confirmed with you — we do not publish invented amounts.
          </p>
          <nav
            className="mt-8 flex flex-wrap gap-2"
            aria-label="Choose a starting point"
          >
            {[
              { id: "all", href: "/marketplace", label: "All" },
              {
                id: "productivity",
                href: "/marketplace?pillar=productivity",
                label: "APZPRD",
              },
              { id: "quality", href: "/marketplace?pillar=quality", label: "APZQEP" },
              { id: "security", href: "/marketplace?pillar=security", label: "APZPEN" },
            ].map((item) => (
              <a
                key={item.id}
                href={item.href}
                aria-current={pillar === item.id ? "page" : undefined}
                className={`rounded-[var(--v3-radius-control)] border px-3 py-1.5 text-sm font-medium ${
                  pillar === item.id
                    ? "border-[var(--v3-navy)] bg-[var(--v3-navy)] text-white"
                    : "border-[var(--v3-border)] text-[var(--v3-slate-dark)] hover:bg-[var(--v3-bg-subtle)]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {showPillars ? (
        <section
          className="px-4 pb-16 sm:px-6 lg:px-8"
          aria-labelledby="marketplace-pillars"
        >
          <div className="mx-auto max-w-[var(--v3-max)]">
            <SectionEyebrow>Start with a Pillar</SectionEyebrow>
            <h2
              id="marketplace-pillars"
              className="mt-3 text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
            >
              APZHUB, or one Pillar at a time.
            </h2>
            <ul className="mt-10 grid gap-6 lg:grid-cols-3">
              {PILLAR_PACKAGES.map((pillarCard) => (
                <li key={pillarCard.id} className="v3-card flex flex-col p-6">
                  <PillarMark letter={pillarCard.mark} />
                  <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-[var(--v3-slate)] uppercase">
                    {pillarCard.code}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--v3-navy)]">
                    {pillarCard.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-[var(--v3-slate-dark)]">
                    {pillarCard.body}
                  </p>
                  <p className="mt-4 text-sm font-medium text-[var(--v3-navy)]">
                    Talk to us
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href="/contact" className="v3-landing-btn-primary text-sm">
                      Talk to us
                    </a>
                    <a
                      href={configureHref(pillarCard.packageId)}
                      className="v3-landing-btn-secondary text-sm"
                      data-testid={`marketplace-configure-${pillarCard.packageId}`}
                    >
                      Review selection
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {showPrd ? (
        <section
          className="bg-[var(--v3-bg-subtle)] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
          aria-labelledby="marketplace-prd-products"
        >
          <div className="mx-auto max-w-[var(--v3-max)]">
            <SectionEyebrow>Inside APZPRD</SectionEyebrow>
            <h2
              id="marketplace-prd-products"
              className="mt-3 text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
            >
              Add APZPRD products as they are available.
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {prdPackages.map((pkg) => {
                const available = pkg.status === "available";
                return (
                  <li key={pkg.packageId} className="v3-card bg-[var(--v3-bg)] p-5">
                    <h3 className="text-base font-semibold text-[var(--v3-navy)]">
                      {packageTitle(pkg)}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--v3-slate)]">
                      {available
                        ? "Available to start with. Pricing is confirmed with you."
                        : "Coming soon. Talk to us if this is the product you need first."}
                    </p>
                    {available ? (
                      <a
                        href={configureHref(pkg.packageId)}
                        className="mt-4 inline-block text-sm font-semibold text-[var(--v3-primary)]"
                      >
                        Review selection →
                      </a>
                    ) : (
                      <a
                        href="/contact"
                        className="mt-4 inline-block text-sm font-semibold text-[var(--v3-primary)]"
                      >
                        Talk to us →
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {pillar === "quality" || pillar === "security" ? (
        <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
          <div className="mx-auto max-w-[var(--v3-max)]">
            <SectionEyebrow>
              {pillar === "quality" ? "APZQEP" : "APZPEN"}
            </SectionEyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--v3-navy)]">
              {pillar === "quality"
                ? "Assure the quality."
                : "Strengthen the security."}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)]">
              This is an integrated Pillar. Collaborator access exists as a real
              commercial option when an organisation already has a primary seat.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/contact" className="v3-landing-btn-primary">
                Talk to us
              </a>
              <a
                href={configureHref(
                  pillar === "quality" ? "pkg.apzqep.starter" : "pkg.apzpen.starter",
                )}
                className="v3-landing-btn-secondary"
              >
                Review selection
              </a>
            </div>
          </div>
        </section>
      ) : (
        <section className="px-4 py-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="v3-card mx-auto flex max-w-[var(--v3-max)] flex-col gap-6 bg-[var(--v3-bg-subtle)] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight text-[var(--v3-navy)]">
                Need help choosing?
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--v3-slate-dark)]">
                Catalogue amounts are not published yet. We will confirm what your
                organisation needs.
              </p>
            </div>
            <a
              href="/contact"
              className="v3-landing-btn-primary"
              data-testid="v3-marketplace-talk-to-us"
            >
              Talk to us
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
