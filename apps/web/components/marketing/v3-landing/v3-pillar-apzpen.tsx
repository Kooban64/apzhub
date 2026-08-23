import type { LucideIcon } from "lucide-react";
import {
  FileCheck,
  FileWarning,
  Flag,
  RefreshCw,
  ScanSearch,
  Shield,
  ShieldCheck,
  Target,
} from "lucide-react";

import { PillarMark, SectionEyebrow } from "./v3-primitives";
import { V3PillarClose, V3SuiteConnect } from "./v3-suite-connect";

const STORY = [
  "Define scope",
  "Authorise testing",
  "Assess",
  "Understand findings",
  "Remediate",
  "Retest",
  "Report",
] as const;

const CAPABILITIES: readonly {
  name: string;
  summary: string;
  icon: LucideIcon;
}[] = [
  {
    name: "Security testing",
    summary: "Professional testing against what the organisation has authorised.",
    icon: ScanSearch,
  },
  {
    name: "Engagement management",
    summary: "Keep each engagement visible from start to close.",
    icon: Shield,
  },
  {
    name: "Authorised scope",
    summary:
      "Testing stays inside the agreed boundary. Nothing implied, nothing extra.",
    icon: Target,
  },
  {
    name: "Findings & remediation",
    summary: "Understand what was found and track what must be fixed.",
    icon: FileWarning,
  },
  {
    name: "Evidence",
    summary: "Keep the proof that supports every finding and every close.",
    icon: FileCheck,
  },
  {
    name: "Retesting",
    summary: "Confirm the fix, not only the original finding.",
    icon: RefreshCw,
  },
  {
    name: "Risk visibility",
    summary: "See residual risk clearly enough to decide what happens next.",
    icon: Flag,
  },
  {
    name: "Reporting & assurance",
    summary: "Close with a report the organisation can stand behind.",
    icon: ShieldCheck,
  },
];

export function V3ApzpenPillar() {
  return (
    <div data-testid="product-detail-apzpen">
      <section className="px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <PillarMark letter="S" />
          <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[var(--v3-primary)] uppercase">
            APZPEN
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[var(--v3-navy)] sm:text-5xl lg:text-[56px] lg:leading-[64px]">
            Strengthen the security.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--v3-slate-dark)] sm:text-lg sm:leading-8">
            Security assurance as a controlled, evidence-backed journey — from
            authorised scope to a report you can stand behind.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/marketplace?pillar=security" className="v3-landing-btn-primary">
              Choose APZPEN
            </a>
            <a href="/contact" className="v3-landing-btn-secondary">
              Talk to us
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="apzpen-story">
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>How assurance moves</SectionEyebrow>
          <h2
            id="apzpen-story"
            className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
          >
            Define scope. Authorise testing. Assess. Understand findings. Remediate.
            Retest. Report.
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        aria-labelledby="apzpen-capabilities"
      >
        <div className="mx-auto max-w-[var(--v3-max)]">
          <SectionEyebrow>Capabilities</SectionEyebrow>
          <h2
            id="apzpen-capabilities"
            className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--v3-navy)] lg:text-[32px] lg:leading-10"
          >
            Controlled testing. Clear evidence.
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

      <V3SuiteConnect current="S" />
      <V3PillarClose
        heading="Start with authorised, evidence-backed testing."
        body="Choose APZPEN, or talk to us if you want help placing security next to the work."
        chooseHref="/marketplace?pillar=security"
        chooseLabel="Choose for your organisation"
      />
    </div>
  );
}
