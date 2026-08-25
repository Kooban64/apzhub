import { describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
} from "../identifiers";
import type { DocumentationLocator } from "../locators";
import type { DocumentationObservation } from "../models";
import {
  assertObservationEvidenceEnvelope,
  assertObservationPersistable,
  assertObservationProvenanceKind,
  assertSamePinSupersession,
  pinIdentityFromLocator,
} from "./invariants";

function platformLocator(versionId = "ver_7"): DocumentationLocator {
  return {
    kind: "platform_document",
    documentId: asDocumentId("doc_architecture"),
    versionId: asDocumentVersionId(versionId),
    integrity: { algorithm: "sha256", hex: "abc123" },
  };
}

function itemObservation(
  overrides: Partial<DocumentationObservation> = {},
): DocumentationObservation {
  const recordedAt = "2026-08-23T12:00:00.000Z";
  const pin = pinIdentityFromLocator(platformLocator());
  return {
    id: asDocumentationObservationId("ado_item_1"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    scope: "item",
    statement: "The architecture pin is registered and historically bound.",
    cause: "deterministic_rule",
    provenance: {
      kind: "OBSERVED",
      recordedAt,
      actorId: "user_1",
    },
    recordedAt,
    evidence: {
      itemIds: [asDocumentationItemId("adi_arch")],
      pin,
      ruleId: "rule.item.registered",
    },
    createdBy: "user_1",
    ...overrides,
  };
}

describe("AB-02.3-A observation evidence envelope (C8)", () => {
  it("accepts a complete item observation without implying extraction", () => {
    expect(() => assertObservationPersistable(itemObservation())).not.toThrow();
  });

  it("rejects HUMAN-ACCEPTED and IMPORTED provenance", () => {
    expect(() => assertObservationProvenanceKind("HUMAN-ACCEPTED")).toThrow(
      "application_baseline.observation.human_accepted_forbidden",
    );
    expect(() => assertObservationProvenanceKind("IMPORTED")).toThrow(
      "application_baseline.observation.imported_not_observation",
    );
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        provenance: {
          kind: "HUMAN-ACCEPTED" as DocumentationObservation["provenance"]["kind"],
          recordedAt: "2026-08-23T12:00:00.000Z",
        },
      }),
    ).toThrow("application_baseline.observation.human_accepted_forbidden");
  });

  it("rejects an extraction identity that is not an ade_ record", () => {
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        evidence: {
          ...itemObservation().evidence,
          extractionId:
            "extract_not_an_ade" as DocumentationObservation["evidence"]["extractionId"],
        },
      }),
    ).toThrow("application_baseline.documentation_extraction_id_invalid");
  });

  it("requires the cause-specific evidence that actually justifies the statement", () => {
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        evidence: {
          itemIds: itemObservation().evidence.itemIds,
          pin: itemObservation().evidence.pin,
        },
      }),
    ).toThrow("application_baseline.observation.rule_required");
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        scope: "item",
        cause: "heuristic",
        provenance: {
          kind: "INFERRED",
          recordedAt: "2026-08-23T12:00:00.000Z",
        },
        evidence: {
          itemIds: itemObservation().evidence.itemIds,
          pin: itemObservation().evidence.pin,
        },
      }),
    ).toThrow("application_baseline.observation.classifier_required");
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        cause: "ai_proposal",
        provenance: {
          kind: "AI-PROPOSED",
          recordedAt: "2026-08-23T12:00:00.000Z",
        },
        evidence: {
          itemIds: itemObservation().evidence.itemIds,
          pin: itemObservation().evidence.pin,
        },
      }),
    ).toThrow("application_baseline.observation.ai_model_required");
  });

  it("requires scope-specific subjects and forbids live-follow pins", () => {
    expect(() =>
      assertObservationEvidenceEnvelope({
        ...itemObservation(),
        evidence: { ruleId: "rule.item.registered" },
      }),
    ).toThrow("application_baseline.observation.item_required");
    expect(() =>
      pinIdentityFromLocator({
        ...platformLocator(),
        currentVersionId: "ver_head",
      } as unknown as DocumentationLocator),
    ).toThrow("application_baseline.pin.must_not_live_follow");
  });
});

describe("AB-02.3-A historical pin invariant (C10)", () => {
  it("allows same-pin supersession and forbids rewriting a different pin", () => {
    const prior = itemObservation();
    const next = itemObservation({
      id: asDocumentationObservationId("ado_item_2"),
      statement: "Reassessment of the same architecture pin.",
      supersedesObservationId: prior.id,
    });
    expect(() => assertSamePinSupersession(prior, next)).not.toThrow();
    const laterPin = itemObservation({
      id: asDocumentationObservationId("ado_item_v8"),
      evidence: {
        ...itemObservation().evidence,
        pin: pinIdentityFromLocator(platformLocator("ver_8")),
      },
      supersedesObservationId: prior.id,
    });
    expect(() => assertSamePinSupersession(prior, laterPin)).toThrow(
      "application_baseline.observation.supersession_pin_mismatch",
    );
  });

  it("keeps pinless kind-group, set, and facet supersession on the same subject", () => {
    const recordedAt = "2026-08-23T12:00:00.000Z";
    const prior: DocumentationObservation = {
      id: asDocumentationObservationId("ado_kind_1"),
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      scope: "kind_group",
      statement: "Architecture kind-group is represented.",
      cause: "heuristic",
      provenance: { kind: "INFERRED", recordedAt },
      recordedAt,
      evidence: {
        kindGroup: "architecture",
        classifierId: "classifier.kind.architecture",
      },
      createdBy: "user_1",
    };
    expect(() =>
      assertSamePinSupersession(prior, {
        ...prior,
        id: asDocumentationObservationId("ado_kind_2"),
        statement: "Architecture kind-group reassessment.",
      }),
    ).not.toThrow();
    expect(() =>
      assertSamePinSupersession(prior, {
        ...prior,
        id: asDocumentationObservationId("ado_kind_other"),
        evidence: { kindGroup: "runbook", classifierId: "classifier.kind.runbook" },
      }),
    ).toThrow("application_baseline.observation.supersession_scope_mismatch");
    expect(() =>
      assertObservationPersistable({
        id: asDocumentationObservationId("ado_set_1"),
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scope: "set",
        statement: "The documentation set is the current collection.",
        cause: "human",
        provenance: { kind: "USER-PROVIDED", recordedAt, actorId: "user_1" },
        recordedAt,
        evidence: { documentationSetId: asDocumentationSetId("ads_set1") },
        createdBy: "user_1",
      }),
    ).not.toThrow();
    expect(() =>
      assertObservationPersistable({
        id: asDocumentationObservationId("ado_facet_1"),
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scope: "facet",
        statement: "Documentation facet remains unaccepted.",
        cause: "human",
        provenance: { kind: "USER-PROVIDED", recordedAt, actorId: "user_1" },
        recordedAt,
        evidence: { facet: "documentation" },
        createdBy: "user_1",
      }),
    ).not.toThrow();
  });
});
