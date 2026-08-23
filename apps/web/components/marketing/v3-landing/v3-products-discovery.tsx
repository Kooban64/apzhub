import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Building2,
  Clock,
  FolderKanban,
  Headset,
  IdCard,
  Lock,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";

import { PillarMark, SectionEyebrow } from "./v3-primitives";

const PILLARS = [
  {
    id: "apzprd",
    mark: "P",
    code: "APZPRD",
    title: "Run the work.",
    body: "Plan, manage and support the work that drives your organisation forward.",
    items: ["Projects", "Time", "Support", "Workflow", "Knowledge", "Analytics"],
    href: "/products/apzprd",
    cta: "Explore APZPRD",
  },
  {
    id: "apzqep",
    mark: "Q",
    code: "APZQEP",
    title: "Assure the quality.",
    body: "Build confidence with a complete quality engineering capability. Requirements, testing, risk, evidence and quality gates stay connected to the work.",
    items: [
      "Requirements",
      "Test management",
      "Risk & defects",
      "Evidence",
      "Gates",
      "AI quality",
    ],
    href: "/products/apzqep",
    cta: "Explore APZQEP",
  },
  {
    id: "apzpen",
    mark: "S",
    code: "APZPEN",
    title: "Strengthen the security.",
    body: "Understand and manage security risk across your environment. Testing, engagements, findings and evidence in one place.",
    items: [
      "Security testing",
      "Engagements",
      "Findings",
      "Evidence",
      "Risk & compliance",
      "Assurance",
    ],
    href: "/products/apzpen",
    cta: "Explore APZPEN",
  },
] as const;

const PRD_PRODUCTS: readonly {
  name: string;
  summary: string;
  icon: LucideIcon;
}[] = [
  { name: "Projects", summary: "Plan and track the work.", icon: FolderKanban },
  { name: "Time", summary: "Record and understand effort.", icon: Clock },
  { name: "Support", summary: "Resolve requests with context.", icon: Headset },
  { name: "Workflow", summary: "Coordinate repeatable processes.", icon: Workflow },
  {
    name: "Knowledge",
    summary: "Capture what the organisation knows.",
    icon: BookOpen,
  },
  { name: "Analytics", summary: "See performance clearly.", icon: BarChart3 },
];

const SUITE_POINTS: readonly {
  title: string;
  body: string;
  icon: LucideIcon;
}[] = [
  {
    title: "One organisation",
    body: "Everything connected under one organisation record.",
    icon: Building2,
  },
  {
    title: "One identity",
    body: "Secure access across all pillars and products.",
    icon: IdCard,
  },
  {
    title: "Role-based access",
    body: "The right access for the right people.",
    icon: Lock,
  },
  {
    title: "Connected products",
    body: "Share context and eliminate silos.",
    icon: Workflow,
  },
  {
    title: "Central administration",
    body: "Manage people, roles and entitlements in one place.",
    icon: Users,
  },
  {
    title: "Audit & control",
    body: "Built-in audit trails and organisational control.",
    icon: ShieldCheck,
  },
];

export function V3ProductsDiscovery() {
  return (
    <div data-testid="products-index">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-[var(--v3-max)] text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            The APZHUB suite
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Choose what your organisation needs.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Start with one pillar or bring everything together. One organisation. One
            identity. Built to grow.
          </p>
        </div>
      </section>

      <section
        className="px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20"
        aria-labelledby="pillars-heading"
      >
        <h2 id="pillars-heading" className="sr-only">
          Three pillars
        </h2>
        <div className="mx-auto grid max-w-[var(--v3-max)] gap-6 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="v3-card flex flex-col p-6"
              data-testid={`products-pillar-${pillar.id}`}
            >
              <PillarMark letter={pillar.mark} />
              <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-[var(--v3-slate)] uppercase">
                {pillar.code}
              </p>
              <h3 className="mt-2 text-xl font-semibold leading-7 text-[var(--v3-navy)]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[var(--v3-slate-dark)]">
                {pillar.body}
              </p>
              <ul className="mt-6 flex-1 space-y-2 text-sm text-[var(--v3-slate)]">
                {pillar.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a
                href={pillar.href}
                className="mt-6 text-sm font-semibold text-[var(--v3-primary)] hover:text-[var(--v3-primary-hover)]"
              >
                {pillar.cta} →
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[var(--v3-bg-subtle)] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Inside APZPRD</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            Everything you need to run the work.
          </h2>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRD_PRODUCTS.map((product) => (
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

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>One suite. One organisation.</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            Start with one. Add more when you need them.
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {SUITE_POINTS.map((item) => (
              <li key={item.title} className="flex gap-4">
                <item.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-navy)]"
                  strokeWidth={2}
                  aria-hidden
                />
                <div>
                  <h3 className="text-base font-semibold text-[var(--v3-navy)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--v3-slate)]">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="v3-card mx-auto flex max-w-[var(--v3-max)] flex-col gap-6 bg-[var(--v3-bg-subtle)] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
              Explore the right fit for your organisation.
            </h2>
            <p className="mt-4 text-base leading-7 text-[var(--v3-slate-dark)]">
              Start with one Pillar today. Talk to us if you want help choosing.
            </p>
          </div>
          <a
            href="/contact"
            className="v3-landing-btn-primary shrink-0"
            data-testid="v3-products-talk-to-us"
          >
            Talk to us
          </a>
        </div>
      </section>
    </div>
  );
}
