import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  APPLICATION_BASELINE_EVENT_KEYS,
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createInMemoryPlatformDocumentContentReader,
  createInMemoryQualityContextLookup,
  createInMemoryEnvironmentContextLookup,
  hasBaselinePermission,
  pinnedDocumentContentKey,
  asDocumentationItemId,
  asDocumentationExtractionId,
  asApplicationBaselineVersionId,
  ASSESSMENT_RULE_IDS,
  type ApplicationBaselineService,
  type BaselineActorContext,
  type DocumentationLocator,
  type SetFacetAuthorityCommand,
} from "./index";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const HUMAN_PERMISSIONS = [
  "qep.baseline.read",
  "qep.baseline.draft",
  "qep.baseline.accept",
] as const;

function humanActor(
  overrides: Partial<BaselineActorContext> = {},
): BaselineActorContext {
  return {
    tenantId: "tenant_a",
    actorId: "user_1",
    actorKind: "human",
    permissions: [...HUMAN_PERMISSIONS],
    ...overrides,
  };
}

function locator(versionId = "ver_7"): DocumentationLocator {
  return {
    kind: "platform_document",
    documentId: asDocumentId("doc_architecture"),
    versionId: asDocumentVersionId(versionId),
    integrity: { algorithm: "sha256", hex: "abc123" },
  };
}

function createRuntime(
  actor: BaselineActorContext = humanActor(),
  extras: {
    documents?: Parameters<typeof createApplicationBaselineService>[0]["documents"];
    documentContent?: Parameters<
      typeof createApplicationBaselineService
    >[0]["documentContent"];
    applications?: Parameters<
      typeof createApplicationBaselineService
    >[0]["applications"];
    qualityContext?: Parameters<
      typeof createApplicationBaselineService
    >[0]["qualityContext"];
    sourceContext?: Parameters<
      typeof createApplicationBaselineService
    >[0]["sourceContext"];
    environments?: Parameters<
      typeof createApplicationBaselineService
    >[0]["environments"];
  } = {},
) {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const events = createInMemoryBaselineEvents();
  const service = createApplicationBaselineService({
    repository,
    actor,
    audit,
    events,
    applications: extras.applications ?? { exists: async () => true },
    ...(extras.documents ? { documents: extras.documents } : {}),
    ...(extras.documentContent ? { documentContent: extras.documentContent } : {}),
    ...(extras.qualityContext ? { qualityContext: extras.qualityContext } : {}),
    ...(extras.sourceContext ? { sourceContext: extras.sourceContext } : {}),
    ...(extras.environments ? { environments: extras.environments } : {}),
  });
  return { service, repository, audit, events };
}

async function draft(service: ApplicationBaselineService, applicationId = "qapp-app1") {
  return service.createDraftVersion({
    tenantId: "tenant_a",
    applicationId,
    actorId: "user_1",
  });
}

describe("AB-FND-03 runtime Application Baseline service", () => {
  it("creates a draft, records independent condition, and accepts Intent as a human", async () => {
    const { service, events, audit } = createRuntime();
    const version = await draft(service);
    expect(version.status).toBe("draft");
    expect(version.current).toBe(false);

    const conditioned = await service.setFacetCondition({
      tenantId: "tenant_a",
      baselineVersionId: version.id,
      facet: "intent",
      condition: "partial",
      actorId: "user_1",
    });
    expect(conditioned.facets.intent.authority).toBe("missing");
    expect(conditioned.facets.intent.condition).toBe("partial");

    const known = await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Ship a governed quality workspace.",
    });
    expect(known.facets.intent.authority).toBe("known");
    expect(known.facets.intent.condition).toBe("partial");
    expect(known.facets.intent.statement?.text).toBe(
      "Ship a governed quality workspace.",
    );

    const accepted = await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    expect(accepted.acceptedBy).toBe("user_1");
    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("accepted");
    expect(loaded.current).toBe(true);
    expect(loaded.facets.intent.authority).toBe("accepted");
    expect(loaded.facets.intent.condition).toBe("partial");
    expect(
      loaded.facets.intent.provenance.some((row) => row.kind === "USER-PROVIDED"),
    ).toBe(true);
    expect(
      loaded.facets.intent.provenance.some((row) => row.kind === "HUMAN-ACCEPTED"),
    ).toBe(true);
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_intent.accepted",
    );
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_baseline.human_accepted",
    );
    expect(
      audit.records.some(
        (row) => row.action === "application_baseline.intent_accepted",
      ),
    ).toBe(true);
  });

  it("fails closed when qep.baseline.accept is missing", async () => {
    const { service } = createRuntime(
      humanActor({ permissions: ["qep.baseline.read", "qep.baseline.draft"] }),
    );
    const version = await draft(service);
    await expect(
      service.recordHumanAcceptance({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.human_acceptance.retired");
    await expect(
      service.recordHumanAcceptanceOfDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.accepted.permission_required");
  });

  it("fails closed when the runtime actor is not human", async () => {
    const repository = createInMemoryApplicationBaselineRepository();
    const human = createApplicationBaselineService({
      repository,
      actor: humanActor(),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    const version = await human.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const ai = createApplicationBaselineService({
      repository,
      actor: humanActor({ actorId: "ai_1", actorKind: "ai" }),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    await expect(
      ai.recordHumanAcceptance({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "ai_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.human_acceptance.retired");
  });

  it("does not treat portfolio or document permissions as accept", () => {
    expect(
      hasBaselinePermission(["qep.portfolio.operate"], "qep.baseline.accept"),
    ).toBe(false);
    expect(hasBaselinePermission(["document.admin"], "qep.baseline.accept")).toBe(
      false,
    );
    const source = readFileSync(
      path.join(
        repoRoot,
        "packages/platform-authorization/src/qep-core-qe-permissions.ts",
      ),
      "utf8",
    );
    const operator = source
      .split("export const QEP_OPERATOR_PERMISSIONS")[1]
      ?.split("export const QEP_READER_PERMISSIONS")[0];
    const reader = source.split("export const QEP_READER_PERMISSIONS")[1];
    expect(operator).not.toContain("qep.baseline.accept");
    expect(operator).not.toContain("qep.baseline.draft");
    expect(reader).not.toContain("qep.baseline.accept");
  });

  it("rejects cross-tenant access and cross-application mutation", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    const foreign = createRuntime(
      humanActor({ tenantId: "tenant_b", actorId: "user_b" }),
    ).service;
    await expect(
      foreign.getVersion("tenant_a", "qapp-app1", version.id),
    ).rejects.toThrow("application_baseline.tenant.isolated");
    await expect(
      service.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-other",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.application.isolated");
  });

  it("freezes accepted set membership pins", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    const setId = version.documentationSetId;
    expect(setId).toBeTruthy();
    const pinned = await service.addItemToSet("tenant_a", setId!, item.id, "user_1");
    expect(pinned.members[0]?.pin.revisionIdentity).toBe("ver_7");
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Freeze membership via Intent.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    const other = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_9"),
      actorId: "user_1",
    });
    await expect(
      service.addItemToSet("tenant_a", setId!, other.id, "user_1"),
    ).rejects.toThrow("application_baseline.membership.immutable_after_accept");
    const snapshot = await service.readAcceptedSnapshot(
      "tenant_a",
      "qapp-app1",
      version.id,
    );
    expect(snapshot.documentationSet?.members[0]?.pin.revisionIdentity).toBe("ver_7");
    expect(snapshot.documentationSet?.members[0]?.pin.integrity?.hex).toBe("abc123");
  });

  it("does not let ingest, discovery, or smuggled facet writes mark accepted", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    const discovered = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: {
        kind: "source_discovered",
        scmRepositoryId: "repo_1",
        path: "docs/arch.md",
        revision: "abc",
      },
      actorId: "user_1",
    });
    expect(discovered.authority).toBe("known");
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: version.id,
        facet: "intent",
        authority: "accepted",
        actorId: "user_1",
      } as unknown as SetFacetAuthorityCommand),
    ).rejects.toThrow("application_baseline.accepted.human_only");
  });

  it("validates Platform Documents when available and stays honest during outage", async () => {
    const available = createRuntime(humanActor(), {
      documents: {
        async validatePlatformDocument(candidate) {
          if (candidate.versionId === asDocumentVersionId("ver_missing")) {
            return { status: "not_found" };
          }
          return { status: "verified" };
        },
      },
    });
    await expect(
      available.service.createItem({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "architecture",
        locator: locator("ver_missing"),
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.documents.not_found");

    const outage = createRuntime(humanActor(), {
      documents: {
        async validatePlatformDocument() {
          throw new Error("documents.unavailable");
        },
      },
    });
    const version = await draft(outage.service);
    const item = await outage.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    expect(item.locator).toEqual(locator());
    await outage.service.addItemToSet(
      "tenant_a",
      version.documentationSetId!,
      item.id,
      "user_1",
    );
    await outage.service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Outage does not erase pins.",
    });
    const accepted = await outage.service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    const snapshot = await outage.service.readAcceptedSnapshot(
      "tenant_a",
      "qapp-app1",
      accepted.baselineVersionId,
    );
    expect(snapshot.documentationSet?.members[0]?.pin.revisionIdentity).toBe("ver_7");
    expect(
      outage.events.events.some(
        (row) => row.payload.documentsValidation === "unavailable",
      ),
    ).toBe(true);
  });

  it("records conflicts and audits rejected invariant violations", async () => {
    const { service, audit } = createRuntime();
    const first = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_1"),
      actorId: "user_1",
    });
    const second = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_2"),
      actorId: "user_1",
    });
    const conflict = await service.recordConflict({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      itemIdA: first.id,
      itemIdB: second.id,
      assessment: "wording diverges",
      actorId: "user_1",
    });
    expect(conflict.itemIdA).not.toBe(conflict.itemIdB);
    await expect(
      service.recordConflict({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        itemIdA: first.id,
        itemIdB: first.id,
        assessment: "same item",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.conflict.requires_two_items");
    expect(audit.records.some((row) => row.outcome === "rejected")).toBe(true);
    expect(JSON.stringify(audit.records)).not.toMatch(/body|mimeType|bytes/);
  });

  it("does not leak HTTP or UI from the runtime slice", () => {
    const pkg = JSON.parse(
      readFileSync(path.join(__dirname, "../package.json"), "utf8"),
    ) as { dependencies?: Record<string, string> };
    expect(pkg.dependencies?.next).toBeUndefined();
    expect(pkg.dependencies?.["@apzhub/qep-applications"]).toBeUndefined();
  });
});

