/**
 * QEP-UX-06 Constrained Evidence presentation helpers.
 * Compose existing evidence SoRs honestly.
 * Evidence is proof. Documentation is Application knowledge. Authority is human acceptance.
 * None automatically implies either of the others.
 */

export const EVIDENCE_QUESTION =
  "What proof is recorded for this Application, and what is that recorded proof actually associated with?";

export const EVIDENCE_ROLE = {
  proof:
    "Evidence is proof produced or captured through quality or assurance activity.",
  documentation:
    "Documentation is Application knowledge. It is not shown on this surface and is not proof.",
  authority: "Authority is human acceptance. Recorded proof does not establish it.",
  association:
    "Association is what recorded proof is already linked to. It is not a quality conclusion.",
} as const;

export const EVIDENCE_EMPTY = {
  noApplication: "Choose an Application to see recorded proof.",
  noApplicationBody:
    "Evidence does not invent proof when no Application is selected. Recorded proof is not documentation and does not establish human authority.",
  noProof: "No proof is currently recorded for this Application.",
  noProofSense:
    "That is factual absence only. It does not mean documentation is missing, verification failed, quality failed, evidence is inadequate, the Application is not ready, or that an evidence gap has been authoritatively established.",
  noAssociation:
    "This recorded proof is not currently associated with another capability.",
  proofUnavailable: "Evidence is unavailable.",
  associationUnavailable: "Existing associations could not be read.",
} as const;

export type EvidenceFetchState = "ok" | "empty" | "unavailable" | "forbidden";

export type EvidenceAssociation = {
  readonly targetCapability: string;
  readonly targetId: string;
  readonly relationType: string;
};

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

export function associatedProjectIds(application: {
  readonly id: string;
  readonly projectRefs?: readonly string[];
}): readonly string[] {
  const refs = application.projectRefs ?? [application.id];
  return [...new Set(refs.filter((ref) => ref.trim().length > 0))];
}

export function evidenceBelongingToApplication<
  T extends { readonly projectId?: string },
>(items: readonly T[], isAssociated: (projectId: string) => boolean): readonly T[] {
  return items.filter((item) => {
    if (!item.projectId) return false;
    return isAssociated(item.projectId);
  });
}

export function uniqueEvidenceById<T extends { readonly id: string }>(
  items: readonly T[],
): readonly T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
  }
  return unique;
}

export function formatProofStateLine(
  items: readonly { readonly status: string }[],
): string {
  if (items.length === 0) return EVIDENCE_EMPTY.noProof;
  const parts = formatCountParts(countByLabel(items.map((item) => item.status)));
  return `${items.length} evidence record${items.length === 1 ? "" : "s"} · ${parts}`;
}

export function formatAssociationLine(
  relationships: readonly EvidenceAssociation[],
): string {
  if (relationships.length === 0) return EVIDENCE_EMPTY.noAssociation;
  return relationships
    .map((row) => {
      const relation = row.relationType.trim().replaceAll("_", " ") || "associated";
      const capability = row.targetCapability.trim().replaceAll("_", " ");
      const target = row.targetId.trim();
      return `${relation} · ${capability} ${target}`.trim();
    })
    .join("; ");
}

export function mustNotShowEvidenceScore(text: string): boolean {
  return (
    !/%/.test(text) &&
    !/evidence-gap count|evidence gaps|required evidence missing|proof health|proof score|assurance score|traffic light|weighted status|completeness|readiness|quality passed/i.test(
      text,
    )
  );
}
