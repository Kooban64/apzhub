/**
 * QEP-UX-02 presentation helpers.
 * Honest Baseline composition only. No scores, completeness, or invented workflow.
 */

import type {
  ApplicationBaselineVersion,
  AuthorityState,
  ConditionState,
  DocumentationAssessmentResult,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  IntentFacet,
} from "@apzhub/qep-application-baseline";
import { environmentOptionLabel } from "./qep-environment-chrome";

export const OVERVIEW_FACET_ORDER = [
  "intent",
  "documentation",
  "source_context",
  "environments",
  "quality_context",
] as const;

export type OverviewFacetId = (typeof OVERVIEW_FACET_ORDER)[number];

export const FACET_LABELS: Record<OverviewFacetId, string> = {
  intent: "Intent",
  documentation: "Documentation",
  source_context: "Source Context",
  environments: "Environments",
  quality_context: "Quality Context",
};

export const AUTHORITY_CUSTOMER_SENSE: Record<AuthorityState, string> = {
  missing: "This remains unknown.",
  known: "I know this.",
  provisional: "I only know part of this.",
  accepted: "This has been human accepted.",
};

const INTENT_PREVIEW_CHARS = 280;

export function greetingFor(now: Date, displayName?: string | null): string {
  const hour = now.getHours();
  const part =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = displayName?.trim().split(/\s+/)[0];
  return first ? `${part}, ${first}` : part;
}

export function mayRepresentOverallQualityPosition(
  version: Pick<ApplicationBaselineVersion, "status" | "current" | "facets">,
): boolean {
  return (
    version.status === "accepted" &&
    version.current &&
    version.facets.intent.authority === "accepted"
  );
}

export function overallQualityPositionCue(
  version: ApplicationBaselineVersion | null,
): string {
  if (version && mayRepresentOverallQualityPosition(version)) {
    return "Work is allowed · overall quality position may be represented, scoped to accepted Intent. Other facets remain as shown.";
  }
  return "Work is allowed · overall quality position is not yet authoritative.";
}

export function baselineVersionCaption(
  version: ApplicationBaselineVersion | null,
): string | null {
  if (!version) {
    return "No Application Baseline version exists yet.";
  }
  if (version.status === "draft") {
    return "Draft baseline · not accepted. Accepted is not complete.";
  }
  if (version.status === "superseded") {
    return "Superseded baseline · historical only. Accepted is not complete.";
  }
  if (version.status === "accepted" && version.current) {
    return "Accepted current baseline · accepted is not complete.";
  }
  if (version.status === "accepted") {
    return "Accepted baseline · not current. Accepted is not complete.";
  }
  return "Baseline version recorded. Accepted is not complete.";
}

export function conciseIntentText(
  intent: IntentFacet | null | undefined,
): string | null {
  const text = intent?.statement?.text?.trim();
  if (!text) return null;
  if (text.length <= INTENT_PREVIEW_CHARS) return text;
  return `${text.slice(0, INTENT_PREVIEW_CHARS).trimEnd()}…`;
}

export function latestIntentProvenance(
  intent: IntentFacet | null | undefined,
): string | null {
  const records = intent?.statement?.provenance ?? intent?.provenance ?? [];
  const latest = records[records.length - 1];
  if (!latest) return null;
  if (latest.kind === "HUMAN-ACCEPTED") return "Human accepted";
  if (latest.kind === "USER-PROVIDED") return "Provided by a human";
  if (latest.kind === "IMPORTED") return "Imported with explicit confirmation";
  if (latest.kind === "AI-PROPOSED") return "AI-proposed · not authority";
  return latest.kind.replaceAll("-", " ").toLowerCase();
}

export type DocumentationOverviewSummary = {
  readonly itemCount: number;
  readonly inspectedCount: number;
  readonly understoodCount: number;
  readonly uninspectableCount: number;
  readonly observationCount: number;
  readonly condition?: ConditionState;
  readonly lines: readonly string[];
};

