import { describe, expect, it } from "vitest";

import type { IntentFacet } from "@apzhub/qep-application-baseline";
import type { QepRequirementDto, QepTraceLinkDto } from "@apzhub/qep-contracts";
import type { CoverageSnapshot } from "@apzhub/qep-requirements-traceability";

import {
  DEFINE_EMPTY,
  DEFINE_QUESTION,
  DEFINE_ROLE,
  countRequirementsByStatus,
  defineIntentCopy,
  formatRequirementStateLine,
  formatTraceabilityLine,
  mustNotShowDefinitionScore,
  requirementsBelongingToApplication,
  summariseDefineCoverage,
  traceLinksForRequirements,
} from "./qep-define-model";

describe("qep-define-model", () => {
  it("keeps the Quality Engineering question and four distinct roles", () => {
    expect(DEFINE_QUESTION).toMatch(/defined this Application/);
    expect(DEFINE_QUESTION).toMatch(/verification/);
    expect(DEFINE_ROLE.intent).toMatch(/intends/);
    expect(DEFINE_ROLE.requirements).toMatch(/expected behaviour/);
    expect(DEFINE_ROLE.traceability).toMatch(/relationships/);
    expect(DEFINE_ROLE.coverage).toMatch(/verification/);
    expect(Object.values(DEFINE_ROLE).join(" ")).not.toMatch(/definition health/i);
  });

  it("uses governed Intent text and never a description field", () => {
    const missing = defineIntentCopy(null);
    expect(missing.text).toBe(DEFINE_EMPTY.noIntent);
    expect(missing.established).toBe(false);

    const intent: IntentFacet = {
      facet: "intent",
      authority: "known",
      provenance: [],
      statement: {
        text: "Settle payments on the same day.",
        provenance: [{ kind: "USER-PROVIDED", recordedAt: "2026-08-24T08:00:00.000Z" }],
      },
    };
    const copy = defineIntentCopy(intent);
    expect(copy.text).toBe("Settle payments on the same day.");
    expect(copy.established).toBe(true);
    expect(JSON.stringify(intent)).not.toMatch(/description/);
  });

  it("scopes requirements to the Application and reports real status", () => {
    const items = [
      { projectId: "PAY", status: "approved" },
      { projectId: "OTHER", status: "draft" },
      { projectId: "PAY", status: "draft" },
    ];
    const scoped = requirementsBelongingToApplication(items, (id) => id === "PAY");
    expect(scoped).toHaveLength(2);
    expect(
      countRequirementsByStatus(
        scoped as unknown as Pick<QepRequirementDto, "status">[],
      ),
    ).toEqual({
      approved: 1,
      draft: 1,
    });
    expect(formatRequirementStateLine(scoped)).toMatch(/2 requirements defined/);
    expect(formatRequirementStateLine([])).toBe(DEFINE_EMPTY.noRequirements);
  });

  it("does not treat missing traceability as failed quality", () => {
    expect(
      formatTraceabilityLine({
        state: "ok",
        linkCount: 0,
        requirementCount: 2,
      }),
    ).toBe(DEFINE_EMPTY.noTraceability);
    expect(
      formatTraceabilityLine({
        state: "unavailable",
        linkCount: 0,
        requirementCount: 2,
      }),
    ).toBe(DEFINE_EMPTY.traceabilityUnavailable);
    expect(
      formatTraceabilityLine({
        state: "ok",
        linkCount: 0,
        requirementCount: 0,
      }),
    ).toMatch(/None are defined yet/);
  });

  it("filters trace links to defined requirement ids", () => {
    const links = [
      {
        source: { artefactId: "req-1" },
        target: { artefactId: "suite-1" },
      },
      {
        source: { artefactId: "req-9" },
        target: { artefactId: "suite-2" },
      },
    ] as QepTraceLinkDto[];
    const matched = traceLinksForRequirements(links, new Set(["req-1"]));
    expect(matched).toHaveLength(1);
  });

  it("reports uncovered counts without turning coverage into a score", () => {
    const items = [
      { uncovered: true, projectId: "PAY" },
      { uncovered: false, projectId: "PAY" },
      { uncovered: true, projectId: "OTHER" },
    ] as (CoverageSnapshot & { projectId?: string })[];
    const summary = summariseDefineCoverage({
      available: true,
      items,
      isAssociated: (id) => id === "PAY",
    });
    expect(summary.uncovered).toBe(1);
    expect(summary.total).toBe(2);
    expect(summary.line).toMatch(/1 of 2/);
    expect(summary.line).not.toMatch(/%/);
    expect(mustNotShowDefinitionScore(summary.line)).toBe(true);

    expect(
      summariseDefineCoverage({
        available: true,
        items: [],
        summary: { total: 0, uncovered: 0 },
      }).line,
    ).toBe(DEFINE_EMPTY.noCoverage);

    expect(summariseDefineCoverage({ available: false, items: [] }).line).toBe(
      DEFINE_EMPTY.coverageUnavailable,
    );
  });
});
