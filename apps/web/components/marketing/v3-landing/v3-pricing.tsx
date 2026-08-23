import { PillarMark, SectionEyebrow } from "./v3-primitives";

const PILLARS = [
  {
    mark: "P",
    code: "APZPRD",
    title: "Run the work.",
    href: "/marketplace?pillar=productivity",
  },
  {
    mark: "Q",
    code: "APZQEP",
    title: "Assure the quality.",
    href: "/marketplace?pillar=quality",
  },
  {
    mark: "S",
    code: "APZPEN",
    title: "Strengthen the security.",
    href: "/marketplace?pillar=security",
  },
] as const;

export function V3Pricing() {
  return (
    <div data-testid="pricing-page">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            Pricing
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Start with what you need. Add more when you&apos;re ready.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Choose the APZHUB suite or begin with APZPRD, APZQEP or APZPEN. Published
            package amounts are not set yet, so we confirm pricing with you rather than
            inventing a table.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="pricing-pillars">
        <div className="mx-auto grid max-w-[var(--v3-max)] gap-6 lg:grid-cols-3">
          <h2 id="pricing-pillars" className="sr-only">
            Start with a Pillar
          </h2>
          {PILLARS.map((pillar) => (
            <article key={pillar.code} className="v3-card flex flex-col p-6">
              <PillarMark letter={pillar.mark} />
              <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-[var(--v3-slate)] uppercase">
                {pillar.code}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-[var(--v3-navy)]">
                {pillar.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-[var(--v3-slate-dark)]">
                Talk to us to confirm the right starting point for your organisation.
              </p>
              <a
                href={pillar.href}
                className="mt-6 text-sm font-semibold text-[var(--v3-primary)]"
              >
                Review {pillar.code} →
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto flex max-w-[var(--v3-max)] flex-col gap-6 bg-[var(--v3-bg-subtle)] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="max-w-xl">
            <SectionEyebrow>Commercial confirmation</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--v3-navy)]">
              No invented prices. No invented trials.
            </h2>
            <p className="mt-4 text-base leading-7 text-[var(--v3-slate-dark)]">
              When catalogue amounts are published, they will appear here. Until then,
              we will confirm what you need.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/marketplace" className="v3-landing-btn-secondary">
              View marketplace
            </a>
            <a
              href="/contact"
              className="v3-landing-btn-primary"
              data-testid="v3-pricing-talk-to-us"
            >
              Talk to us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
