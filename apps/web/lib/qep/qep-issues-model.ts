/**
 * QEP-UX-05 Constrained Issues presentation helpers.
 * Compose existing defect/risk/attention SoRs honestly.
 * Never invent Application health. No known defects ≠ no quality problems.
 */

export const ISSUES_QUESTION =
  "What problems and quality risks are known for this Application, and what currently requires attention?";

export const ISSUES_ROLE = {
  defects: "Defects are observed problems.",
  risk: "Quality risks are recorded explicitly. They are not inferred from defects.",
  attention:
    "Attention is only genuine existing actionable signals: critical defects, retest work, and assigned defects.",
} as const;

export const ISSUES_EMPTY = {
  noApplication: "Choose an Application to see known problems and quality risks.",
  noApplicationBody:
    "Issues does not invent defects or risks when no Application is selected. No known defects is not the same as no quality problems.",
  noDefects:
    "No defects are recorded for this Application. That does not establish that the Application has no quality problems or is healthy.",
  noRisks:
    "No quality risks have been recorded for this Application. Risks are recorded explicitly; they are not inferred from defects.",
  noAttention: "Nothing currently requires attention.",
  defectsUnavailable: "Defects are unavailable.",
  risksUnavailable: "Quality risks are unavailable.",
} as const;

export type IssuesFetchState = "ok" | "empty" | "unavailable" | "forbidden";

const CLOSED_DEFECT_STATUSES = new Set(["closed", "archived", "verified"]);

export function isOpenDefectStatus(status: string): boolean {
  return !CLOSED_DEFECT_STATUSES.has(status);
}

export function defectsBelongingToApplication<
  T extends { readonly projectId?: string },
>(items: readonly T[], isAssociated: (projectId: string) => boolean): readonly T[] {
  return items.filter((item) => {
    if (!item.projectId) return false;
    return isAssociated(item.projectId);
  });
}

function countByLabel(items: readonly string[]): Readonly<Record<string, number>> {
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

export function formatDefectStateLine(
  items: readonly { readonly status: string }[],
): string {
  if (items.length === 0) return ISSUES_EMPTY.noDefects;
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} defect${items.length === 1 ? "" : "s"} recorded · ${parts}`;
}

export function formatRiskStateLine(
  items: readonly { readonly status: string }[],
): string {
  if (items.length === 0) return ISSUES_EMPTY.noRisks;
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} quality risk${items.length === 1 ? "" : "s"} recorded · ${parts}`;
}

export type IssuesAttentionKind = "critical" | "retest" | "assigned";

export type IssuesAttentionCounts = {
  readonly critical: number;
  readonly retest: number;
  readonly assigned: number;
};

export function attentionCounts(input: {
  readonly critical: readonly unknown[];
  readonly retest: readonly unknown[];
  readonly assigned: readonly unknown[];
}): IssuesAttentionCounts {
  return {
    critical: input.critical.length,
    retest: input.retest.length,
    assigned: input.assigned.length,
  };
}

export function formatAttentionLine(counts: IssuesAttentionCounts): string {
  const parts: string[] = [];
  if (counts.critical > 0) {
    parts.push(
      `${counts.critical} critical open defect${counts.critical === 1 ? "" : "s"}`,
    );
  }
  if (counts.retest > 0) {
    parts.push(
      `${counts.retest} ${counts.retest === 1 ? "defect" : "defects"} ready for retest`,
    );
  }
  if (counts.assigned > 0) {
    parts.push(
      `${counts.assigned} assigned ${counts.assigned === 1 ? "defect" : "defects"}`,
    );
  }
  if (parts.length === 0) return ISSUES_EMPTY.noAttention;
  return parts.join(" · ");
}

export function mustNotShowIssuesScore(text: string): boolean {
  return (
    !/%/.test(text) &&
    !/issue health|risk score|defect-density|defect density|traffic light|weighted severity|readiness|completeness|quality status|application health|open-defect/i.test(
      text,
    )
  );
}
