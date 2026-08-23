import type { LucideIcon } from "lucide-react";
import {
  ClipboardCheck,
  FileSearch,
  Flag,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  TestTube2,
  UserCheck,
} from "lucide-react";

import { PillarMark, SectionEyebrow } from "./v3-primitives";
import { V3PillarClose, V3SuiteConnect } from "./v3-suite-connect";

const STORY = [
  "Plan quality",
  "Test",
  "Understand risk",
  "Assess readiness",
  "Certify",
] as const;

const CAPABILITIES: readonly {
  name: string;
  summary: string;
  icon: LucideIcon;
}[] = [
  {
    name: "Requirements & traceability",
    summary: "Keep what must be true connected to how it is verified.",
    icon: ClipboardCheck,
  },
  {
    name: "Test management",
    summary: "Plan, organise and run the tests that protect the release.",
    icon: TestTube2,
  },
  {
    name: "Execution & evidence",
    summary: "Every result leaves evidence the organisation can stand behind.",
    icon: FileSearch,
  },
  {
    name: "Defects & risk",
    summary: "See what is broken, what is at risk, and what still needs attention.",
    icon: Flag,
  },
  {
    name: "Exploratory and experience verification",
    summary: "Go beyond scripted checks when the experience itself must be proven.",
    icon: ScanSearch,
  },
  {
    name: "Quality gates & readiness",
    summary: "Know whether the work is actually ready to move forward.",
    icon: ShieldCheck,
  },
  {
    name: "Human certification",
    summary: "People remain accountable for the release decision.",
    icon: UserCheck,
  },
  {
    name: "AI-assisted quality intelligence",
    summary: "Assistance that highlights patterns. It does not certify on your behalf.",
    icon: Sparkles,
  },
];

export function V3ApzqepPillar() {
  return (
    <div data-testid="product-detail-apzqep">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <PillarMark letter="Q" />
          <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            APZQEP
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Assure the quality.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Build confidence in the software you release — without turning quality into
            a maze of tools and process.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/marketplace?pillar=quality" className="v3-landing-btn-primary">
              Choose APZQEP
            </a>
            <a href="/contact" className="v3-landing-btn-secondary">
              Talk to us
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="apzqep-story">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>How quality moves</SectionEyebrow>
          <h2
            id="apzqep-story"
            className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
          >
            Plan quality. Test. Understand risk. Assess readiness. Certify.
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-5">
            {STORY.map((step, index) => (
              <li key={step} className="v3-card p-4">
                <p className="text-xs font-semibold tracking-[0.16em] text-[var(--v3-slate)] uppercase">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 text-sm font-semibold text-[var(--v3-navy)]">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="bg-[var(--v3-bg-subtle)] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
        aria-labelledby="apzqep-capabilities"
      >
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Capabilities</SectionEyebrow>
          <h2
            id="apzqep-capabilities"
            className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
          >
            Connected quality, explained simply.
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((item) => (
              <li key={item.name} className="flex gap-4">
                <item.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--v3-navy)]"
                  strokeWidth={2}
                  aria-hidden
                />
                <div>
                  <h3 className="text-base font-semibold text-[var(--v3-navy)]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--v3-slate)]">
                    {item.summary}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <V3SuiteConnect current="Q" />
      <V3PillarClose
        heading="Start with confidence in the next release."
        body="Choose APZQEP, or talk to us if you want help placing quality next to the work."
        chooseHref="/marketplace?pillar=quality"
        chooseLabel="Choose for your organisation"
      />
    </div>
  );
}
