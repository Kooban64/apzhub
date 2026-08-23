import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Clock,
  FolderKanban,
  Headset,
  Workflow,
} from "lucide-react";

import { PillarMark, SectionEyebrow } from "./v3-primitives";
import { V3PillarClose, V3SuiteConnect } from "./v3-suite-connect";

const PRODUCTS: readonly {
  name: string;
  summary: string;
  icon: LucideIcon;
}[] = [
  {
    name: "Projects",
    summary: "Plan, track and finish the work the organisation has committed to.",
    icon: FolderKanban,
  },
  {
    name: "Time",
    summary: "Record effort so delivery and capacity stay visible.",
    icon: Clock,
  },
  {
    name: "Support",
    summary: "Resolve requests with the same organisational context as the work.",
    icon: Headset,
  },
  {
    name: "Workflow",
    summary: "Coordinate repeatable processes without switching systems.",
    icon: Workflow,
  },
  {
    name: "Knowledge",
    summary: "Capture what the organisation knows, next to the work it supports.",
    icon: BookOpen,
  },
  {
    name: "Analytics",
    summary: "See performance clearly across the work you already run.",
    icon: BarChart3,
  },
];

export function V3ApzprdPillar() {
  return (
    <div data-testid="product-detail-apzprd">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <PillarMark letter="P" />
          <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            APZPRD
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Run the work.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Projects, time, support, workflow, knowledge and analytics in one connected
            Pillar. Work moves between them without your organisation thinking about
            separate systems.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="/marketplace?pillar=productivity"
              className="v3-landing-btn-primary"
            >
              Choose APZPRD
            </a>
            <a href="/contact" className="v3-landing-btn-secondary">
              Talk to us
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8" aria-labelledby="apzprd-products">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Inside APZPRD</SectionEyebrow>
          <h2
            id="apzprd-products"
            className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
          >
            Six products. One connected way of working.
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((product) => (
              <li key={product.name} className="flex gap-4">
                <product.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-navy)]"
                  strokeWidth={2}
                  aria-hidden
                />
                <div>
                  <h3 className="text-base font-semibold text-[var(--v3-navy)]">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--v3-slate)]">
                    {product.summary}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <V3SuiteConnect current="P" />
      <V3PillarClose
        heading="Start with the work your organisation already runs."
        body="Choose APZPRD, or talk to us if you want help deciding what to start with."
        chooseHref="/marketplace?pillar=productivity"
        chooseLabel="Choose for your organisation"
      />
    </div>
  );
}