describe("AB-02.3-A observation authority runtime", () => {
  it("records observations for each valid scope without accepting a Baseline or facet", async () => {
    const { service, audit, events } = createRuntime();
    const version = await draft(service);
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });

    const itemObservation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Architecture pin ver_7 is registered.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [item.id],
      ruleId: "rule.item.registered",
    });
    expect(itemObservation.id.startsWith("ado_")).toBe(true);
    expect(itemObservation.evidence.pin?.revisionIdentity).toBe("ver_7");
    expect(itemObservation.provenance.kind).toBe("OBSERVED");

    const kindObservation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "kind_group",
      statement: "Architecture kind-group is represented.",
      cause: "heuristic",
      provenanceKind: "INFERRED",
      kindGroup: "architecture",
      classifierId: "classifier.kind.architecture",
    });
    expect(kindObservation.scope).toBe("kind_group");

    const setObservation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "set",
      statement: "The documentation set is the current collection.",
      cause: "human",
      provenanceKind: "USER-PROVIDED",
      documentationSetId: version.documentationSetId,
    });
    expect(setObservation.evidence.documentationSetId).toBe(version.documentationSetId);

    const facetObservation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "facet",
      statement: "Documentation facet remains unaccepted.",
      cause: "human",
      provenanceKind: "USER-PROVIDED",
      facet: "documentation",
    });
    expect(facetObservation.evidence.facet).toBe("documentation");

    const listed = await service.listObservations("tenant_a", "qapp-app1");
    expect(listed).toHaveLength(4);
    const reloaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(reloaded.status).toBe("draft");
    expect(reloaded.facets.documentation.authority).toBe("missing");
    expect(reloaded.acceptedAt).toBeUndefined();
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.observation_recorded" &&
          row.outcome === "succeeded" &&
          row.permission === "qep.baseline.draft",
      ),
    ).toBe(true);
    expect(
      events.events.some(
        (event) => event.key === APPLICATION_BASELINE_EVENT_KEYS.observationRecorded,
      ),
    ).toBe(true);
  });

  it("preserves pin identity, history, same-pin supersession, and new-pin independence", async () => {
    const { service, repository } = createRuntime();
    const firstItem = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_7"),
      actorId: "user_1",
    });
    const first = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Observed against pin ver_7.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [firstItem.id],
      ruleId: "rule.item.registered",
    });
    const replacement = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Same pin reassessment.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [firstItem.id],
      ruleId: "rule.item.registered",
      supersedesObservationId: first.id,
    });
    expect(replacement.supersedesObservationId).toBe(first.id);
    const historical = await service.getObservation("tenant_a", "qapp-app1", first.id);
    expect(historical.statement).toBe("Observed against pin ver_7.");
    expect(historical.evidence.pin?.revisionIdentity).toBe("ver_7");
    await expect(
      repository.saveObservation({
        ...historical,
        statement: "rewritten history",
      }),
    ).rejects.toThrow("application_baseline.observation.immutable");

    const laterItem = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_8"),
      actorId: "user_1",
    });
    await expect(
      service.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "item",
        statement: "Must not rewrite ver_7.",
        cause: "deterministic_rule",
        provenanceKind: "OBSERVED",
        itemIds: [laterItem.id],
        ruleId: "rule.item.registered",
        supersedesObservationId: first.id,
      }),
    ).rejects.toThrow("application_baseline.observation.supersession_pin_mismatch");
    const later = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Independent observation of pin ver_8.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [laterItem.id],
      ruleId: "rule.item.registered",
    });
    expect(later.evidence.pin?.revisionIdentity).toBe("ver_8");
    const stillFirst = await service.getObservation("tenant_a", "qapp-app1", first.id);
    expect(stillFirst.evidence.pin?.revisionIdentity).toBe("ver_7");
    expect(stillFirst.statement).toBe("Observed against pin ver_7.");
  });

  it("rejects HUMAN-ACCEPTED, extraction implication, and missing evidence", async () => {
    const { service } = createRuntime();
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    await expect(
      service.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "item",
        statement: "Must not pretend this was accepted.",
        cause: "deterministic_rule",
        provenanceKind: "HUMAN-ACCEPTED" as "OBSERVED",
        itemIds: [item.id],
        ruleId: "rule.item.registered",
      }),
    ).rejects.toThrow("application_baseline.observation.human_accepted_forbidden");
    await expect(
      service.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "item",
        statement: "Must not imply analysed content.",
        cause: "deterministic_rule",
        provenanceKind: "OBSERVED",
        itemIds: [item.id],
        ruleId: "rule.item.registered",
        extractionId: asDocumentationExtractionId("ade_not_available"),
      }),
    ).rejects.toThrow("application_baseline.extraction.not_found");
    await expect(
      service.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "item",
        statement: "Rule-caused observation without a rule.",
        cause: "deterministic_rule",
        provenanceKind: "OBSERVED",
        itemIds: [item.id],
      }),
    ).rejects.toThrow("application_baseline.observation.rule_required");
  });

  it("persists AI-PROPOSED provenance without running AI or establishing acceptance", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    const proposed = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "AI proposed that the architecture pin is incomplete.",
      cause: "ai_proposal",
      provenanceKind: "AI-PROPOSED",
      itemIds: [item.id],
      aiModel: "unrun-model",
      aiRunId: "run_not_executed",
    });
    expect(proposed.provenance.kind).toBe("AI-PROPOSED");
    expect(proposed.evidence.aiRunId).toBe("run_not_executed");
    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.facets.documentation.authority).not.toBe("accepted");
    expect(loaded.status).toBe("draft");
  });

  it("enforces AuthZ, tenant isolation, and rejected-observation audit", async () => {
    const reader = createRuntime(humanActor({ permissions: ["qep.baseline.read"] }));
    await expect(
      reader.service.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "kind_group",
        statement: "Reader must not write observations.",
        cause: "heuristic",
        provenanceKind: "INFERRED",
        kindGroup: "architecture",
        classifierId: "classifier.kind.architecture",
      }),
    ).rejects.toThrow("application_baseline.permission_required");

    const { service } = createRuntime();
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    const observation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Tenant-owned observation.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [item.id],
      ruleId: "rule.item.registered",
    });
    const foreign = createRuntime(
      humanActor({ tenantId: "tenant_b", actorId: "user_b" }),
    ).service;
    await expect(
      foreign.getObservation("tenant_a", "qapp-app1", observation.id),
    ).rejects.toThrow("application_baseline.tenant.isolated");
    expect(await service.listObservations("tenant_a", "qapp-other")).toEqual([]);

    const { service: failing, audit } = createRuntime();
    await expect(
      failing.recordObservation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        scope: "item",
        statement: "Missing pin subject.",
        cause: "deterministic_rule",
        provenanceKind: "OBSERVED",
        ruleId: "rule.item.registered",
      }),
    ).rejects.toThrow("application_baseline.observation.item_required");
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.observation_recorded" &&
          row.outcome === "rejected",
      ),
    ).toBe(true);
  });
});

