/**
 * QEP-UX-03 Constrained Define presentation helpers.
 * Compose existing SoRs honestly. Never invent definition health.
 */

import type { IntentFacet } from "@apzhub/qep-application-baseline";
import type { QepRequirementDto, QepTraceLinkDto } from "@apzhub/qep-contracts";
import type { CoverageSnapshot } from "@apzhub/qep-requirements-traceability";

import { conciseIntentText } from "./qep-overview-model";

export const DEFINE_QUESTION =
  "What have we defined this Application to do, and how well is that definition connected to verification?";

export const DEFINE_ROLE = {
  intent: "Intent describes what the organisation intends.",
  requirements: "Requirements define expected behaviour and constraints.",
  traceability: "Traceability describes relationships.",
  coverage: "Coverage describes connection to verification.",
} as const;

export const DEFINE_EMPTY = {
  noApplication: "Choose an Application to see what has been defined.",
  noIntent: "Intent has not been established for this Baseline.",
  noRequirements: "No requirements have been defined for this Application.",
  noTraceability:
    "No traceability relationships are recorded for the defined requirements.",
  noCoverage:
    "Verification coverage has not been established from the available relationships.",
  coverageUnavailable: "Coverage is unavailable.",
  traceabilityUnavailable: "Traceability is unavailable.",
  requirementsUnavailable: "Requirements are unavailable.",
} as const;

export type DefineFetchState = "ok" | "empty" | "unavailable" | "forbidden";

export function defineIntentCopy(intent: IntentFacet | null | undefined): {
  readonly text: string;
  readonly established: boolean;
} {
  const text = conciseIntentText(intent);
  if (!text) {
    return { text: DEFINE_EMPTY.noIntent, established: false };
  }
  return { text, established: true };
}

export function requirementsBelongingToApplication<
  T extends { readonly projectId: string },
>(items: readonly T[], isAssociated: (projectId: string) => boolean): readonly T[] {
  return items.filter((item) => isAssociated(item.projectId));
}

export function countRequirementsByStatus(
  items: readonly Pick<QepRequirementDto, "status">[],
): Readonly<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const status = item.status.trim() || "unknown";
    counts[status] = (counts[status] ?? 0) + 1;
  }
  return counts;
}

export function formatRequirementStateLine(
  items: readonly Pick<QepRequirementDto, "status">[],
): string {
  if (items.length === 0) return DEFINE_EMPTY.noRequirements;
  const counts = countRequirementsByStatus(items);
  const parts = Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([status, count]) => `${count} ${status.replaceAll("_", " ")}`);
  return `${items.length} requirement${items.length === 1 ? "" : "s"} defined · ${parts.join(" · ")}`;
}

export function traceLinksForRequirements(
  links: readonly QepTraceLinkDto[],
  requirementIds: ReadonlySet<string>,
): readonly QepTraceLinkDto[] {
  if (requirementIds.size === 0) return [];
  return links.filter((link) => {
    const source = link.source.artefactId;
    const target = link.target.artefactId;
    return requirementIds.has(source) || requirementIds.has(target);
  });
}

export function formatTraceabilityLine(input: {
  readonly state: DefineFetchState;
  readonly linkCount: number;
  readonly requirementCount: number;
}): string {
  if (input.state === "forbidden" || input.state === "unavailable") {
    return DEFINE_EMPTY.traceabilityUnavailable;
  }
  if (input.requirementCount === 0) {
    return "Traceability is shown against defined requirements. None are defined yet.";
  }
  if (input.linkCount === 0) {
    return DEFINE_EMPTY.noTraceability;
  }
  return `${input.linkCount} relationship${input.linkCount === 1 ? "" : "s"} recorded among the defined requirements.`;
}

export type DefineCoverageSummary = {
  readonly state: DefineFetchState;
  readonly total: number;
  readonly uncovered: number;
  readonly line: string;
};

export function summariseDefineCoverage(input: {
  readonly available: boolean;
  readonly forbidden?: boolean;
  readonly items: readonly (CoverageSnapshot & { readonly projectId?: string })[];
  readonly summary?: {
    readonly total: number;
    readonly uncovered: number;
  };
  readonly isAssociated?: (projectId: string) => boolean;
}): DefineCoverageSummary {
  if (input.forbidden) {
    return {
      state: "forbidden",
      total: 0,
      uncovered: 0,
      line: DEFINE_EMPTY.coverageUnavailable,
    };
  }
  if (!input.available) {
    return {
      state: "unavailable",
      total: 0,
      uncovered: 0,
      line: DEFINE_EMPTY.coverageUnavailable,
    };
  }

  const associatedItems =
    input.isAssociated == null
      ? input.items
      : input.items.filter((item) =>
          item.projectId ? input.isAssociated!(item.projectId) : true,
        );

  if (associatedItems.length > 0) {
    const uncovered = associatedItems.filter((item) => item.uncovered).length;
    const total = associatedItems.length;
    return {
      state: uncovered === 0 && total > 0 ? "ok" : uncovered > 0 ? "ok" : "empty",
      total,
      uncovered,
      line:
        total === 0
          ? DEFINE_EMPTY.noCoverage
          : uncovered === 0
            ? `${total} requirement${total === 1 ? "" : "s"} have a recorded verification connection.`
            : `${uncovered} of ${total} requirement${total === 1 ? "" : "s"} ${uncovered === 1 ? "has" : "have"} no verification connection.`,
    };
  }

  const total = input.summary?.total ?? 0;
  const uncovered = input.summary?.uncovered ?? 0;
  if (total === 0) {
    return {
      state: "empty",
      total: 0,
      uncovered: 0,
      line: DEFINE_EMPTY.noCoverage,
    };
  }
  return {
    state: "ok",
    total,
    uncovered,
    line:
      uncovered === 0
        ? `${total} requirement${total === 1 ? "" : "s"} have a recorded verification connection.`
        : `${uncovered} of ${total} requirement${total === 1 ? "" : "s"} ${uncovered === 1 ? "has" : "have"} no verification connection.`,
  };
}

export function mustNotShowDefinitionScore(text: string): boolean {
  return (
    !/%/.test(text) &&
    !/health score|quality score|completeness|definition health/i.test(text)
  );
}
