import { describe, expect, it } from "vitest";

import type { QualityGateEvaluationRecord } from "@apzhub/qep-assurance/domain";

import {
  RELEASE_DISTINCTION,
  RELEASE_EMPTY,
  RELEASE_QUESTION,
  RELEASE_ROLE,
  formatCertificationOutcomeLine,
  formatGateDefinitionsLine,
  formatGateEvaluationsLine,
  mustNotShowReleaseVerdict,
  releaseAuthorisedConclusion,
  releaseBoundaryLines,
  releaseMayRepresentOverallQualityPosition,
  releaseReadinessPresentation,
} from "./qep-release-model";

describe("qep-release-model", () => {
  it("keeps the governing Release question and distinct roles", () => {
    expect(RELEASE_QUESTION).toMatch(/recorded release information/);
    expect(RELEASE_QUESTION).toMatch(/authorised to make/);
    expect(RELEASE_DISTINCTION).toMatch(/not Not Ready/);
    expect(RELEASE_ROLE.recorded).toMatch(/facts/);
    expect(RELEASE_ROLE.readiness).toMatch(/Derived/);
    expect(RELEASE_ROLE.certification).toMatch(/Human certification/);
    expect(RELEASE_ROLE.boundary).toMatch(/do not conclude/);
    expect(Object.values(RELEASE_ROLE).join(" ")).not.toMatch(/ready to release/i);
  });

  it("does not authorise overall quality position without accepted Intent on current version", () => {
    expect(
      releaseMayRepresentOverallQualityPosition({
        id: "v1" as import("@apzhub/qep-application-baseline").ApplicationBaselineVersion["id"],
        tenantId: "tenant_a",
        applicationId: "qapp-1",
        status: "accepted",
        current: true,
        createdAt: "2026-08-24T08:00:00.000Z",
        createdBy: "user_1",
        facets: {
          intent: {
            facet: "intent",
            authority: "known",
            provenance: [],
            statement: { text: "Pay fast.", provenance: [] },
          },
          documentation: {
            facet: "documentation",
            authority: "missing",
            provenance: [],
          },
          source_context: {
            facet: "source_context",
            authority: "missing",
            provenance: [],
            repositories: [],
          },
          environments: {
            facet: "environments",
            authority: "missing",
            provenance: [],
            environments: [],
          },
          quality_context: {
            facet: "quality_context",
            authority: "missing",
            provenance: [],
            objects: [],
          },
        },
      }),
    ).toBe(false);
    expect(releaseAuthorisedConclusion(null)).toMatch(
      /overall quality position is not yet authoritative/,
    );
  });

  it("reports gate facts without inventing release verdicts", () => {
    expect(formatGateDefinitionsLine(0)).toBe(RELEASE_EMPTY.noGates);
    expect(formatGateDefinitionsLine(2)).toMatch(/2 quality gates/);
    expect(formatGateEvaluationsLine([])).toBe(RELEASE_EMPTY.noEvaluations);

    const evaluations = [
      {
        result: "passed",
        definitionSnapshot: { name: "Coverage gate" },
      },
      {
        result: "failed",
        definitionSnapshot: { name: "Defect gate" },
      },
    ] as Pick<QualityGateEvaluationRecord, "result" | "definitionSnapshot">[];

    expect(formatGateEvaluationsLine(evaluations)).toMatch(/2 gate evaluations/);
    expect(formatGateEvaluationsLine(evaluations)).toMatch(/1 passed/);
    expect(formatGateEvaluationsLine(evaluations)).toMatch(/1 failed/);
    expect(mustNotShowReleaseVerdict(formatGateEvaluationsLine(evaluations))).toBe(
      true,
    );
  });

  it("scopes ready posture so it cannot read as Ready to release", () => {
    const ready = releaseReadinessPresentation({
      posture: "ready",
      blockingFailedCount: 0,
      blockingNotEvaluatedCount: 0,
      evaluationCount: 2,
    });
    expect(ready.headline).toMatch(/Gate-derived posture: ready/);
    expect(ready.headline).not.toMatch(/Ready to release/i);
    expect(ready.scope).toMatch(/not Ready to release/i);
    expect(ready.scope).toMatch(/authority to ship/i);
    expect(mustNotShowReleaseVerdict(`${ready.headline} ${ready.scope}`)).toBe(true);

    const insufficient = releaseReadinessPresentation({
      posture: "insufficient_data",
      blockingFailedCount: 0,
      blockingNotEvaluatedCount: 1,
      evaluationCount: 0,
    });
    expect(insufficient.scope).toMatch(/not Not Ready/);
  });

  it("treats absent certification as absence, not NO_GO", () => {
    expect(
      formatCertificationOutcomeLine({
        evaluationId: "eval-12345678",
        changeEventId: "change-12345678",
        environmentId: "env-prod",
        pending: true,
      }),
    ).toMatch(/awaiting human decision/);
    expect(
      formatCertificationOutcomeLine({
        evaluationId: "eval-12345678",
        changeEventId: "change-12345678",
        environmentId: "env-prod",
        outcome: "GO",
        decidedAt: "2026-08-24T10:00:00.000Z",
        pending: false,
      }),
    ).toMatch(/Human GO recorded/);
  });

  it("states sharper authority-chain boundaries", () => {
    const lines = releaseBoundaryLines({
      mayRepresentOverallQualityPosition: false,
      sourceBoundCount: 1,
      sourceAuthority: "known",
      setupRepositoryCount: 2,
      environmentBoundCount: 1,
      environmentAuthority: "known",
      productionBoundCount: 1,
      hasReadinessSnapshot: false,
      hasCertification: false,
    });

    expect(lines.join(" ")).toMatch(/cannot presently claim Ready, Not Ready/);
    expect(lines.join(" ")).toMatch(/source understanding/);
    expect(lines.join(" ")).toMatch(/Production authorisation/);
    expect(lines.join(" ")).toMatch(/not NO_GO/);
    expect(lines.join(" ")).toMatch(/not Not Ready/);
    expect(lines.join(" ")).toMatch(/not authority to ship/);
    expect(lines.join(" ")).toMatch(/F9–F15/);
    expect(mustNotShowReleaseVerdict(lines.join(" "))).toBe(true);
  });
});