describe("AB-02.3-B deterministic content understanding", () => {
  function utf8(value: string): Uint8Array {
    return new TextEncoder().encode(value);
  }

  function readerFor(
    loc: DocumentationLocator,
    mimeType: string,
    bytes: Uint8Array,
    displayFilename?: string,
  ) {
    if (loc.kind !== "platform_document") {
      throw new Error("test reader requires a platform document pin");
    }
    return createInMemoryPlatformDocumentContentReader(
      new Map([
        [
          pinnedDocumentContentKey(loc),
          { bytes, mimeType, ...(displayFilename ? { displayFilename } : {}) },
        ],
      ]),
    );
  }

  it("extracts text, Markdown, JSON and YAML as content_understood without accepting", async () => {
    const loc = locator("ver_text");
    const { service, events, audit } = createRuntime(humanActor(), {
      documentContent: readerFor(loc, "text/plain", utf8("hello world"), "notes.txt"),
    });
    const version = await draft(service);
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: loc,
      actorId: "user_1",
    });
    const extraction = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    expect(extraction.id.startsWith("ade_")).toBe(true);
    expect(extraction.understandingState).toBe("content_understood");
    expect(extraction.method).toBe("utf8_text");
    expect(extraction.artefact).toEqual({ kind: "text", text: "hello world" });
    expect(extraction.artefactDigest?.algorithm).toBe("sha256");
    expect(extraction.artefactDigest?.hex).toHaveLength(64);
    expect(extraction.pin.revisionIdentity).toBe("ver_text");
    expect(extraction.unavailabilityReason).toBeUndefined();
    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("draft");
    expect(loaded.facets.documentation.authority).toBe("missing");
    expect(await service.listObservations("tenant_a", "qapp-app1")).toEqual([]);
    expect(
      events.events.some(
        (event) => event.key === APPLICATION_BASELINE_EVENT_KEYS.extractionRecorded,
      ),
    ).toBe(true);
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.extraction_recorded" &&
          row.outcome === "succeeded" &&
          row.permission === "qep.baseline.draft",
      ),
    ).toBe(true);

    const markdownLoc = locator("ver_md");
    const markdownRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(markdownLoc, "text/markdown", utf8("# Title\n\nBody")),
    });
    const markdownItem = await markdownRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: markdownLoc,
      actorId: "user_1",
    });
    const markdown = await markdownRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: markdownItem.id,
    });
    expect(markdown.method).toBe("markdown");
    expect(markdown.understandingState).toBe("content_understood");

    const jsonLoc = locator("ver_json");
    const jsonRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(
        jsonLoc,
        "application/json",
        utf8('{"db":"postgres"}'),
      ),
    });
    const jsonItem = await jsonRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: jsonLoc,
      actorId: "user_1",
    });
    const json = await jsonRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: jsonItem.id,
    });
    expect(json.artefact).toEqual({ kind: "json", value: { db: "postgres" } });

    const yamlLoc = locator("ver_yaml");
    const yamlRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(
        yamlLoc,
        "application/yaml",
        utf8("db: postgres\nport: 5432\n"),
      ),
    });
    const yamlItem = await yamlRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: yamlLoc,
      actorId: "user_1",
    });
    const yaml = await yamlRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: yamlItem.id,
    });
    expect(yaml.artefact).toEqual({
      kind: "yaml",
      value: { db: "postgres", port: 5432 },
    });
  });

  it("records parse failure as an understanding limit, not as poor documentation", async () => {
    const loc = locator("ver_bad_json");
    const { service } = createRuntime(humanActor(), {
      documentContent: readerFor(loc, "application/json", utf8("{")),
    });
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: loc,
      actorId: "user_1",
    });
    const extraction = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    expect(extraction.understandingState).toBe("metadata_understood");
    expect(extraction.unavailabilityReason).toBe("parse_failed");
    expect(extraction.artefact).toBeUndefined();
    const still = await service.listItems("tenant_a", "qapp-app1");
    expect(still).toHaveLength(1);
    expect(still[0]?.authority).not.toBe("accepted");
    expect(still[0]?.condition).not.toBe("absent");
    expect(await service.listObservations("tenant_a", "qapp-app1")).toEqual([]);
    expect(await service.listConflicts("tenant_a", "qapp-app1")).toEqual([]);

    const yamlLoc = locator("ver_bad_yaml");
    const yamlRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(yamlLoc, "text/yaml", utf8("foo: [1,")),
    });
    const yamlItem = await yamlRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: yamlLoc,
      actorId: "user_1",
    });
    const yaml = await yamlRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: yamlItem.id,
    });
    expect(yaml.understandingState).toBe("metadata_understood");
    expect(yaml.unavailabilityReason).toBe("parse_failed");
  });

  it("reuses the same pin extraction and starts a new cycle for a later version", async () => {
    const loc = locator("ver_7");
    const { service, repository } = createRuntime(humanActor(), {
      documentContent: readerFor(loc, "text/plain", utf8("stable")),
    });
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: loc,
      actorId: "user_1",
    });
    const first = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    const again = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    expect(again.id).toBe(first.id);
    expect(await service.listExtractions("tenant_a", "qapp-app1")).toHaveLength(1);
    await expect(
      repository.saveExtraction({
        ...first,
        extractedAt: "2099-01-01T00:00:00.000Z",
      }),
    ).rejects.toThrow("application_baseline.extraction.immutable");

    const laterLoc = locator("ver_8");
    const laterRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(laterLoc, "text/plain", utf8("revised")),
    });
    const laterItem = await laterRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: laterLoc,
      actorId: "user_1",
    });
    const later = await laterRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: laterItem.id,
    });
    expect(later.pin.revisionIdentity).toBe("ver_8");
    expect(later.id).not.toBe(first.id);
    const historical = await service.getExtraction("tenant_a", "qapp-app1", first.id);
    expect(historical.pin.revisionIdentity).toBe("ver_7");
    expect(historical.artefact).toEqual({ kind: "text", text: "stable" });
  });

  it("keeps locator-only unfetched and images metadata-understood", async () => {
    const { service } = createRuntime();
    const locatorOnly = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: {
        kind: "external_reference",
        system: "confluence",
        reference: "https://docs.example.com/architecture",
      },
      actorId: "user_1",
    });
    const unfetched = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: locatorOnly.id,
    });
    expect(unfetched.understandingState).toBe("registered_not_content_understood");
    expect(unfetched.unavailabilityReason).toBe("locator_only");
    expect(unfetched.artefact).toBeUndefined();

    const imageLoc = locator("ver_png");
    const imageRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(
        imageLoc,
        "image/png",
        utf8("not-pixels"),
        "diagram.png",
      ),
    });
    const imageItem = await imageRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: imageLoc,
      actorId: "user_1",
    });
    const image = await imageRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: imageItem.id,
    });
    expect(image.understandingState).toBe("metadata_understood");
    expect(image.unavailabilityReason).toBe("extractor_unavailable");
    expect(image.displayFilename).toBe("diagram.png");
    expect(image.artefact).toBeUndefined();

    const htmlLoc = locator("ver_html");
    const htmlRuntime = createRuntime(humanActor(), {
      documentContent: readerFor(htmlLoc, "text/html", utf8("<p>hi</p>")),
    });
    const htmlItem = await htmlRuntime.service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: htmlLoc,
      actorId: "user_1",
    });
    const html = await htmlRuntime.service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: htmlItem.id,
    });
    expect(html.understandingState).toBe("metadata_understood");
    expect(html.unavailabilityReason).toBe("extractor_unavailable");
  });

  it("exposes ade_ for later C8 evidence without manufacturing observations", async () => {
    const loc = locator("ver_cite");
    const { service } = createRuntime(humanActor(), {
      documentContent: readerFor(loc, "text/plain", utf8("citable")),
    });
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: loc,
      actorId: "user_1",
    });
    const extraction = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    expect(await service.listObservations("tenant_a", "qapp-app1")).toEqual([]);
    const observation = await service.recordObservation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      scope: "item",
      statement: "Architecture pin is registered.",
      cause: "deterministic_rule",
      provenanceKind: "OBSERVED",
      itemIds: [item.id],
      ruleId: "rule.item.registered",
      extractionId: extraction.id,
    });
    expect(observation.evidence.extractionId).toBe(extraction.id);
    expect(observation.statement).not.toMatch(/complete|partial|poor|accepted/i);
  });

  it("enforces AuthZ, tenant isolation, and rejected-extraction audit", async () => {
    const reader = createRuntime(humanActor({ permissions: ["qep.baseline.read"] }));
    await expect(
      reader.service.understandDocumentationItem({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        itemId: asDocumentationItemId("adi_missing"),
      }),
    ).rejects.toThrow("application_baseline.permission_required");

    const { service } = createRuntime();
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    const extraction = await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: item.id,
    });
    expect(extraction.understandingState).toBe("metadata_understood");
    expect(extraction.unavailabilityReason).toBe("bytes_unavailable");
    const foreign = createRuntime(
      humanActor({ tenantId: "tenant_b", actorId: "user_b" }),
    ).service;
    await expect(
      foreign.getExtraction("tenant_a", "qapp-app1", extraction.id),
    ).rejects.toThrow("application_baseline.tenant.isolated");
    expect(await service.listExtractions("tenant_a", "qapp-other")).toEqual([]);

    const { service: failing, audit } = createRuntime();
    await expect(
      failing.understandDocumentationItem({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        itemId: item.id,
      }),
    ).rejects.toThrow("application_baseline.item.not_found");
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.extraction_recorded" &&
          row.outcome === "rejected",
      ),
    ).toBe(true);
  });
});

