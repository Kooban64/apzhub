/**
 * QEP-UX-07 Constrained Release presentation helpers.
 * Compose existing release SoRs honestly. Never invent Ready / Not Ready verdicts.
 */

import type {
  ApplicationBaselineVersion,
  AuthorityState,
} from "@apzhub/qep-application-baseline";
import type {
  QualityGateEvaluationRecord,
  ReadinessPosture,
} from "@apzhub/qep-assurance/domain";

import {
  mayRepresentOverallQualityPosition,
  overallQualityPositionCue,
  presentApplicationEnvironments,
  summariseEnvironments,
  summariseSourceContext,
} from "./qep-overview-model";

export const RELEASE_QUESTION =
  "What recorded release information exists for this Application, and what quality conclusion is APZQEP actually authorised to make from it?";

export const RELEASE_DISTINCTION =
  "Recorded release information is not a ship recommendation. Absence is factual absence, not Not Ready.";

export const RELEASE_ROLE = {
  authorised:
    "What APZQEP is authorised to conclude from recorded facts on this Application.",
  recorded: "Quality gates and evaluations as recorded facts.",
  readiness:
    "Gate-derived readiness posture when a snapshot exists. Derived, not a recommendation.",
  certification:
    "Human certification for a specific Application, Environment, and change event.",
  boundary: "What these records do not conclude.",
  specialist: "Specialist Release work surfaces.",
} as const;

export const RELEASE_EMPTY = {
  noApplication: "Choose an Application to see recorded release information.",
  noApplicationBody:
    "Release does not invent gates, readiness, certification, or verdicts when no Application is selected.",
  noGates: "No quality gates are defined for this Application.",
  noEvaluations: "No gate evaluations are recorded for this Application.",
  gatesUnavailable: "Quality gates are unavailable.",
  readinessUnavailable: "Readiness is unavailable.",
  noReadinessSnapshot: "No readiness snapshot exists for this Application yet.",
  noCertification:
    "No human certification decisions are recorded for recent change events on this Application.",
  certificationUnavailable: "Certification records are unavailable.",
} as const;

export type ReleaseFetchState = "ok" | "empty" | "unavailable" | "forbidden";

export type ReleaseReadinessPresentation = {
  readonly posture: ReadinessPosture | string;
  readonly headline: string;
  readonly scope: string;
  readonly detailLines: readonly string[];
};

export type ReleaseCertificationPresentation = {
  readonly evaluationId: string;
  readonly changeEventId: string;
  readonly environmentId: string;
  readonly outcome?: string;
  readonly decidedAt?: string;
  readonly pending: boolean;
  readonly line: string;
};

export function releaseAuthorisedConclusion(
  version: ApplicationBaselineVersion | null,
): string {
  return overallQualityPositionCue(version);
}

export function releaseMayRepresentOverallQualityPosition(
  version: ApplicationBaselineVersion | null,
): boolean {
  if (!version) return false;
  return mayRepresentOverallQualityPosition(version);
}

export function countGateResults(
  evaluations: readonly Pick<QualityGateEvaluationRecord, "result">[],
): Readonly<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const row of evaluations) {
    const key = row.result.trim() || "unknown";
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export function formatGateDefinitionsLine(gateCount: number): string {
  if (gateCount === 0) return RELEASE_EMPTY.noGates;
  return gateCount === 1
    ? "1 quality gate is defined for this Application."
    : `${gateCount} quality gates are defined for this Application.`;
}

export function formatGateEvaluationsLine(
  evaluations: readonly Pick<
    QualityGateEvaluationRecord,
    "result" | "definitionSnapshot"
  >[],
): string {
  if (evaluations.length === 0) return RELEASE_EMPTY.noEvaluations;
  const counts = countGateResults(evaluations);
  const parts = Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([result, count]) => `${count} ${result.replaceAll("_", " ")}`);
  return `${evaluations.length} gate evaluation${evaluations.length === 1 ? "" : "s"} recorded · ${parts.join(" · ")}`;
}

