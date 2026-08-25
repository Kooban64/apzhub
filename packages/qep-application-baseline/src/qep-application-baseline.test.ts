import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, expectTypeOf, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  APPLICATION_BASELINE_EVENT_KEYS,
  APPLICATION_BASELINE_EVENT_MANIFEST_IDS,
  APPLICATION_BASELINE_PERMISSIONS,
  APPLICATION_BASELINE_SERVICE_ID,
  APPLICATION_BASELINE_VERSION_ID_PREFIX,
  APPLICATION_IDENTITY_ID_PREFIX,
  AUTHORITY_STATES,
  BASELINE_FACET_IDS,
  CONDITION_STATES,
  DOCUMENTATION_KIND_CATALOGUE,
  DOCUMENTATION_LOCATOR_KINDS,
  DOCUMENTATION_EXTRACTION_ID_PREFIX,
  DOCUMENTATION_OBSERVATION_ID_PREFIX,
  OBSERVATION_PROVENANCE_KINDS,
  OBSERVATION_SCOPES,
  PROVENANCE_KINDS,
  QEP_APPLICATION_BASELINE_CONTRACTS_VERSION,
  REQUIREMENT_BASELINE_ID_PREFIX,
  appendHumanAcceptanceProvenance,
  asApplicationBaselineVersionId,
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
  assertActorMayEstablishAccepted,
  assertAiProposalDoesNotAccept,
  assertAllFiveHumanAcceptanceRetired,
  assertConflictNotMerged,
  assertCreateItemDoesNotAccept,
  assertDistinctConditionAndAuthority,
  assertEnvironmentCannotImpersonateProduction,
  assertHumanAcceptanceCommand,
  assertLocatorDoesNotEstablishAcceptance,
  assertMembershipMutationAllowed,
  assertObservationProvenanceKind,
  assertProvenanceNotErased,
  assertSetHistoryPinned,
  assertIntentAuthorityMatchesStatement,
  INTENT_STATEMENT_MAX_CHARS,
  isApplicationBaselinePermission,
  isAuthorityState,
  isConditionState,
  isDocumentationKind,
  isDocumentationExtractionId,
  isDocumentationObservationId,
  isRequirementBaselineId,
  locatorKind,
  mayRepresentOverallApplicationQualityPosition,
  pinFromLocator,
  requiredPermissionFor,
  safetyClassForEnvironmentCategory,
  type ApplicationBaselineService,
  type ApplicationBaselineVersion,
  type AuthorityState,
  type ConditionState,
  type CreateDocumentationItemCommand,
  type DocumentationAssessmentResult,
  type DocumentationLocator,
  type DocumentationSet,
  type IntentStatement,
  type RecordHumanAcceptanceCommand,
  type SetFacetAuthorityCommand,
} from "./index";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function platformDocumentLocator(): DocumentationLocator {
  return {
    kind: "platform_document",
    documentId: asDocumentId("doc_architecture"),
    versionId: asDocumentVersionId("ver_7"),
    integrity: { algorithm: "sha256", hex: "abc" },
  };
}

