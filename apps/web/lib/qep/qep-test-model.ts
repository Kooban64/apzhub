/**
 * QEP-UX-04 Constrained Test presentation helpers.
 * Compose existing SoRs honestly. Never invent testing health.
 * Keep verification definition distinct from verification activity.
 */

export const TEST_QUESTION =
  "How are we verifying this Application, and what verification is actually in progress or recorded?";

export const TEST_ROLE = {
  cases: "Cases define reusable verification.",
  suites: "Suites group cases.",
  plans: "Plans describe how verification will be executed.",
  executions: "Executions record what actually ran or is in progress.",
  explore:
    "Explore holds specialist verification work. Deep session and designer work remains under Explore.",
} as const;

export const TEST_BAND = {
  definition: "Verification definition",
  definitionSense:
    "Cases, suites and plans describe how verification is structured or intended.",
  activity: "Verification activity",
  activitySense: "Executions record what actually happened.",
} as const;

export const TEST_EMPTY = {
  noApplication: "Choose an Application to see how it is being verified.",
  noApplicationBody:
    "Test does not invent cases, suites, plans, or executions when no Application is selected.",
  noCases: "No test cases have been defined for this Application.",
  noSuites: "No suites are recorded for this Application.",
  noPlans: "No test plans have been defined for this Application.",
  noExecutions:
    "Verification has not been executed from the available cases and plans.",
  noExplore:
    "Specialist verification destinations exist. No exploratory session is in progress.",
  casesUnavailable: "Cases are unavailable.",
  suitesUnavailable: "Suites are unavailable.",
  plansUnavailable: "Plans are unavailable.",
  executionsUnavailable: "Executions are unavailable.",
  exploreUnavailable: "Explore is unavailable.",
  environmentContext:
    "Environment classification is shown in the workspace chrome. It is Application context, not execution permission.",
} as const;

export type TestFetchState = "ok" | "empty" | "unavailable" | "forbidden";

export const IN_FLIGHT_EXECUTION_STATUSES = [
  "in_progress",
  "paused",
  "assigned",
  "ready",
] as const;

export function countByLabel(
  items: readonly string[],
): Readonly<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const raw of items) {
    const label = raw.trim() || "unknown";
    counts[label] = (counts[label] ?? 0) + 1;
  }
  return counts;
}

function formatCountParts(counts: Readonly<Record<string, number>>): string {
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([status, count]) => `${count} ${status.replaceAll("_", " ")}`)
    .join(" · ");
}

export function formatCaseStateLine(
  items: readonly { readonly status: string }[],
): string {
  if (items.length === 0) return TEST_EMPTY.noCases;
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} case${items.length === 1 ? "" : "s"} defined · ${parts}`;
}

export function formatSuiteStateLine(
  items: readonly { readonly status: string; readonly memberCount: number }[],
): string {
  if (items.length === 0) return TEST_EMPTY.noSuites;
  const members = items.reduce((sum, item) => sum + item.memberCount, 0);
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} suite${items.length === 1 ? "" : "s"} recorded · ${members} grouped case${members === 1 ? "" : "s"} · ${parts}`;
}

export function formatPlanStateLine(
  items: readonly { readonly status: string }[],
): string {
  if (items.length === 0) return TEST_EMPTY.noPlans;
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} plan${items.length === 1 ? "" : "s"} defined · ${parts}`;
}

export function formatExecutionStateLine(input: {
  readonly state: TestFetchState;
  readonly items: readonly { readonly status: string }[];
}): string {
  if (input.state === "forbidden" || input.state === "unavailable") {
    return TEST_EMPTY.executionsUnavailable;
  }
  if (input.items.length === 0) return TEST_EMPTY.noExecutions;
  const parts = formatCountParts(countByLabel(input.items.map((item) => item.status)));
  return `${input.items.length} execution${input.items.length === 1 ? "" : "s"} recorded · ${parts}`;
}

export function formatExploreLine(input: {
  readonly state: TestFetchState;
  readonly sessionCount: number;
}): string {
  if (input.state === "forbidden" || input.state === "unavailable") {
    return TEST_EMPTY.exploreUnavailable;
  }
  if (input.sessionCount === 0) return TEST_EMPTY.noExplore;
  return `${input.sessionCount} exploratory session${input.sessionCount === 1 ? "" : "s"} recorded.`;
}

export function inFlightExecutions<
  T extends { readonly id: string; readonly status: string },
>(items: readonly T[]): readonly T[] {
  const allowed = new Set<string>(IN_FLIGHT_EXECUTION_STATUSES);
  return items.filter((item) => allowed.has(item.status));
}

export function executionsBelongingToApplication<
  T extends { readonly projectId?: string },
>(items: readonly T[], isAssociated: (projectId: string) => boolean): readonly T[] {
  return items.filter((item) => {
    if (!item.projectId) return false;
    return isAssociated(item.projectId);
  });
}

export function mustNotShowTestScore(text: string): boolean {
  return (
    !/%/.test(text) &&
    !/pass rate|verification completeness|health score|quality score|traffic light|weighted status|average progress|progressPercent|testing status/i.test(
      text,
    )
  );
}