export function releaseReadinessPresentation(input: {
  readonly posture: ReadinessPosture | string;
  readonly blockingFailedCount: number;
  readonly blockingNotEvaluatedCount: number;
  readonly evaluationCount: number;
}): ReleaseReadinessPresentation {
  const posture = input.posture;
  const scope =
    "Gate-derived posture from the current readiness snapshot. This is not Ready to release, not Production-ready, not certification, and not authority to ship.";

  const detailLines: string[] = [];
  if (input.evaluationCount > 0) {
    detailLines.push(
      input.evaluationCount === 1
        ? "Composed from 1 gate evaluation."
        : `Composed from ${input.evaluationCount} gate evaluations.`,
    );
  }
  if (input.blockingFailedCount > 0) {
    detailLines.push(
      `${input.blockingFailedCount} blocking gate${input.blockingFailedCount === 1 ? "" : "s"} failed in the snapshot.`,
    );
  }
  if (input.blockingNotEvaluatedCount > 0) {
    detailLines.push(
      `${input.blockingNotEvaluatedCount} blocking gate${input.blockingNotEvaluatedCount === 1 ? "" : "s"} not evaluated in the snapshot.`,
    );
  }

  if (posture === "ready") {
    return {
      posture,
      headline: "Gate-derived posture: ready",
      scope,
      detailLines,
    };
  }
  if (posture === "at_risk") {
    return {
      posture,
      headline: "Gate-derived posture: at risk",
      scope,
      detailLines,
    };
  }
  if (posture === "not_ready") {
    return {
      posture,
      headline: "Gate-derived posture: not ready",
      scope:
        "Gate-derived posture from the current readiness snapshot. This is not an Application-level Not Ready verdict, Production block, or authority to ship.",
      detailLines,
    };
  }
  if (posture === "insufficient_data") {
    return {
      posture,
      headline: "Insufficient data to compose readiness",
      scope:
        "Readiness could not be composed from recorded gate evaluations. This is not Not Ready.",
      detailLines,
    };
  }

  return {
    posture,
    headline: posture.replaceAll("_", " "),
    scope,
    detailLines,
  };
}

export function formatCertificationOutcomeLine(input: {
  readonly evaluationId: string;
  readonly changeEventId: string;
  readonly environmentId: string;
  readonly outcome?: string;
  readonly decidedAt?: string;
  readonly pending: boolean;
}): string {
  if (input.pending) {
    return `Evaluation ${input.evaluationId.slice(0, 8)}… for change ${input.changeEventId.slice(0, 8)}… · environment ${input.environmentId} · awaiting human decision`;
  }
  return `Human ${input.outcome ?? "decision"} recorded for change ${input.changeEventId.slice(0, 8)}… · environment ${input.environmentId}${input.decidedAt ? ` · ${input.decidedAt.slice(0, 10)}` : ""}`;
}

export function presentCertificationRecords(
  records: readonly ReleaseCertificationPresentation[],
): readonly ReleaseCertificationPresentation[] {
  return [...records].sort((a, b) => {
    const aTime = a.decidedAt ?? "";
    const bTime = b.decidedAt ?? "";
    return bTime.localeCompare(aTime);
  });
}