describe("@apzhub/qep-application-baseline contracts", () => {
  it("identifies the locked Platform Service boundary", () => {
    expect(APPLICATION_BASELINE_SERVICE_ID).toBe("qep-application-baseline");
    expect(QEP_APPLICATION_BASELINE_CONTRACTS_VERSION).toBe("0.1.0");
    expect(APPLICATION_IDENTITY_ID_PREFIX).toBe("qapp-");
    expect(REQUIREMENT_BASELINE_ID_PREFIX).toBe("rbl_");
    expect(APPLICATION_BASELINE_VERSION_ID_PREFIX).toBe("abl_");
  });

  it("rejects Requirement Baseline ids as Application Baseline versions", () => {
    expect(isRequirementBaselineId("rbl_locked_01")).toBe(true);
    expect(() => asApplicationBaselineVersionId("rbl_locked_01")).toThrow(
      "application_baseline.id.not_requirement_baseline",
    );
    expect(asApplicationBaselineVersionId("abl_version_1")).toBe("abl_version_1");
    expect(asDocumentationSetId("ads_set_1")).toBe("ads_set_1");
    expect(asDocumentationItemId("adi_item_1")).toBe("adi_item_1");
  });

  it("keeps condition and authority as disjoint vocabularies", () => {
    expect(AUTHORITY_STATES).toEqual(["missing", "known", "provisional", "accepted"]);
    expect(CONDITION_STATES).toEqual([
      "complete",
      "partial",
      "fragmented",
      "outdated",
      "conflicting",
      "absent",
    ]);
    expect(isAuthorityState("partial")).toBe(false);
    expect(isConditionState("accepted")).toBe(false);
    expect(isAuthorityState("accepted")).toBe(true);
    expect(isConditionState("partial")).toBe(true);
    for (const condition of CONDITION_STATES) {
      for (const authority of AUTHORITY_STATES) {
        assertDistinctConditionAndAuthority(condition, authority);
      }
    }
    expectTypeOf<ConditionState>().not.toEqualTypeOf<AuthorityState>();
  });

  it("allows accepted-and-partial and provisional-and-complete together", () => {
    const acceptedPartial: Pick<DocumentationSet, "condition"> & {
      readonly authority: AuthorityState;
    } = { authority: "accepted", condition: "partial" };
    const provisionalComplete = {
      authority: "provisional" as const,
      condition: "complete" as const,
    };
    expect(acceptedPartial.authority).toBe("accepted");
    expect(acceptedPartial.condition).toBe("partial");
    expect(provisionalComplete.authority).toBe("provisional");
    expect(provisionalComplete.condition).toBe("complete");
  });

  it("does not treat discovery, ingest, or AI proposal as acceptance", () => {
    expect(() =>
      assertLocatorDoesNotEstablishAcceptance(
        { kind: "source_discovered", scmRepositoryId: "scm_1", path: "README.md" },
        "accepted",
      ),
    ).toThrow("application_baseline.discovery_is_not_acceptance");
    expect(() => assertCreateItemDoesNotAccept("accepted")).toThrow(
      "application_baseline.ingest_is_not_acceptance",
    );
    expect(() => assertAiProposalDoesNotAccept("AI-PROPOSED", "accepted")).toThrow(
      "application_baseline.ai_proposal_is_not_acceptance",
    );
    expect(() =>
      assertLocatorDoesNotEstablishAcceptance(
        { kind: "source_discovered", scmRepositoryId: "scm_1", path: "README.md" },
        "known",
      ),
    ).not.toThrow();
  });

  it("forbids non-human actors from establishing accepted", () => {
    expect(() => assertActorMayEstablishAccepted({ actorKind: "ai" })).toThrow(
      "application_baseline.accepted.human_only",
    );
    expect(() => assertActorMayEstablishAccepted({ actorKind: "system" })).toThrow(
      "application_baseline.accepted.human_only",
    );
    assertActorMayEstablishAccepted({
      actorKind: "human",
      permission: "qep.baseline.accept",
    });
    expect(() => assertAllFiveHumanAcceptanceRetired()).toThrow(
      "application_baseline.human_acceptance.retired",
    );
    const command: RecordHumanAcceptanceCommand = {
      tenantId: "tenant_a",
      applicationId: "qapp-1",
      baselineVersionId: asApplicationBaselineVersionId("abl_1"),
      actorId: "user_1",
      actorKind: "human",
    };
    assertHumanAcceptanceCommand(command);
  });

  it("preserves prior provenance when human acceptance is recorded", () => {
    const existing = [
      {
        kind: "AI-PROPOSED" as const,
        recordedAt: "2026-01-01T00:00:00.000Z",
        actorId: "ai_1",
      },
      { kind: "IMPORTED" as const, recordedAt: "2026-01-02T00:00:00.000Z" },
    ];
    const next = appendHumanAcceptanceProvenance(
      existing,
      "2026-01-03T00:00:00.000Z",
      "user_1",
    );
    assertProvenanceNotErased(existing, next);
    expect(next.map((entry) => entry.kind)).toEqual([
      "AI-PROPOSED",
      "IMPORTED",
      "HUMAN-ACCEPTED",
    ]);
    expect(() => assertProvenanceNotErased(existing, [next[2]!])).toThrow(
      "application_baseline.provenance.erased",
    );
  });

  it("pins historical membership and refuses live-follow of document head", () => {
    const locator = platformDocumentLocator();
    expect(locatorKind(locator)).toBe("platform_document");
    const pin = pinFromLocator(locator, "2026-08-23T00:00:00.000Z");
    expect(pin.revisionIdentity).toBe("ver_7");
    expect("currentVersionId" in pin.locator).toBe(false);
    const set: DocumentationSet = {
      id: asDocumentationSetId("ads_1"),
      tenantId: "tenant_a",
      applicationId: "qapp-1",
      baselineVersionId: asApplicationBaselineVersionId("abl_1"),
      condition: "partial",
      members: [{ itemId: asDocumentationItemId("adi_1"), pin }],
    };
    assertSetHistoryPinned(set);
    expect(() => assertMembershipMutationAllowed("accepted")).toThrow(
      "application_baseline.membership.immutable_after_accept",
    );
    assertMembershipMutationAllowed("draft");
  });

  it("enumerates locator kinds without acquiring content", () => {
    expect(DOCUMENTATION_LOCATOR_KINDS).toEqual([
      "platform_document",
      "external_reference",
      "source_discovered",
    ]);
    const locators: DocumentationLocator[] = [
      platformDocumentLocator(),
      { kind: "external_reference", system: "confluence", reference: "SPACE/page" },
      { kind: "source_discovered", scmRepositoryId: "scm_1", path: "docs/spec.md" },
    ];
    expect(locators.map(locatorKind)).toEqual([...DOCUMENTATION_LOCATOR_KINDS]);
  });

  it("keeps Intent distinct from Application description", () => {
    expectTypeOf<IntentStatement>().toHaveProperty("text");
    expectTypeOf<IntentStatement>().not.toHaveProperty("description");
    expectTypeOf<CreateDocumentationItemCommand>().not.toHaveProperty("accepted");
    expectTypeOf<SetFacetAuthorityCommand>()
      .toHaveProperty("authority")
      .not.toEqualTypeOf<AuthorityState>();
    expect(INTENT_STATEMENT_MAX_CHARS).toBe(32_000);
    expect(() => assertIntentAuthorityMatchesStatement("known", undefined)).toThrow(
      "application_baseline.intent.statement_required",
    );
    assertIntentAuthorityMatchesStatement("missing", undefined);
  });

  it("requires accepted Intent on a current version for overall quality position", () => {
    const facets = {
      intent: {
        facet: "intent" as const,
        authority: "missing" as const,
        provenance: [],
      },
      documentation: {
        facet: "documentation" as const,
        authority: "missing" as const,
        provenance: [],
      },
      source_context: {
        facet: "source_context" as const,
        authority: "missing" as const,
        provenance: [],
        repositories: [],
      },
      environments: {
        facet: "environments" as const,
        authority: "missing" as const,
        provenance: [],
        environments: [],
      },
      quality_context: {
        facet: "quality_context" as const,
        authority: "missing" as const,
        provenance: [],
        objects: [],
      },
    };
    expect(
      mayRepresentOverallApplicationQualityPosition({
        status: "draft",
        current: false,
        facets,
      }),
    ).toBe(false);
    expect(
      mayRepresentOverallApplicationQualityPosition({
        status: "accepted",
        current: true,
        facets: { ...facets, intent: { ...facets.intent, authority: "accepted" } },
      }),
    ).toBe(true);
  });

  it("does not interpret test or custom environments as PRODUCTION", () => {
    expect(safetyClassForEnvironmentCategory("production")).toBe("PRODUCTION");
    expect(safetyClassForEnvironmentCategory("test")).toBeNull();
    expect(safetyClassForEnvironmentCategory("custom")).toBeNull();
    assertEnvironmentCannotImpersonateProduction("test");
    assertEnvironmentCannotImpersonateProduction("custom");
  });

  it("keeps conflicts as two surviving items", () => {
    expect(() =>
      assertConflictNotMerged({
        id: asDocumentationConflictId("adc_1"),
        tenantId: "t",
        applicationId: "qapp-1",
        itemIdA: asDocumentationItemId("adi_1"),
        itemIdB: asDocumentationItemId("adi_1"),
        assessment: "merged",
        provenance: [],
      }),
    ).toThrow("application_baseline.conflict.requires_two_items");
    assertConflictNotMerged({
      id: asDocumentationConflictId("adc_1"),
      tenantId: "t",
      applicationId: "qapp-1",
      itemIdA: asDocumentationItemId("adi_1"),
      itemIdB: asDocumentationItemId("adi_2"),
      assessment: "wording diverges",
      provenance: [{ kind: "OBSERVED", recordedAt: "2026-08-23T00:00:00.000Z" }],
    });
  });

  it("catalogues permissions, events, facets, provenance, and kinds", () => {
    expect(APPLICATION_BASELINE_PERMISSIONS).toEqual([
      "qep.baseline.read",
      "qep.baseline.draft",
      "qep.baseline.accept",
    ]);
    expect(requiredPermissionFor("accept")).toBe("qep.baseline.accept");
    expect(isApplicationBaselinePermission("qep.portfolio.operate")).toBe(false);
    expect(isApplicationBaselinePermission("document.admin")).toBe(false);
    expect(BASELINE_FACET_IDS).toHaveLength(5);
    expect(PROVENANCE_KINDS).toContain("HUMAN-ACCEPTED");
    expect(PROVENANCE_KINDS).toContain("AI-PROPOSED");
    expect(DOCUMENTATION_KIND_CATALOGUE).toContain("architecture");
    expect(isDocumentationKind("runbook")).toBe(true);
    expect(APPLICATION_BASELINE_EVENT_KEYS.humanAccepted).toBe(
      "qep.application_baseline.human_accepted",
    );
    expect(APPLICATION_BASELINE_EVENT_KEYS.intentAccepted).toBe(
      "qep.application_intent.accepted",
    );
    expect(APPLICATION_BASELINE_EVENT_KEYS.documentationAccepted).toBe(
      "qep.application_documentation.accepted",
    );
    expect(APPLICATION_BASELINE_EVENT_KEYS.qualityContextAccepted).toBe(
      "qep.application_quality_context.accepted",
    );
    expect(APPLICATION_BASELINE_EVENT_MANIFEST_IDS).toHaveLength(13);
  });

  it("exposes a service contract without a runtime implementation", () => {
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("putIntentStatement");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("clearIntentStatement");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getIntent");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "recordHumanAcceptanceOfIntent",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "recordHumanAcceptanceOfDocumentation",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "recordHumanAcceptanceOfQualityContext",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getQualityContext");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "bindSourceContextRepository",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "unbindSourceContextRepository",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getSourceContext");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("bindEnvironmentContext");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "unbindEnvironmentContext",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getEnvironments");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("createDraftVersion");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getCurrentVersion");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("listItems");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("getSetForVersion");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("listConflicts");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("recordObservation");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("listObservations");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "understandDocumentationItem",
    );
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("listExtractions");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty("assessDocumentation");
    expectTypeOf<ApplicationBaselineService>().toHaveProperty(
      "getDocumentationAssessment",
    );
    expectTypeOf<ApplicationBaselineVersion>().not.toHaveProperty(
      "completenessPercent",
    );
    expectTypeOf<DocumentationSet>().not.toHaveProperty("healthScore");
    expectTypeOf<DocumentationAssessmentResult>().not.toHaveProperty("score");
    expectTypeOf<DocumentationAssessmentResult>().not.toHaveProperty(
      "completenessPercent",
    );
  });

  it("identifies documentation observations as ado_ and forbids HUMAN-ACCEPTED on them", () => {
    expect(DOCUMENTATION_OBSERVATION_ID_PREFIX).toBe("ado_");
    expect(isDocumentationObservationId("ado_observed_1")).toBe(true);
    expect(asDocumentationObservationId("ado_observed_1")).toBe("ado_observed_1");
    expect(isDocumentationObservationId("adc_conflict_1")).toBe(false);
    expect(OBSERVATION_SCOPES).toEqual(["item", "kind_group", "set", "facet"]);
    expect(OBSERVATION_PROVENANCE_KINDS).toEqual([
      "USER-PROVIDED",
      "OBSERVED",
      "INFERRED",
      "AI-PROPOSED",
    ]);
    expect(OBSERVATION_PROVENANCE_KINDS).not.toContain("HUMAN-ACCEPTED");
    expect(APPLICATION_BASELINE_EVENT_KEYS.observationRecorded).toBe(
      "qep.documentation_observation.recorded",
    );
    expect(DOCUMENTATION_EXTRACTION_ID_PREFIX).toBe("ade_");
    expect(isDocumentationExtractionId("ade_understood_1")).toBe(true);
    expect(asDocumentationExtractionId("ade_understood_1")).toBe("ade_understood_1");
    expect(isDocumentationExtractionId("ado_observed_1")).toBe(false);
    expect(APPLICATION_BASELINE_EVENT_KEYS.extractionRecorded).toBe(
      "qep.documentation_extraction.recorded",
    );
    expect(APPLICATION_BASELINE_EVENT_KEYS.assessmentCompleted).toBe(
      "qep.documentation_assessment.completed",
    );
    expect(() => assertObservationProvenanceKind("HUMAN-ACCEPTED")).toThrow(
      "application_baseline.observation.human_accepted_forbidden",
    );
  });
});

describe("AB-FND-02 slice boundary", () => {
  it("adds persistence without HTTP, UI, or Application identity coupling", () => {
    const pkg = JSON.parse(
      readFileSync(path.join(__dirname, "../package.json"), "utf8"),
    ) as { dependencies?: Record<string, string> };
    expect(pkg.dependencies?.["@apzhub/document-contracts"]).toBe("workspace:*");
    expect(pkg.dependencies?.["@apzhub/config"]).toBe("workspace:*");
    expect(pkg.dependencies?.["drizzle-orm"]).toBeTruthy();
    expect(pkg.dependencies?.["@apzhub/qep-applications"]).toBeUndefined();
    expect(pkg.dependencies?.next).toBeUndefined();
  });
});