describe("AB-02.3-C deterministic documentation assessment", () => {
  function utf8(value: string): Uint8Array {
    return new TextEncoder().encode(value);
  }

  function loc(
    documentId: string,
    versionId: string,
    hex = "abc123",
  ): DocumentationLocator {
    return {
      kind: "platform_document",
      documentId: asDocumentId(documentId),
      versionId: asDocumentVersionId(versionId),
      integrity: { algorithm: "sha256", hex },
    };
  }

  function readerFor(
    entries: ReadonlyArray<{
      readonly locator: DocumentationLocator;
      readonly mimeType: string;
      readonly bytes: Uint8Array;
    }>,
  ) {
    return createInMemoryPlatformDocumentContentReader(
      new Map(
        entries.map((entry) => {
          if (entry.locator.kind !== "platform_document") {
            throw new Error("test reader requires a platform document pin");
          }
          return [
            pinnedDocumentContentKey(entry.locator),
            { bytes: entry.bytes, mimeType: entry.mimeType },
          ];
        }),
      ),
    );
  }

  async function pinToSet(
    service: ApplicationBaselineService,
    version: Awaited<ReturnType<ApplicationBaselineService["createDraftVersion"]>>,
    itemId: Awaited<ReturnType<ApplicationBaselineService["createItem"]>>["id"],
  ) {
    const set = await service.getSetForVersion("tenant_a", "qapp-app1", version.id);
    return service.addItemToSet("tenant_a", set.id, itemId, "user_1");
  }

  it("records scoped honest missingness without scores, invented requirements, or acceptance", async () => {
    const { service, events, audit } = createRuntime();
    const version = await draft(service);
    const assessed = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      kindGroup: "architecture",
    });
    expect(assessed.baselineStatus).toBe("draft");
    expect(assessed.documentationFacetAuthority).toBe("missing");
    expect(assessed.setCondition).toBe("absent");
    expect(assessed.documentationFacetCondition).toBe("absent");
    expect(assessed.observations.some((row) => row.scope === "set")).toBe(true);
    expect(assessed.observations.some((row) => row.scope === "facet")).toBe(true);
    expect(
      assessed.observations.some(
        (row) =>
          row.evidence.ruleId === ASSESSMENT_RULE_IDS.kindNotIdentified &&
          row.statement ===
            "No architecture documentation has been identified in the governed documentation set.",
      ),
    ).toBe(true);
    expect(
      assessed.observations.some((row) =>
        /must be created|required|BRD|SRS|score|percent/i.test(row.statement),
      ),
    ).toBe(false);
    expect(JSON.stringify(assessed)).not.toMatch(
      /completenessPercent|healthScore|qualityScore|trafficLight/,
    );
    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("draft");
    expect(loaded.facets.documentation.authority).toBe("missing");
    expect(loaded.facets.documentation.condition).toBe("absent");
    expect(
      events.events.some(
        (event) => event.key === APPLICATION_BASELINE_EVENT_KEYS.assessmentCompleted,
      ),
    ).toBe(true);
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.assessment_completed" &&
          row.outcome === "succeeded" &&
          row.permission === "qep.baseline.draft",
      ),
    ).toBe(true);

    const again = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      kindGroup: "architecture",
    });
    expect(again.observations.map((row) => row.id)).toEqual(
      assessed.observations.map((row) => row.id),
    );
    expect(again.reusedObservationIds).toEqual(
      assessed.observations.map((row) => row.id),
    );
  });

  it("assesses Item, kind-group, Set and facet scopes within understanding boundaries", async () => {
    const textLoc = loc("doc_text", "ver_text");
    const imageLoc = loc("doc_img", "ver_img");
    const unreadLoc = loc("doc_unread", "ver_unread");
    const { service } = createRuntime(humanActor(), {
      documentContent: readerFor([
        { locator: textLoc, mimeType: "text/plain", bytes: utf8("hello") },
        { locator: imageLoc, mimeType: "image/png", bytes: utf8("pixels") },
      ]),
    });
    const version = await draft(service);
    const textItem = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: textLoc,
      actorId: "user_1",
    });
    const imageItem = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: imageLoc,
      actorId: "user_1",
    });
    const unreadItem = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: unreadLoc,
      actorId: "user_1",
    });
    const locatorOnly = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: {
        kind: "external_reference",
        system: "confluence",
        reference: "https://docs.example.com/architecture",
      },
      actorId: "user_1",
    });
    await pinToSet(service, version, textItem.id);
    await pinToSet(service, version, imageItem.id);
    await pinToSet(service, version, unreadItem.id);
    await pinToSet(service, version, locatorOnly.id);
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: textItem.id,
    });
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: imageItem.id,
    });
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: locatorOnly.id,
    });

    const assessed = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      kindGroup: "test_plan",
    });
    expect(assessed.setCondition).toBeUndefined();
    expect(
      assessed.observations.some(
        (row) => row.evidence.ruleId === ASSESSMENT_RULE_IDS.kindIdentified,
      ),
    ).toBe(true);
    expect(
      assessed.observations.some(
        (row) =>
          row.evidence.ruleId === ASSESSMENT_RULE_IDS.kindNotIdentified &&
          row.statement ===
            "No test_plan documentation has been identified in the governed documentation set.",
      ),
    ).toBe(true);
    expect(
      assessed.observations.find((row) => row.evidence.itemIds?.[0] === unreadItem.id)
        ?.evidence.ruleId,
    ).toBe(ASSESSMENT_RULE_IDS.itemUnderstandingNotEstablished);
    expect(
      assessed.observations.find((row) => row.evidence.itemIds?.[0] === locatorOnly.id)
        ?.evidence.ruleId,
    ).toBe(ASSESSMENT_RULE_IDS.itemRegisteredNotUnderstood);
    expect(
      assessed.observations.find((row) => row.evidence.itemIds?.[0] === imageItem.id)
        ?.evidence.ruleId,
    ).toBe(ASSESSMENT_RULE_IDS.itemMetadataUnderstood);
    const content = assessed.observations.find(
      (row) => row.evidence.itemIds?.[0] === textItem.id,
    );
    expect(content?.evidence.ruleId).toBe(ASSESSMENT_RULE_IDS.itemContentUnderstood);
    expect(content?.evidence.extractionId).toBeTruthy();
    expect(content?.statement).toMatch(/does not mean the content is correct/);
    expect(content?.evidence.pin?.revisionIdentity).toBe("ver_text");
    expect(assessed.observations.every((row) => row.evidence.ruleId)).toBe(true);
    expect(
      assessed.observations
        .filter((row) => row.scope === "item")
        .every((row) => Boolean(row.evidence.pin)),
    ).toBe(true);
  });

  it("keeps C10 pin history, supersedes on the same pin, and does not treat extra pins as outdated", async () => {
    const v7 = loc("doc_architecture", "ver_7", "aaa");
    const v8 = loc("doc_architecture", "ver_8", "bbb");
    const { service } = createRuntime(humanActor(), {
      documentContent: readerFor([
        { locator: v7, mimeType: "text/plain", bytes: utf8("stable") },
        { locator: v8, mimeType: "text/plain", bytes: utf8("revised") },
      ]),
    });
    const version = await draft(service);
    const itemV7 = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: v7,
      actorId: "user_1",
    });
    await pinToSet(service, version, itemV7.id);
    const first = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const unread = first.observations.find(
      (row) => row.evidence.itemIds?.[0] === itemV7.id,
    );
    expect(unread?.evidence.ruleId).toBe(
      ASSESSMENT_RULE_IDS.itemUnderstandingNotEstablished,
    );
    expect(unread?.evidence.pin?.revisionIdentity).toBe("ver_7");

    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: itemV7.id,
    });
    const second = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const understood = second.observations.find(
      (row) => row.evidence.itemIds?.[0] === itemV7.id && row.scope === "item",
    );
    expect(understood?.evidence.ruleId).toBe(ASSESSMENT_RULE_IDS.itemContentUnderstood);
    expect(understood?.supersedesObservationId).toBe(unread?.id);
    const historical = await service.getObservation(
      "tenant_a",
      "qapp-app1",
      unread!.id,
    );
    expect(historical.statement).toBe(unread?.statement);
    expect(historical.evidence.pin?.revisionIdentity).toBe("ver_7");

    const itemV8 = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: v8,
      actorId: "user_1",
    });
    await pinToSet(service, version, itemV8.id);
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: itemV8.id,
    });
    const third = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    expect(
      third.observations.some(
        (row) => row.evidence.ruleId === ASSESSMENT_RULE_IDS.multiplePinsSameDocument,
      ),
    ).toBe(true);
    expect(third.setCondition).toBeUndefined();
    expect(third.documentationFacetCondition).not.toBe("outdated");
    const stillV7 = await service.getObservation(
      "tenant_a",
      "qapp-app1",
      historical.id,
    );
    expect(stillV7.evidence.pin?.revisionIdentity).toBe("ver_7");
  });

  it("records extracted-literal conflicts without choosing a winner and preserves accepted-but-partial", async () => {
    const leftLoc = loc("doc_left", "ver_left", "111");
    const rightLoc = loc("doc_right", "ver_right", "222");
    const { service } = createRuntime(humanActor(), {
      documentContent: readerFor([
        {
          locator: leftLoc,
          mimeType: "application/json",
          bytes: utf8('{"db":"postgres"}'),
        },
        {
          locator: rightLoc,
          mimeType: "application/json",
          bytes: utf8('{"db":"mysql"}'),
        },
      ]),
    });
    const version = await draft(service);
    await service.setFacetCondition({
      tenantId: "tenant_a",
      baselineVersionId: version.id,
      facet: "documentation",
      condition: "partial",
      actorId: "user_1",
    });
    const left = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: leftLoc,
      actorId: "user_1",
    });
    const right = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: rightLoc,
      actorId: "user_1",
    });
    await pinToSet(service, version, left.id);
    await pinToSet(service, version, right.id);
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: left.id,
    });
    await service.understandDocumentationItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      itemId: right.id,
    });
    await service.recordHumanAcceptanceOfDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Assessment remains after named-facet Documentation accept.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    const assessed = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      baselineVersionId: version.id,
    });
    expect(assessed.baselineStatus).toBe("accepted");
    expect(assessed.documentationFacetAuthority).toBe("accepted");
    expect(assessed.documentationFacetCondition).toBe("partial");
    expect(assessed.conflicts).toHaveLength(1);
    expect(assessed.conflicts[0]?.id.startsWith("adc_")).toBe(true);
    expect(assessed.conflicts[0]?.assessment).toMatch(
      /does not decide which document is correct/,
    );
    expect(assessed.conflicts[0]?.assessment).not.toMatch(
      /\bpostgres\b is correct|winner/i,
    );
    const conflictObs = assessed.observations.find(
      (row) => row.evidence.ruleId === ASSESSMENT_RULE_IDS.extractedLiteralConflict,
    );
    expect(conflictObs?.evidence.conflictId).toBe(assessed.conflicts[0]?.id);
    expect(conflictObs?.statement).toMatch(/does not choose a winner/);
    const accepted = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(accepted.status).toBe("accepted");
    expect(accepted.facets.documentation.authority).toBe("accepted");
    expect(accepted.facets.documentation.condition).toBe("partial");

    const again = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      baselineVersionId: version.id,
    });
    expect(again.conflicts[0]?.id).toBe(assessed.conflicts[0]?.id);
    expect(again.reusedObservationIds).toContain(conflictObs?.id);
  });

  it("identifies duplicate integrity without manufacturing a Set condition", async () => {
    const firstLoc = loc("doc_one", "ver_one", "samehash");
    const secondLoc = loc("doc_two", "ver_two", "samehash");
    const { service } = createRuntime();
    const version = await draft(service);
    const first = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: firstLoc,
      actorId: "user_1",
    });
    const second = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: secondLoc,
      actorId: "user_1",
    });
    await pinToSet(service, version, first.id);
    await pinToSet(service, version, second.id);
    const assessed = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    expect(
      assessed.observations.some(
        (row) => row.evidence.ruleId === ASSESSMENT_RULE_IDS.duplicateIntegrity,
      ),
    ).toBe(true);
    expect(assessed.setCondition).toBeUndefined();
    const set = await service.getSetForVersion("tenant_a", "qapp-app1", version.id);
    expect(set.condition).toBeUndefined();
    expect(assessed.documentationFacetAuthority).not.toBe("accepted");
  });

  it("enforces AuthZ, tenant and Application isolation, and rejected assessment audit", async () => {
    const reader = createRuntime(humanActor({ permissions: ["qep.baseline.read"] }));
    await expect(
      reader.service.assessDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.permission_required");

    const { service, audit } = createRuntime();
    await draft(service);
    const assessed = await service.assessDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const foreign = createRuntime(
      humanActor({ tenantId: "tenant_b", actorId: "user_b" }),
    ).service;
    await expect(
      foreign.getDocumentationAssessment("tenant_a", "qapp-app1"),
    ).rejects.toThrow("application_baseline.tenant.isolated");
    await expect(
      service.getDocumentationAssessment("tenant_a", "qapp-other"),
    ).rejects.toThrow("application_baseline.version.not_found");
    expect(assessed.observations.length).toBeGreaterThan(0);
    expect(
      (
        await service.getDocumentationAssessment("tenant_a", "qapp-app1")
      ).observations.some((row) => row.evidence.ruleId?.startsWith("rule.assessment.")),
    ).toBe(true);

    await expect(
      service.assessDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        baselineVersionId: asApplicationBaselineVersionId("abl_missingversion"),
      }),
    ).rejects.toThrow("application_baseline.version.not_found");
    expect(
      audit.records.some(
        (row) =>
          row.action === "application_baseline.assessment_completed" &&
          row.outcome === "rejected",
      ),
    ).toBe(true);
  });
});

