import type {
  ApplicationBaselineVersion,
  DocumentationExtraction,
  DocumentationItem,
  IntentFacet,
} from "@apzhub/qep-application-baseline";
import { describe, expect, it } from "vitest";

import {
  AUTHORITY_CUSTOMER_SENSE,
  baselineVersionCaption,
  conciseIntentText,
  greetingFor,
  overallQualityPositionCue,
  pickContinueWork,
  presentApplicationEnvironments,
  summariseDocumentation,
  summariseEnvironments,
  summariseQualityContext,
  summariseSourceContext,
} from "./qep-overview-model";

function version(
  overrides: Partial<ApplicationBaselineVersion> = {},
): ApplicationBaselineVersion {
  return {
    id: "abv_1" as ApplicationBaselineVersion["id"],
    tenantId: "tenant_a",
    applicationId: "qapp-1",
    status: "draft",
    current: false,
    facets: {
      intent: { facet: "intent", authority: "missing", provenance: [] },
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
    createdAt: "2026-08-24T08:00:00.000Z",
    createdBy: "user_1",
    ...overrides,
  };
}

describe("qep-overview-model", () => {
  it("greets without inventing an Application name", () => {
    expect(greetingFor(new Date("2026-08-24T08:00:00"), "QEP Master")).toBe(
      "Good morning, QEP",
    );
    expect(greetingFor(new Date("2026-08-24T15:00:00"))).toBe("Good afternoon");
  });

  it("keeps overall quality position non-authoritative until accepted Intent on current version", () => {
    expect(overallQualityPositionCue(null)).toMatch(/not yet authoritative/);
    expect(overallQualityPositionCue(version())).toMatch(/not yet authoritative/);
    expect(
      overallQualityPositionCue(
        version({
          status: "accepted",
          current: true,
          facets: {
            ...version().facets,
            intent: { facet: "intent", authority: "accepted", provenance: [] },
          },
        }),
      ),
    ).toMatch(/scoped to accepted Intent/);
  });

  it("never treats accepted as complete", () => {
    expect(
      baselineVersionCaption(version({ status: "accepted", current: true })),
    ).toMatch(/accepted is not complete/i);
  });

  it("uses Intent statement text and never a description field", () => {
    const intent: IntentFacet = {
      facet: "intent",
      authority: "known",
      provenance: [],
      statement: {
        text: "Keep payments settling on the same day.",
        provenance: [{ kind: "USER-PROVIDED", recordedAt: "2026-08-24T08:00:00.000Z" }],
      },
    };
    expect(conciseIntentText(intent)).toBe("Keep payments settling on the same day.");
    expect(JSON.stringify(intent)).not.toMatch(/description/);
  });

  it("summarises documentation without scores", () => {
    const items = [{ current: true }] as unknown as DocumentationItem[];
    const extractions = [
      { understandingState: "content_understood" },
    ] as unknown as DocumentationExtraction[];
    const summary = summariseDocumentation({
      items,
      extractions,
      observations: [],
      assessment: null,
      facetCondition: "partial",
    });
    expect(summary.lines.join(" ")).toMatch(/known/);
    expect(summary.lines.join(" ")).toMatch(/understood/);
    expect(summary.lines.join(" ")).toMatch(/not a score/);
    expect(summary.lines.join(" ")).not.toMatch(/%/);
  });

  it("does not promote Application repository links to understood source", () => {
    const linked = summariseSourceContext({
      authority: "missing",
      boundRepositoryCount: 0,
      setupRepositoryCount: 2,
    });
    expect(linked.understood).toBe(false);
    expect(linked.lines.join(" ")).toMatch(/Application setup/);
    expect(linked.lines.join(" ")).not.toMatch(/understood this Application/i);
    expect(linked.lines.join(" ")).toMatch(/not understood/);

    const missing = summariseSourceContext({
      authority: "missing",
      boundRepositoryCount: 0,
      setupRepositoryCount: 0,
    });
    expect(missing.lines.join(" ")).toMatch(/No source context is known/);
  });

  it("keeps PRODUCTION explicit and does not imply safety policy", () => {
    const presented = presentApplicationEnvironments([
      { id: "env_dev", name: "Local", category: "development" },
      { id: "env_prod", name: "Live", category: "production" },
    ]);
    expect(presented[1]?.label).toMatch(/PRODUCTION/);
    expect(presented[0]?.label).not.toMatch(/PRODUCTION/);
    const lines = summariseEnvironments({
      authority: "missing",
      boundEnvironmentCount: 0,
      applicationEnvironments: presented,
    });
    expect(lines.join(" ")).toMatch(/safety policy is not in force/);
    expect(lines.join(" ")).not.toMatch(/protected/);
  });

  it("does not infer Quality Context from unrelated QEP objects", () => {
    const lines = summariseQualityContext({
      authority: "missing",
      boundObjectCount: 0,
    });
    expect(lines.join(" ")).toMatch(/not inferred/);
    expect(AUTHORITY_CUSTOMER_SENSE.missing).toBe("This remains unknown.");
    expect(AUTHORITY_CUSTOMER_SENSE.accepted).toBe("This has been human accepted.");
  });

  it("picks genuine current work instead of defaulting to Continue testing", () => {
    expect(
      pickContinueWork({
        executions: [],
        defects: [
          {
            defectId: "DEF-910",
            title: "Login fails",
            status: "assigned",
            href: "/workspace/qep/defects/DEF-910",
          },
        ],
      })?.detail,
    ).toMatch(/defect/i);

    expect(
      pickContinueWork({
        executions: [
          {
            id: "exec_1",
            executionNumber: "TE-001",
            status: "in_progress",
            href: "/workspace/qep/executions/exec_1",
          },
        ],
        defects: [],
      })?.kind,
    ).toBe("execution");

    expect(pickContinueWork({ executions: [], defects: [] })).toBeNull();
  });
});
