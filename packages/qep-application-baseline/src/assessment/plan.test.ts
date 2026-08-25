import { describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationSetId,
  asApplicationBaselineVersionId,
} from "../identifiers";
import type {
  DocumentationExtraction,
  DocumentationItem,
  DocumentationSet,
} from "../models";
import { pinIdentityFromLocator } from "../observations/invariants";
import { ASSESSMENT_RULE_IDS } from "./vocabulary";
import { differingLiteralPaths } from "./literals";
import { planDocumentationAssessment } from "./plan";

function item(kind: string, versionId: string, hex = "abc123"): DocumentationItem {
  return {
    id: asDocumentationItemId(`adi_${kind}_${versionId}`),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    kind,
    locator: {
      kind: "platform_document",
      documentId: asDocumentId("doc_architecture"),
      versionId: asDocumentVersionId(versionId),
      integrity: { algorithm: "sha256", hex },
    },
    authority: "known",
    provenance: [{ kind: "IMPORTED", recordedAt: "2026-08-23T00:00:00.000Z" }],
    current: true,
  };
}

function setFor(members: DocumentationItem[]): DocumentationSet {
  return {
    id: asDocumentationSetId("ads_set1"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    baselineVersionId: asApplicationBaselineVersionId("abl_v1"),
    members: members.map((row) => ({
      itemId: row.id,
      pin: {
        locator: row.locator,
        revisionIdentity:
          row.locator.kind === "platform_document" ? row.locator.versionId : "x",
        integrity: row.locator.integrity,
        pinnedAt: "2026-08-23T00:00:00.000Z",
      },
    })),
  };
}

function extraction(
  target: DocumentationItem,
  state: DocumentationExtraction["understandingState"],
  artefact?: DocumentationExtraction["artefact"],
): DocumentationExtraction {
  const pin = pinIdentityFromLocator(target.locator);
  return {
    id: asDocumentationExtractionId(`ade_${target.id}`),
    tenantId: target.tenantId,
    applicationId: target.applicationId,
    itemId: target.id,
    pin,
    method:
      artefact?.kind === "json"
        ? "json"
        : state === "content_understood"
          ? "utf8_text"
          : "metadata_only",
    understandingState: state,
    extractedAt: "2026-08-23T05:00:00.000Z",
    ...(artefact ? { artefact } : {}),
    ...(artefact
      ? { artefactDigest: { algorithm: "sha256", hex: "aa".repeat(32) } }
      : { unavailabilityReason: "extractor_unavailable" }),
    provenance: { kind: "OBSERVED", recordedAt: "2026-08-23T05:00:00.000Z" },
    createdBy: "user_1",
  };
}

describe("AB-02.3-C assessment planner", () => {
  it("records honest empty-set missingness without inventing a required kind", () => {
    const plan = planDocumentationAssessment({
      documentationSet: setFor([]),
      items: [],
      extractions: [],
    });
    expect(plan.setCondition).toBe("absent");
    expect(
      plan.observations.some(
        (row) => row.ruleId === ASSESSMENT_RULE_IDS.setNoItemsIdentified,
      ),
    ).toBe(true);
    expect(
      plan.observations.some(
        (row) => row.ruleId === ASSESSMENT_RULE_IDS.kindNotIdentified,
      ),
    ).toBe(false);
    const architecture = planDocumentationAssessment({
      documentationSet: setFor([]),
      items: [],
      extractions: [],
      kindGroup: "architecture",
    });
    expect(
      architecture.observations.some(
        (row) =>
          row.ruleId === ASSESSMENT_RULE_IDS.kindNotIdentified &&
          row.statement ===
            "No architecture documentation has been identified in the governed documentation set.",
      ),
    ).toBe(true);
    expect(
      architecture.observations.some((row) =>
        /must be created|required/i.test(row.statement),
      ),
    ).toBe(false);
  });

  it("does not treat multiple pins or metadata-only images as outdated or content-understood", () => {
    const v7 = item("architecture", "ver_7", "aaa");
    const v8 = item("architecture", "ver_8", "bbb");
    const image = item("architecture", "ver_img", "ccc");
    const plan = planDocumentationAssessment({
      documentationSet: setFor([v7, v8, image]),
      items: [v7, v8, image],
      extractions: [
        extraction(v7, "content_understood", { kind: "text", text: "v7" }),
        extraction(image, "metadata_understood"),
      ],
    });
    expect(
      plan.observations.some(
        (row) => row.ruleId === ASSESSMENT_RULE_IDS.multiplePinsSameDocument,
      ),
    ).toBe(true);
    expect(
      plan.observations.some(
        (row) =>
          /\bis outdated\b/i.test(row.statement) && !/does not/.test(row.statement),
      ),
    ).toBe(false);
    expect(plan.setCondition).toBeUndefined();
    const imageObs = plan.observations.find(
      (row) => row.itemIds?.[0] === image.id && row.scope === "item",
    );
    expect(imageObs?.ruleId).toBe(ASSESSMENT_RULE_IDS.itemMetadataUnderstood);
    expect(imageObs?.statement).not.toMatch(/poor|unsupported|must/i);
  });

  it("records extracted-literal conflicts without choosing a winner", () => {
    const a = item("architecture", "ver_a", "111");
    const b: DocumentationItem = {
      ...item("architecture", "ver_b", "222"),
      locator: {
        kind: "platform_document",
        documentId: asDocumentId("doc_other"),
        versionId: asDocumentVersionId("ver_b"),
        integrity: { algorithm: "sha256", hex: "222" },
      },
    };
    const plan = planDocumentationAssessment({
      documentationSet: setFor([a, b]),
      items: [a, b],
      extractions: [
        extraction(a, "content_understood", {
          kind: "json",
          value: { db: "postgres" },
        }),
        extraction(b, "content_understood", { kind: "json", value: { db: "mysql" } }),
      ],
    });
    expect(plan.conflicts).toHaveLength(1);
    expect(plan.conflicts[0]?.assessment).toMatch(
      /does not decide which document is correct/,
    );
    expect(
      plan.observations.some(
        (row) => row.ruleId === ASSESSMENT_RULE_IDS.extractedLiteralConflict,
      ),
    ).toBe(true);
    expect(differingLiteralPaths({ db: "postgres" }, { db: "mysql" })).toEqual([
      "$.db",
    ]);
  });
});
