import { PillarMark } from "./v3-primitives";

const NODES = [
  { letter: "P", label: "APZPRD", href: "/products/apzprd" },
  { letter: "Q", label: "APZQEP", href: "/products/apzqep" },
  { letter: "S", label: "APZPEN", href: "/products/apzpen" },
] as const;

export function V3SuiteConnect({ current }: { readonly current: "P" | "Q" | "S" }) {
  return (
    <section className="bg-[var(--v3-bg-subtle)] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[var(--v3-max)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--v3-primary)] uppercase">
          One suite
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
          Start with one. Add more when you need them.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)]">
          APZHUB keeps everyday work, quality and security in one organisation and one
          identity.
        </p>
        <ul className="mt-10 flex flex-wrap gap-4">
          {NODES.map((node) => (
            <li key={node.letter}>
              <a
                href={node.href}
                className={`v3-card flex items-center gap-3 px-4 py-3 ${
                  node.letter === current ? "ring-1 ring-[var(--v3-navy)]" : ""
                }`}
                aria-current={node.letter === current ? "page" : undefined}
              >
                <PillarMark letter={node.letter} />
                <span className="text-sm font-semibold text-[var(--v3-navy)]">
                  {node.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function V3PillarClose({
  heading,
  body,
  chooseHref,
  chooseLabel,
}: {
  readonly heading: string;
  readonly body: string;
  readonly chooseHref: string;
  readonly chooseLabel: string;
}) {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div className="v3-card mx-auto flex max-w-[var(--v3-max)] flex-col gap-6 bg-[var(--v3-bg-subtle)] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            {heading}
          </h2>
          <p className="mt-4 text-base leading-7 text-[var(--v3-slate-dark)]">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={chooseHref} className="v3-landing-btn-secondary">
            {chooseLabel}
          </a>
          <a
            href="/contact"
            className="v3-landing-btn-primary"
            data-testid="v3-pillar-talk-to-us"
          >
            Talk to us
          </a>
        </div>
      </div>
    </section>
  );
}