export function releaseBoundaryLines(input: {
  readonly mayRepresentOverallQualityPosition: boolean;
  readonly sourceBoundCount: number;
  readonly sourceAuthority: AuthorityState;
  readonly setupRepositoryCount: number;
  readonly environmentBoundCount: number;
  readonly environmentAuthority: AuthorityState;
  readonly productionBoundCount: number;
  readonly hasReadinessSnapshot: boolean;
  readonly hasCertification: boolean;
}): readonly string[] {
  const lines: string[] = [];

  lines.push(
    "APZQEP cannot presently claim Ready, Not Ready, or certify-to-ship for this Application.",
  );

  if (input.mayRepresentOverallQualityPosition) {
    lines.push(
      "An overall quality position may be represented only because Intent is accepted on the current Baseline version. That remains scoped to known facets and is not a release conclusion.",
    );
  } else {
    lines.push(
      "No overall Application quality position is authorised yet. Missing Intent or an unaccepted Baseline does not mean failed quality or Not Ready.",
    );
  }

  lines.push(
    "Bound source identity is not source understanding, source acceptance, or a source-scoped release conclusion.",
  );
  if (input.sourceBoundCount === 0 && input.setupRepositoryCount > 0) {
    lines.push(
      "Linked repositories in Application setup are not Baseline source context and do not establish source authority.",
    );
  } else if (input.sourceBoundCount === 0) {
    lines.push("No source context is bound to this Baseline.");
  } else if (input.sourceAuthority !== "accepted") {
    lines.push(
      "Bound source identities are recorded on this Baseline but are not human-accepted source context.",
    );
  }

  lines.push(
    "Bound environment identity — including PRODUCTION classification — is not environment acceptance, Production authorisation, or an environment-scoped release conclusion.",
  );
  if (input.productionBoundCount > 0) {
    lines.push(
      `${input.productionBoundCount} bound environment${input.productionBoundCount === 1 ? "" : "s"} ${input.productionBoundCount === 1 ? "is" : "are"} classified PRODUCTION. Classification is identity, not permission.`,
    );
  }
  if (input.environmentBoundCount === 0 && input.environmentAuthority !== "accepted") {
    lines.push("No environments are bound to this Baseline.");
  }

  lines.push(
    "Production authorisation is an operational QUALITY plan-start control. It is not a Release input, grant status, or ship permission.",
  );
  lines.push(
    "Human certification is scoped human authority for Application + Environment + change. It is not Production authorisation and not authority to ship.",
  );

  if (!input.hasCertification) {
    lines.push(
      "Absence of human certification is factual absence. It is not NO_GO and not Not Ready.",
    );
  }
  if (!input.hasReadinessSnapshot) {
    lines.push(
      "Absence of a readiness snapshot is factual absence. It is not Not Ready.",
    );
  }

  lines.push(
    "A bound Baseline facet is not an accepted Baseline facet and is not a complete Application.",
  );
  lines.push(
    "Direct APZPEN, CI without Application-environment bind, and residual F9–F15 paths remain outside this surface and are not claimed closed here.",
  );

  return lines;
}

export function releaseContextSummaries(input: {
  readonly sourceAuthority?: AuthorityState;
  readonly boundRepositoryCount: number;
  readonly setupRepositoryCount: number;
  readonly environmentAuthority?: AuthorityState;
  readonly boundEnvironmentCount: number;
  readonly boundEnvironments: readonly {
    readonly id: string;
    readonly name: string;
    readonly category: string;
  }[];
  readonly applicationEnvironments: readonly {
    readonly id: string;
    readonly name: string;
    readonly category: string;
  }[];
}): {
  readonly sourceLines: readonly string[];
  readonly environmentLines: readonly string[];
  readonly productionBoundCount: number;
} {
  const source = summariseSourceContext({
    authority: input.sourceAuthority,
    boundRepositoryCount: input.boundRepositoryCount,
    setupRepositoryCount: input.setupRepositoryCount,
  });
  const presented = presentApplicationEnvironments(input.applicationEnvironments);
  const productionBoundCount = input.boundEnvironments.filter(
    (env) => env.category === "production",
  ).length;
  const environmentLines = summariseEnvironments({
    authority: input.environmentAuthority,
    boundEnvironmentCount: input.boundEnvironmentCount,
    applicationEnvironments: presented,
  });
  return {
    sourceLines: source.lines,
    environmentLines,
    productionBoundCount,
  };
}

function containsForbiddenClaim(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const claim = new RegExp(`\\b${escaped}\\b`, "i");
  if (!claim.test(text)) return false;
  const negated = new RegExp(`\\bnot\\s+${escaped}\\b`, "i");
  const cannot = new RegExp(`\\bcannot\\b[\\s\\S]{0,40}\\b${escaped}\\b`, "i");
  const isNot = new RegExp(`\\bis not\\s+${escaped}\\b`, "i");
  return !negated.test(text) && !cannot.test(text) && !isNot.test(text);
}

export function mustNotShowReleaseVerdict(text: string): boolean {
  if (/%/.test(text)) return false;
  const forbiddenPhrases = [
    "ready to release",
    "certify-to-ship",
    "authority to ship",
    "release aggregate",
    "quality score",
    "completeness",
    "traffic light",
    "production authorisation granted",
  ];
  return forbiddenPhrases.every((phrase) => !containsForbiddenClaim(text, phrase));
}