export function summariseDocumentation(input: {
  readonly items: readonly DocumentationItem[] | null;
  readonly extractions: readonly DocumentationExtraction[] | null;
  readonly observations: readonly DocumentationObservation[] | null;
  readonly assessment: DocumentationAssessmentResult | null;
  readonly facetCondition?: ConditionState;
}): DocumentationOverviewSummary {
  const items = input.items ?? [];
  const extractions = input.extractions ?? [];
  const observations = input.observations ?? [];
  const understoodCount = extractions.filter(
    (row) => row.understandingState === "content_understood",
  ).length;
  const uninspectableCount = extractions.filter((row) =>
    Boolean(row.unavailabilityReason),
  ).length;
  const inspectedCount = extractions.length;
  const condition =
    input.assessment?.setCondition ??
    input.assessment?.documentationFacetCondition ??
    input.facetCondition;

  const lines: string[] = [];
  if (items.length === 0) {
    lines.push("No governed documentation is known for this Application.");
  } else {
    lines.push(
      items.length === 1
        ? "1 documentation item is known."
        : `${items.length} documentation items are known.`,
    );
  }
  if (inspectedCount > 0) {
    lines.push(
      inspectedCount === 1
        ? "APZQEP inspected 1 item."
        : `APZQEP inspected ${inspectedCount} items.`,
    );
  }
  if (understoodCount > 0) {
    lines.push(
      understoodCount === 1
        ? "Content was understood for 1 item."
        : `Content was understood for ${understoodCount} items.`,
    );
  }
  if (uninspectableCount > 0) {
    lines.push(
      uninspectableCount === 1
        ? "1 item could not be inspected."
        : `${uninspectableCount} items could not be inspected.`,
    );
  }
  if (observations.length > 0) {
    lines.push(
      observations.length === 1
        ? "1 observation is recorded."
        : `${observations.length} observations are recorded.`,
    );
  }
  if (condition) {
    lines.push(`Condition is ${condition}. This is not a score.`);
  }

  return {
    itemCount: items.length,
    inspectedCount,
    understoodCount,
    uninspectableCount,
    observationCount: observations.length,
    ...(condition ? { condition } : {}),
    lines,
  };
}

export type SourceOverviewSummary = {
  readonly authority: AuthorityState;
  readonly boundRepositoryCount: number;
  readonly setupRepositoryCount: number;
  readonly understood: false;
  readonly lines: readonly string[];
};

export function summariseSourceContext(input: {
  readonly authority?: AuthorityState;
  readonly boundRepositoryCount: number;
  readonly setupRepositoryCount: number;
}): SourceOverviewSummary {
  const authority = input.authority ?? "missing";
  const lines: string[] = [];

  if (input.boundRepositoryCount > 0) {
    lines.push(
      input.boundRepositoryCount === 1
        ? "1 repository identity is bound to this Baseline."
        : `${input.boundRepositoryCount} repository identities are bound to this Baseline.`,
    );
    lines.push("Source is linked, not understood.");
  } else if (input.setupRepositoryCount > 0) {
    lines.push("Repositories are linked in Application setup.");
    lines.push("They are not Baseline source context, and source is not understood.");
  } else if (authority === "known" || authority === "provisional") {
    lines.push("Source is marked without bound repositories.");
    lines.push("Treat this as unconfirmed. Source is not understood.");
  } else {
    lines.push("No source context is known.");
    lines.push("I have not understood this yet.");
  }

  return {
    authority,
    boundRepositoryCount: input.boundRepositoryCount,
    setupRepositoryCount: input.setupRepositoryCount,
    understood: false,
    lines,
  };
}

export type EnvironmentOverviewItem = {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly production: boolean;
};

export function presentApplicationEnvironments(
  environments: readonly {
    readonly id: string;
    readonly name: string;
    readonly category: string;
  }[],
): readonly EnvironmentOverviewItem[] {
  return environments.map((env) => ({
    id: env.id,
    label: environmentOptionLabel(env),
    category: env.category,
    production: env.category === "production",
  }));
}