describe("AB-03-I-A Intent statement", () => {
  it("stores, amends, and clears Intent without accepting or touching other facets", async () => {
    const { service, events } = createRuntime();
    const version = await draft(service);
    expect(version.facets.intent.authority).toBe("missing");
    expect(version.facets.intent.statement).toBeUndefined();
    expect(version.facets.documentation.authority).toBe("missing");

    const written = await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "  Deliver a quality workspace.  ",
    });
    expect(written.status).toBe("draft");
    expect(written.facets.intent.authority).toBe("known");
    expect(written.facets.intent.statement?.text).toBe("Deliver a quality workspace.");
    expect(
      written.facets.intent.statement?.provenance.some(
        (row) => row.kind === "USER-PROVIDED",
      ),
    ).toBe(true);
    expect(written.facets.intent.authority).not.toBe("accepted");
    expect(written.facets.documentation.authority).toBe("missing");
    expect(written.facets.source_context.authority).toBe("missing");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_baseline.facet_recorded",
    );

    const read = await service.getIntent("tenant_a", "qapp-app1", version.id);
    expect(read.statement?.text).toBe("Deliver a quality workspace.");
    expect(read).not.toHaveProperty("description");
    expect(read).not.toHaveProperty("applicationDescription");

    const amended = await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Deliver a governed quality workspace.",
    });
    expect(amended.facets.intent.statement?.text).toBe(
      "Deliver a governed quality workspace.",
    );
    expect(amended.facets.intent.statement?.provenance).toHaveLength(2);

    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: version.id,
        facet: "intent",
        authority: "known",
        actorId: "user_1",
      }),
    ).resolves.toMatchObject({ facets: { intent: { authority: "known" } } });

    const cleared = await service.clearIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
    });
    expect(cleared.facets.intent.authority).toBe("missing");
    expect(cleared.facets.intent.statement).toBeUndefined();
  });

  it("forbids Intent known without a statement and does not copy description unless asked", async () => {
    let description = "Application catalogue blurb";
    const { service } = createRuntime(humanActor(), {
      applications: {
        exists: async () => true,
        readDescription: async () => description,
      },
    });
    const version = await draft(service);
    expect(version.facets.intent.statement).toBeUndefined();

    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: version.id,
        facet: "intent",
        authority: "known",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.intent.statement_required");

    const copied = await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      source: "application_description",
    });
    expect(copied.facets.intent.statement?.text).toBe("Application catalogue blurb");
    expect(
      copied.facets.intent.statement?.provenance.some(
        (row) =>
          row.kind === "IMPORTED" &&
          row.note === "sourced_from_application_description",
      ),
    ).toBe(true);

    description = "Later catalogue edit";
    const reread = await service.getIntent("tenant_a", "qapp-app1", version.id);
    expect(reread.statement?.text).toBe("Application catalogue blurb");
  });

  it("fails closed on empty description copy, empty text, frozen versions, and AI authors", async () => {
    const emptyDescription = createRuntime(humanActor(), {
      applications: {
        exists: async () => true,
        readDescription: async () => "   ",
      },
    });
    const emptyDraft = await draft(emptyDescription.service);
    await expect(
      emptyDescription.service.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: emptyDraft.id,
        actorId: "user_1",
        source: "application_description",
      }),
    ).rejects.toThrow("application_baseline.intent.description_empty");

    const { service } = createRuntime();
    const version = await draft(service);
    await expect(
      service.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        text: "   ",
      }),
    ).rejects.toThrow("application_baseline.intent.statement_empty");
    await expect(
      service.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        text: "x".repeat(32_001),
      }),
    ).rejects.toThrow("application_baseline.intent.statement_too_large");

    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Ship the workspace.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    await expect(
      service.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        text: "Must not rewrite accepted Intent.",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");

    const repository = createInMemoryApplicationBaselineRepository();
    const human = createApplicationBaselineService({
      repository,
      actor: humanActor(),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    const draftVersion = await human.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const ai = createApplicationBaselineService({
      repository,
      actor: {
        tenantId: "tenant_a",
        actorId: "ai_1",
        actorKind: "ai",
        permissions: [...HUMAN_PERMISSIONS],
      },
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    await expect(
      ai.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: draftVersion.id,
        actorId: "ai_1",
        text: "AI must not author Intent.",
      }),
    ).rejects.toThrow("application_baseline.intent.ai_cannot_author");
  });

  it("fails closed the retired all-five recordHumanAcceptance path", async () => {
    const { service, events } = createRuntime();
    const version = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Intent for all-five accept.",
    });
    await expect(
      service.recordHumanAcceptance({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.human_acceptance.retired");
    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("draft");
    expect(loaded.facets.intent.authority).toBe("known");
    expect(loaded.facets.documentation.authority).toBe("missing");
    expect(loaded.facets.source_context.authority).toBe("missing");
    expect(loaded.facets.environments.authority).toBe("missing");
    expect(loaded.facets.quality_context.authority).toBe("missing");
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_baseline.human_accepted",
    );
  });

  it("accepts Intent only without manufacturing other-facet acceptance or completeness", async () => {
    const { service, events, audit } = createRuntime(humanActor(), {
      environments: createInMemoryEnvironmentContextLookup([
        {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          applicationEnvironmentId: "qappe_staging",
          category: "staging",
        },
      ]),
    });
    const version = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Ship a governed quality workspace.",
    });
    const known = await service.bindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_staging",
    });
    const priorIntentProvenance = known.facets.intent.provenance;
    const otherFacetsBefore = {
      documentation: known.facets.documentation,
      source_context: known.facets.source_context,
      environments: known.facets.environments,
      quality_context: known.facets.quality_context,
    };
    expect(known.facets.environments.authority).toBe("known");

    const accepted = await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    expect(accepted.acceptedBy).toBe("user_1");
    expect(accepted.acceptedFacetIds).toEqual(["intent"]);
    expect(accepted.overallPositionEligible).toBe(true);

    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("accepted");
    expect(loaded.current).toBe(true);
    expect(loaded.facets.intent.authority).toBe("accepted");
    expect(loaded.facets.intent.statement?.text).toBe(
      "Ship a governed quality workspace.",
    );
    expect(loaded.facets.intent.provenance).toEqual(
      expect.arrayContaining([...priorIntentProvenance]),
    );
    expect(
      loaded.facets.intent.provenance.some((row) => row.kind === "USER-PROVIDED"),
    ).toBe(true);
    expect(
      loaded.facets.intent.provenance.some((row) => row.kind === "HUMAN-ACCEPTED"),
    ).toBe(true);
    expect(
      loaded.facets.intent.statement?.provenance.some(
        (row) => row.kind === "HUMAN-ACCEPTED",
      ),
    ).toBe(true);
    expect(loaded.facets.documentation).toEqual(otherFacetsBefore.documentation);
    expect(loaded.facets.source_context).toEqual(otherFacetsBefore.source_context);
    expect(loaded.facets.environments).toEqual(otherFacetsBefore.environments);
    expect(loaded.facets.quality_context).toEqual(otherFacetsBefore.quality_context);
    expect(loaded.facets.documentation.authority).toBe("missing");
    expect(loaded.facets.source_context.authority).toBe("missing");
    expect(loaded.facets.environments.authority).toBe("known");
    expect(loaded.facets.quality_context.authority).toBe("missing");
    expect(loaded).not.toHaveProperty("completenessPercent");
    expect(loaded).not.toHaveProperty("complete");
    expect(JSON.stringify(loaded)).not.toMatch(/Baseline complete|baseline complete/i);

    const eventKeys = events.events.map((row) => row.key);
    expect(eventKeys).toContain("qep.application_intent.accepted");
    expect(eventKeys).not.toContain("qep.application_baseline.human_accepted");
    const intentAccepted = events.events.find(
      (row) => row.key === "qep.application_intent.accepted",
    );
    expect(intentAccepted?.payload.acceptedFacetIds).toEqual(["intent"]);
    expect(intentAccepted?.payload.overallPositionEligible).toBe(true);
    expect(
      audit.records.some(
        (row) => row.action === "application_baseline.intent_accepted",
      ),
    ).toBe(true);
    expect(
      audit.records.some((row) => row.action === "application_baseline.human_accepted"),
    ).toBe(false);

    await expect(
      service.putIntentStatement({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        text: "Must not rewrite accepted Intent.",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
    await expect(
      service.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
  });

  it("fails closed for empty Intent, missing accept permission, and non-human actors", async () => {
    const missingAccept = createRuntime(
      humanActor({ permissions: ["qep.baseline.read", "qep.baseline.draft"] }),
    );
    const emptyDraft = await draft(missingAccept.service);
    await expect(
      missingAccept.service.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: emptyDraft.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.accepted.permission_required");

    const { service } = createRuntime();
    const version = await draft(service);
    await expect(
      service.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.intent.statement_required");

    const repository = createInMemoryApplicationBaselineRepository();
    const human = createApplicationBaselineService({
      repository,
      actor: humanActor(),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    const draftVersion = await human.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    await human.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: draftVersion.id,
      actorId: "user_1",
      text: "Human-authored Intent.",
    });
    const ai = createApplicationBaselineService({
      repository,
      actor: humanActor({ actorId: "ai_1", actorKind: "ai" }),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    await expect(
      ai.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: draftVersion.id,
        actorId: "ai_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.accepted.human_only");
  });

  it("supersedes a previous current version without rewriting its history", async () => {
    const { service, events } = createRuntime();
    const first = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.id,
      actorId: "user_1",
      text: "First Intent.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.id,
      actorId: "user_1",
      actorKind: "human",
    });
    const firstAccepted = await service.getVersion("tenant_a", "qapp-app1", first.id);
    const firstSnapshot = JSON.parse(JSON.stringify(firstAccepted.facets));

    const successor = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: successor.id,
      actorId: "user_1",
      text: "Successor Intent.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: successor.id,
      actorId: "user_1",
      actorKind: "human",
    });

    const previous = await service.getVersion("tenant_a", "qapp-app1", first.id);
    expect(previous.status).toBe("superseded");
    expect(previous.current).toBe(false);
    expect(previous.facets).toEqual(firstSnapshot);
    expect(previous.facets.intent.statement?.text).toBe("First Intent.");

    const current = await service.getCurrentVersion("tenant_a", "qapp-app1");
    expect(current?.id).toBe(successor.id);
    expect(current?.status).toBe("accepted");
    expect(current?.current).toBe(true);
    expect(current?.facets.intent.statement?.text).toBe("Successor Intent.");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_baseline.superseded",
    );
  });

  it("keeps tenant isolation on Intent acceptance", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Isolated Intent.",
    });
    const foreign = createRuntime(
      humanActor({ tenantId: "tenant_b", actorId: "user_b" }),
    ).service;
    await expect(
      foreign.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_b",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.tenant.isolated");
    await expect(
      service.recordHumanAcceptanceOfIntent({
        tenantId: "tenant_a",
        applicationId: "qapp-other",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.application.isolated");
  });

  it("accepts Documentation only on a draft with pinned members and does not freeze the version", async () => {
    const { service, events, audit } = createRuntime();
    const version = await draft(service);
    await expect(
      service.recordHumanAcceptanceOfDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.documentation.members_required");

    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    const set = await service.addItemToSet(
      "tenant_a",
      version.documentationSetId!,
      item.id,
      "user_1",
    );
    const pinBefore = set.members[0]?.pin;
    await service.setFacetCondition({
      tenantId: "tenant_a",
      baselineVersionId: version.id,
      facet: "documentation",
      condition: "partial",
      actorId: "user_1",
    });
    const prior = await service.getVersion("tenant_a", "qapp-app1", version.id);
    const otherFacetsBefore = {
      intent: prior.facets.intent,
      source_context: prior.facets.source_context,
      environments: prior.facets.environments,
      quality_context: prior.facets.quality_context,
    };

    const accepted = await service.recordHumanAcceptanceOfDocumentation({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    expect(accepted.acceptedFacetIds).toEqual(["documentation"]);
    expect(accepted.overallPositionEligible).toBe(false);

    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("draft");
    expect(loaded.current).toBe(false);
    expect(loaded.acceptedAt).toBeUndefined();
    expect(loaded.facets.documentation.authority).toBe("accepted");
    expect(loaded.facets.documentation.condition).toBe("partial");
    expect(
      loaded.facets.documentation.provenance.some(
        (row) => row.kind === "HUMAN-ACCEPTED",
      ),
    ).toBe(true);
    expect(loaded.facets.intent).toEqual(otherFacetsBefore.intent);
    expect(loaded.facets.source_context).toEqual(otherFacetsBefore.source_context);
    expect(loaded.facets.environments).toEqual(otherFacetsBefore.environments);
    expect(loaded.facets.quality_context).toEqual(otherFacetsBefore.quality_context);
    const members = await service.getSetForVersion("tenant_a", "qapp-app1", version.id);
    expect(members.members[0]?.pin).toEqual(pinBefore);

    const eventKeys = events.events.map((row) => row.key);
    expect(eventKeys).toContain("qep.application_documentation.accepted");
    expect(eventKeys).not.toContain("qep.application_baseline.human_accepted");
    expect(eventKeys).not.toContain("qep.application_intent.accepted");
    expect(
      audit.records.some(
        (row) => row.action === "application_baseline.documentation_accepted",
      ),
    ).toBe(true);

    await expect(
      service.recordHumanAcceptanceOfDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.documentation.already_accepted");

    const other = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator("ver_9"),
      actorId: "user_1",
    });
    await expect(
      service.addItemToSet("tenant_a", version.documentationSetId!, other.id, "user_1"),
    ).rejects.toThrow("application_baseline.facet.accepted_immutable");
  });

  it("accepts Quality Context only on bound objects and does not freeze or refresh pins", async () => {
    const { service, events } = createRuntime(humanActor(), {
      qualityContext: createInMemoryQualityContextLookup([
        {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          kind: "defect",
          objectId: "def-1",
          pinIdentity: "rev-9",
        },
      ]),
    });
    const version = await draft(service);
    await expect(
      service.recordHumanAcceptanceOfQualityContext({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.quality_context.objects_required");

    const bound = await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "defect",
      objectId: "def-1",
    });
    const pinBefore = bound.facets.quality_context.objects[0]?.pin;
    expect(pinBefore?.identity).toBe("rev-9");

    const accepted = await service.recordHumanAcceptanceOfQualityContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    expect(accepted.acceptedFacetIds).toEqual(["quality_context"]);
    expect(accepted.overallPositionEligible).toBe(false);

    const loaded = await service.getVersion("tenant_a", "qapp-app1", version.id);
    expect(loaded.status).toBe("draft");
    expect(loaded.facets.quality_context.authority).toBe("accepted");
    expect(loaded.facets.quality_context.objects[0]?.pin).toEqual(pinBefore);
    expect(loaded.facets.documentation.authority).toBe("missing");
    expect(loaded.facets.intent.authority).toBe("missing");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_quality_context.accepted",
    );
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_baseline.human_accepted",
    );
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_intent.accepted",
    );

    await expect(
      service.bindQualityContextObject({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        kind: "defect",
        objectId: "def-1",
      }),
    ).rejects.toThrow("application_baseline.facet.accepted_immutable");
    await expect(
      service.unbindQualityContextObject({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        kind: "defect",
        objectId: "def-1",
      }),
    ).rejects.toThrow("application_baseline.facet.accepted_immutable");
  });

  it("refuses Documentation and Quality Context accept on a frozen Intent-B version", async () => {
    const { service } = createRuntime(humanActor(), {
      qualityContext: createInMemoryQualityContextLookup([
        {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          kind: "defect",
          objectId: "def-1",
        },
      ]),
    });
    const version = await draft(service);
    const item = await service.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    await service.addItemToSet(
      "tenant_a",
      version.documentationSetId!,
      item.id,
      "user_1",
    );
    await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "defect",
      objectId: "def-1",
    });
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Intent first freezes the version.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    await expect(
      service.recordHumanAcceptanceOfDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
    await expect(
      service.recordHumanAcceptanceOfQualityContext({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
  });

  it("keeps AI from named-facet acceptance", async () => {
    const repository = createInMemoryApplicationBaselineRepository();
    const human = createApplicationBaselineService({
      repository,
      actor: humanActor(),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    const version = await human.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
    });
    const item = await human.createItem({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      kind: "architecture",
      locator: locator(),
      actorId: "user_1",
    });
    await human.addItemToSet(
      "tenant_a",
      version.documentationSetId!,
      item.id,
      "user_1",
    );
    const ai = createApplicationBaselineService({
      repository,
      actor: humanActor({ actorId: "ai_1", actorKind: "ai" }),
      audit: createInMemoryBaselineAudit(),
      applications: { exists: async () => true },
    });
    await expect(
      ai.recordHumanAcceptanceOfDocumentation({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "ai_1",
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.accepted.human_only");
  });
});
