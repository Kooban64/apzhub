import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Building2,
  Clock,
  FolderKanban,
  Headset,
  IdCard,
  Landmark,
  Lock,
  Scale,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";

import { V3WorkspaceGlimpse } from "./v3-workspace-glimpse";

const TRUST = [
  { icon: Users, label: "Built for teams across the organisation" },
  { icon: ShieldCheck, label: "Secure by design and auditable" },
  { icon: Scale, label: "Flexible and scalable as you grow" },
  { icon: Landmark, label: "One connected way of working" },
] as const;

const PILLARS = [
  {
    id: "productivity",
    code: "APZPRD",
    title: "Run the work.",
    body: "Plan, manage and support the work that drives your organisation forward.",
    items: ["Projects", "Time", "Support", "Workflow", "Knowledge", "Analytics"],
    href: "/products/apzprd",
    cta: "Explore APZPRD",
  },
  {
    id: "quality",
    code: "APZQEP",
    title: "Assure the quality.",
    body: "Build confidence with a complete quality engineering capability.",
    items: [
      "Requirements & traceability",
      "Testing & quality",
      "Risk, defects & evidence",
      "Quality gates & certification",
    ],
    href: "/products/apzqep",
    cta: "Explore APZQEP",
  },
  {
    id: "security",
    code: "APZPEN",
    title: "Strengthen the security.",
    body: "Understand and manage security risk across your environment.",
    items: [
      "Security testing",
      "Engagements",
      "Findings & remediation",
      "Evidence & compliance",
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

const ADVANTAGES: readonly {
  title: string;
  body: string;
  icon: LucideIcon;
}[] = [
  {
    title: "One organisation",
    body: "One company record — not a separate account for every capability.",
    icon: Building2,
  },
  {
    title: "One identity",
    body: "People sign in once and keep the same identity across what they use.",
    icon: IdCard,
  },
  {
    title: "Role-based access",
    body: "People see the work they are entitled to do — nothing extra.",
    icon: Lock,
  },
  {
    title: "Connected products",
    body: "Start with what you need. Related work stays in the same organisation.",
    icon: Workflow,
  },
  {
    title: "Central administration",
    body: "Organisation settings, people and access stay coherent.",
    icon: Users,
  },
  {
    title: "Audit and control",
    body: "Activity can be reviewed. Control stays with the organisation.",
    icon: ShieldCheck,
  },
];

function SectionEyebrow({ children }: { readonly children: string }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] text-[var(--v3-primary)] uppercase">
      {children}
    </p>
  );
}

export function V3LandingHome() {
  return (
    <div data-testid="public-home">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="mx-auto grid max-w-[var(--v3-max)] items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
              The APZHUB suite
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
              One workspace. Everything your organisation needs to get work done.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
              APZHUB brings your people, projects, service, time, knowledge, quality and
              specialist operations together in one secure platform.
            </p>
            <p className="mt-3 max-w-xl text-base leading-7 text-[var(--v3-slate)]">
              One organisation. One access model. One connected way of working.
            </p>
            <div className="mt-8">
              <a
                href="/products"
                className="v3-landing-btn-primary"
                data-testid="v3-cta-explore-products"
              >
                Explore products
              </a>
            </div>
          </div>
          <V3WorkspaceGlimpse />
        </div>
      </section>

      <section
        className="border-y border-[var(--v3-border)] bg-[var(--v3-bg)] px-4 py-8 sm:px-6 lg:px-8"
        aria-label="Suite characteristics"
      >
        <ul className="mx-auto grid max-w-[var(--v3-max)] gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((item) => (
            <li key={item.label} className="flex items-start gap-3">
              <item.icon
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-primary)]"
                strokeWidth={2}
                aria-hidden
              />
              <span className="text-sm leading-6 text-[var(--v3-slate-dark)]">
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Three pillars. One platform.</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            Purpose-built pillars. Unified experience.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="v3-card flex flex-col p-6"
                data-testid={`home-pillar-${pillar.id}`}
              >
                <p className="text-xs font-semibold tracking-[0.16em] text-[var(--v3-slate)] uppercase">
                  {pillar.code}
                </p>
                <h3 className="mt-3 text-xl font-semibold leading-7 text-[var(--v3-navy)]">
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
        </div>
      </section>

      <section className="bg-[var(--v3-bg-subtle)] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Inside APZPRD</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            Everything your teams need, connected.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)]">
            Give people a connected way to plan work, track time, support customers, run
            processes, capture knowledge and understand performance.
          </p>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRD_PRODUCTS.map((product) => (
              <li key={product.name} className="flex gap-4">
                <product.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-primary)]"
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
          <p className="mt-10">
            <a href="/products/apzprd" className="v3-landing-btn-secondary">
              Explore APZPRD
            </a>
          </p>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Why one suite?</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
            One suite. Real advantages.
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {ADVANTAGES.map((item) => (
              <li key={item.title} className="flex gap-4">
                <item.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-primary)]"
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
        <div className="v3-card mx-auto grid max-w-[var(--v3-max)] gap-8 bg-[var(--v3-bg-subtle)] p-8 sm:p-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-center lg:p-12">
          <div
            className="hidden justify-center text-[var(--v3-primary)] lg:flex"
            aria-hidden="true"
          >
            <Building2 className="h-24 w-24" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10">
              Start with what you need. Grow when you&apos;re ready.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-[var(--v3-slate-dark)]">
              Choose the APZHUB capabilities your organisation needs today and expand as
              your requirements grow.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/products"
                className="v3-landing-btn-primary"
                data-testid="v3-cta-explore-products-closing"
              >
                Explore products
              </a>
              <a
                href="/contact"
                className="v3-landing-btn-secondary"
                data-testid="v3-cta-talk-to-us"
              >
                Talk to us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