export function summariseEnvironments(input: {
  readonly authority?: AuthorityState;
  readonly boundEnvironmentCount: number;
  readonly applicationEnvironments: readonly EnvironmentOverviewItem[];
}): readonly string[] {
  const lines: string[] = [];
  if (input.applicationEnvironments.length === 0) {
    lines.push("No Application environments are recorded.");
  } else {
    lines.push(
      input.applicationEnvironments.length === 1
        ? "1 Application environment is recorded."
        : `${input.applicationEnvironments.length} Application environments are recorded.`,
    );
  }
  if (input.boundEnvironmentCount === 0) {
    lines.push("No environments are bound to this Baseline.");
  }
  lines.push(
    "Classification is Application context. Environment safety policy is not in force.",
  );
  return lines;
}

export function summariseQualityContext(input: {
  readonly authority?: AuthorityState;
  readonly boundObjectCount: number;
}): readonly string[] {
  if (input.boundObjectCount > 0) {
    return [
      input.boundObjectCount === 1
        ? "1 quality object is bound to this Baseline."
        : `${input.boundObjectCount} quality objects are bound to this Baseline.`,
      "Unrelated requirements, tests or evidence elsewhere are not this facet.",
    ];
  }
  return [
    "No quality objects are bound to this Baseline.",
    "Existing QEP records elsewhere are not inferred as Baseline Quality Context.",
  ];
}

export type AttentionKind = "critical" | "retest" | "verification" | "assigned";

export type OverviewAttentionItem = {
  readonly kind: AttentionKind;
  readonly id: string;
  readonly title: string;
  readonly detail?: string;
  readonly href?: string;
};

export type ContinueWorkKind = "execution" | "defect" | "uncovered";

export type OverviewContinueWork = {
  readonly kind: ContinueWorkKind;
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly href: string;
};

export function pickContinueWork(input: {
  readonly executions: readonly {
    readonly id: string;
    readonly executionNumber: string;
    readonly status: string;
    readonly href: string;
  }[];
  readonly defects: readonly {
    readonly defectId: string;
    readonly title: string;
    readonly status: string;
    readonly href: string;
  }[];
  readonly uncoveredCount?: number;
  readonly uncoveredHref?: string;
}): OverviewContinueWork | null {
  const inFlight = input.executions.find(
    (row) => row.status === "in_progress" || row.status === "paused",
  );
  if (inFlight) {
    return {
      kind: "execution",
      id: inFlight.id,
      title: inFlight.executionNumber,
      detail: `Resume ${inFlight.status.replaceAll("_", " ")} execution`,
      href: inFlight.href,
    };
  }

  const assignedExec = input.executions.find(
    (row) => row.status === "assigned" || row.status === "ready",
  );
  if (assignedExec) {
    return {
      kind: "execution",
      id: assignedExec.id,
      title: assignedExec.executionNumber,
      detail: "Continue assigned execution",
      href: assignedExec.href,
    };
  }

  const retest = input.defects.find((row) => row.status === "ready_for_retest");
  if (retest) {
    return {
      kind: "defect",
      id: retest.defectId,
      title: `${retest.defectId} · ${retest.title}`,
      detail: "Retest required",
      href: retest.href,
    };
  }

  const assignedDefect = input.defects[0];
  if (assignedDefect) {
    return {
      kind: "defect",
      id: assignedDefect.defectId,
      title: `${assignedDefect.defectId} · ${assignedDefect.title}`,
      detail: "Continue assigned defect",
      href: assignedDefect.href,
    };
  }

  if (input.uncoveredCount && input.uncoveredCount > 0 && input.uncoveredHref) {
    return {
      kind: "uncovered",
      id: "uncovered-requirements",
      title:
        input.uncoveredCount === 1
          ? "1 uncovered requirement"
          : `${input.uncoveredCount} uncovered requirements`,
      detail: "Continue coverage work",
      href: input.uncoveredHref,
    };
  }

  return null;
}

export function readinessPostureLabel(posture: string): string {
  if (posture === "ready") return "Ready — from the current readiness snapshot";
  if (posture === "at_risk") return "At risk — from the current readiness snapshot";
  if (posture === "not_ready") return "Not ready — from the current readiness snapshot";
  if (posture === "insufficient_data") {
    return "Insufficient data to compose readiness";
  }
  return posture.replaceAll("_", " ");
}
