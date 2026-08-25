import { describe, expect, it } from "vitest";

import {
  qepApplicationBaselineAcceptBodySchema,
  qepApplicationBaselineCreateItemBodySchema,
  qepApplicationBaselineFacetPatchBodySchema,
  qepApplicationBaselineReferenceExistingDocumentBodySchema,
  qepApplicationBaselineExternalReferenceBodySchema,
  qepApplicationBaselineRecordObservationBodySchema,
  qepApplicationBaselineUnderstandDocumentationItemBodySchema,
  qepApplicationBaselineAssessDocumentationBodySchema,
  qepApplicationBaselinePutIntentBodySchema,
  qepApplicationBaselineQualityContextObjectBodySchema,
} from "./qep-application-baseline";

describe("AB-FND-04 Application Baseline body schemas", () => {
  it("rejects actor, tenant, and accepted-authority mass assignment", () => {
    expect(
      qepApplicationBaselineAcceptBodySchema.safeParse({
        actorKind: "human",
        actorId: "user_1",
        tenantId: "other",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselineFacetPatchBodySchema.safeParse({
        facet: "intent",
        authority: "accepted",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselineCreateItemBodySchema.safeParse({
        kind: "architecture",
        locator: {
          kind: "platform_document",
          documentId: "doc_architecture",
          versionId: "ver_1",
          currentVersionId: "ver_head",
        },
      }).success,
    ).toBe(false);
  });

  it("accepts honest pin locators and facet drafts", () => {
    expect(
      qepApplicationBaselineCreateItemBodySchema.safeParse({
        kind: "architecture",
        locator: {
          kind: "platform_document",
          documentId: "doc_architecture",
          versionId: "ver_1",
        },
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineFacetPatchBodySchema.safeParse({
        facet: "intent",
        authority: "known",
        condition: "partial",
      }).success,
    ).toBe(true);
  });

  it("requires a specific Document version for existing-document reference", () => {
    expect(
      qepApplicationBaselineReferenceExistingDocumentBodySchema.safeParse({
        documentId: "doc_architecture",
        versionId: "ver_7",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineReferenceExistingDocumentBodySchema.safeParse({
        documentId: "doc_architecture",
        currentVersionId: "ver_head",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselineReferenceExistingDocumentBodySchema.safeParse({
        documentId: "doc_architecture",
        versionId: "ver_7",
        actorKind: "human",
        authority: "accepted",
      }).success,
    ).toBe(false);
  });

  it("accepts governed external references and rejects authority smuggling", () => {
    expect(
      qepApplicationBaselineExternalReferenceBodySchema.safeParse({
        system: "confluence",
        reference: "https://docs.example.com/architecture",
        revision: "v3",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineExternalReferenceBodySchema.safeParse({
        system: "confluence",
        reference: "https://docs.example.com/architecture",
        actorKind: "human",
        authority: "accepted",
      }).success,
    ).toBe(false);
  });

  it("accepts observation envelopes and rejects HUMAN-ACCEPTED, acceptance, and actor smuggling", () => {
    expect(
      qepApplicationBaselineRecordObservationBodySchema.safeParse({
        scope: "kind_group",
        statement: "Architecture kind-group is represented.",
        cause: "heuristic",
        provenanceKind: "INFERRED",
        kindGroup: "architecture",
        classifierId: "classifier.kind.architecture",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineRecordObservationBodySchema.safeParse({
        scope: "item",
        statement: "Must not pretend this was accepted.",
        cause: "deterministic_rule",
        provenanceKind: "HUMAN-ACCEPTED",
        itemIds: ["adi_arch"],
        ruleId: "rule.item.registered",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselineRecordObservationBodySchema.safeParse({
        scope: "facet",
        statement: "Must not accept the documentation facet.",
        cause: "human",
        provenanceKind: "USER-PROVIDED",
        facet: "documentation",
        authority: "accepted",
        actorKind: "human",
      }).success,
    ).toBe(false);
  });

  it("accepts an understanding command without assessment or acceptance fields", () => {
    expect(
      qepApplicationBaselineUnderstandDocumentationItemBodySchema.safeParse({
        itemId: "adi_arch",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineUnderstandDocumentationItemBodySchema.safeParse({
        itemId: "adi_arch",
        authority: "accepted",
        condition: "complete",
      }).success,
    ).toBe(false);
  });

  it("accepts an assessment command without scores, acceptance, or invented requirements", () => {
    expect(
      qepApplicationBaselineAssessDocumentationBodySchema.safeParse({}).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineAssessDocumentationBodySchema.safeParse({
        kindGroup: "architecture",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineAssessDocumentationBodySchema.safeParse({
        authority: "accepted",
        condition: "complete",
        score: 80,
      }).success,
    ).toBe(false);
  });

  it("accepts Intent text or explicit description copy and rejects authority smuggling", () => {
    expect(
      qepApplicationBaselinePutIntentBodySchema.safeParse({
        text: "Deliver a quality workspace.",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselinePutIntentBodySchema.safeParse({
        source: "application_description",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselinePutIntentBodySchema.safeParse({
        text: "Deliver a quality workspace.",
        source: "application_description",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselinePutIntentBodySchema.safeParse({
        text: "Deliver a quality workspace.",
        authority: "accepted",
        description: "must not be treated as Intent",
      }).success,
    ).toBe(false);
  });

  it("accepts closed Quality Context kinds and rejects copied state or unknown kinds", () => {
    expect(
      qepApplicationBaselineQualityContextObjectBodySchema.safeParse({
        kind: "requirement_baseline",
        objectId: "rbl_alpha",
      }).success,
    ).toBe(true);
    expect(
      qepApplicationBaselineQualityContextObjectBodySchema.safeParse({
        kind: "coverage_metric",
        objectId: "x",
      }).success,
    ).toBe(false);
    expect(
      qepApplicationBaselineQualityContextObjectBodySchema.safeParse({
        kind: "requirement",
        objectId: "req_1",
        title: "must not copy QE state",
        authority: "accepted",
      }).success,
    ).toBe(false);
  });
});
