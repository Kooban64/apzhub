const PACKAGE_TITLE: Record<string, { title: string; products: string }> = {
  "pkg.apzprd.projects": { title: "Projects", products: "Projects" },
  "pkg.apzprd.time": { title: "Time", products: "Time" },
  "pkg.apzprd.service": { title: "Support", products: "Support" },
  "pkg.apzprd.workflow": { title: "Workflow", products: "Workflow" },
  "pkg.apzprd.knowledge": { title: "Knowledge", products: "Knowledge" },
  "pkg.apzprd.analytics": { title: "Analytics", products: "Analytics" },
  "pkg.apzqep.starter": { title: "APZQEP", products: "APZQEP" },
  "pkg.apzqep.collaborator": { title: "APZQEP Collaborator", products: "APZQEP" },
  "pkg.apzpen.starter": { title: "APZPEN", products: "APZPEN" },
  "pkg.apzpen.collaborator": { title: "APZPEN Collaborator", products: "APZPEN" },
};

export function V3Configure({
  packageQuery,
  packagesQuery,
}: {
  readonly packageQuery?: string;
  readonly packagesQuery?: string;
}) {
  const packageIds = packagesQuery
    ? packagesQuery
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
    : packageQuery
      ? [packageQuery]
      : [];
  const packages = packageIds.map((id) => ({
    id,
    ...(PACKAGE_TITLE[id] ?? {
      title: "Selection",
      products: "To be confirmed with you",
    }),
  }));

  return (
    <div data-testid="configure-page">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Configuration
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl">
            Confirm what you are starting with.
          </h1>
          <p className="mt-6 text-base leading-7 text-[var(--v3-slate-dark)]">
            Confirm the selection, then create your account and organisation. Payment
            starts only if an authoritative amount exists.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto max-w-3xl p-8 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-slate)] uppercase">
            Your selection
          </p>
          {packages.length === 0 ? (
            <div className="mt-6">
              <p className="text-base text-[var(--v3-slate-dark)]">
                Nothing is selected yet. Choose a Pillar or talk to us.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/marketplace" className="v3-landing-btn-secondary">
                  View marketplace
                </a>
                <a href="/contact" className="v3-landing-btn-primary">
                  Talk to us
                </a>
              </div>
            </div>
          ) : (
            <>
              <ul className="mt-6 space-y-6">
                {packages.map((pkg) => (
                  <li key={pkg.id}>
                    <h2 className="text-xl font-semibold text-[var(--v3-navy)]">
                      {pkg.title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--v3-slate)]">
                      {pkg.products}
                    </p>
                    <p className="mt-3 text-sm font-medium text-[var(--v3-navy)]">
                      Amount confirmed at checkout
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-10 border-t border-[var(--v3-border)] pt-8">
                <p className="text-sm leading-6 text-[var(--v3-slate-dark)]">
                  If published pricing is not available, checkout will stop honestly and
                  will not invent a payable amount.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={
                      packagesQuery
                        ? `/account?packages=${encodeURIComponent(packagesQuery)}&plan=plan.business&seats=1`
                        : `/account?package=${encodeURIComponent(packageQuery ?? "")}&plan=plan.business&seats=1`
                    }
                    className="v3-landing-btn-primary"
                    data-testid="v3-configure-continue"
                  >
                    Continue
                  </a>
                  <a
                    href="/contact"
                    className="v3-landing-btn-secondary"
                    data-testid="v3-configure-talk-to-us"
                  >
                    Talk to us
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
