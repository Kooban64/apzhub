import { describe, expect, it } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createInMemoryQualityContextLookup,
  type ApplicationBaselineService,
  type BaselineActorContext,
  type QualityContextObjectLookup,
} from "../index";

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

function createRuntime(
  actor: BaselineActorContext = humanActor(),
  qualityContext?: QualityContextObjectLookup,
) {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const events = createInMemoryBaselineEvents();
  const service = createApplicationBaselineService({
    repository,
    actor,
    audit,
    events,
    applications: { exists: async () => true },
    ...(qualityContext ? { qualityContext } : {}),
  });
  return { service, repository, audit, events };
}

async function draft(service: ApplicationBaselineService) {
  return service.createDraftVersion({
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    actorId: "user_1",
  });
}

describe("QC-A Quality Context bind", () => {
  it("binds a resolved object as known with a pin and never accepted", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "requirement_baseline",
        objectId: "rbl_alpha",
        pinIdentity: "sha256:abc",
      },
    ]);
    const { service, events } = createRuntime(humanActor(), lookup);
    const version = await draft(service);

    const bound = await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "requirement_baseline",
      objectId: "rbl_alpha",
    });

    expect(bound.facets.quality_context.authority).toBe("known");
    expect(bound.facets.quality_context.objects).toHaveLength(1);
    expect(bound.facets.quality_context.objects[0]).toMatchObject({
      kind: "requirement_baseline",
      objectId: "rbl_alpha",
      pin: { identity: "sha256:abc" },
    });
    expect(bound.facets.quality_context.objects[0]?.pin?.pinnedAt).toBeTruthy();
    expect(JSON.stringify(bound.facets.quality_context)).not.toContain("title");
    expect(bound.facets.intent.authority).toBe("missing");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_baseline.facet_recorded",
    );

    const loaded = await service.getQualityContext("tenant_a", "qapp-app1", version.id);
    expect(loaded.authority).toBe("known");
    expect(loaded.objects[0]?.objectId).toBe("rbl_alpha");
  });

  it("omits pin when the SoR has no version identity", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "defect",
        objectId: "def-1",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    const bound = await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "defect",
      objectId: "def-1",
    });
    expect(bound.facets.quality_context.objects[0]?.pin).toBeUndefined();
  });

  it("replaces the pin on re-bind of the same identity", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "quality_gate",
        objectId: "qg_1",
        pinIdentity: "2",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "quality_gate",
      objectId: "qg_1",
    });
    const rebound = await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "quality_gate",
      objectId: "qg_1",
    });
    expect(rebound.facets.quality_context.objects).toHaveLength(1);
    expect(rebound.facets.quality_context.objects[0]?.pin?.identity).toBe("2");
  });

  it("unbinds the last object back to missing", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "test_plan",
        objectId: "tpl_1",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "test_plan",
      objectId: "tpl_1",
    });
    const cleared = await service.unbindQualityContextObject({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      kind: "test_plan",
      objectId: "tpl_1",
    });
    expect(cleared.facets.quality_context.authority).toBe("missing");
    expect(cleared.facets.quality_context.objects).toEqual([]);
  });

  it("refuses unknown kinds, missing objects, and unassociated objects", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app2",
        kind: "evidence",
        objectId: "ev_other",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    const bind = {
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
    } as const;

    await expect(
      service.bindQualityContextObject({
        ...bind,
        kind: "coverage_metric",
        objectId: "x",
      }),
    ).rejects.toThrow("application_baseline.quality_context.kind_invalid");
    await expect(
      service.bindQualityContextObject({
        ...bind,
        kind: "evidence",
        objectId: "missing",
      }),
    ).rejects.toThrow("application_baseline.quality_context.not_found");
    await expect(
      service.bindQualityContextObject({
        ...bind,
        kind: "evidence",
        objectId: "ev_other",
      }),
    ).rejects.toThrow("application_baseline.quality_context.not_associated");
  });

  it("refuses bind without a lookup port", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    await expect(
      service.bindQualityContextObject({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        kind: "defect",
        objectId: "def-1",
      }),
    ).rejects.toThrow("application_baseline.quality_context.lookup_required");
  });

  it("refuses AI bind and empty known Quality Context", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "defect",
        objectId: "def-1",
      },
    ]);
    const ai = createRuntime(humanActor({ actorKind: "ai", actorId: "ai_1" }), lookup);
    const version = await ai.service.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "ai_1",
    });
    await expect(
      ai.service.bindQualityContextObject({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "ai_1",
        kind: "defect",
        objectId: "def-1",
      }),
    ).rejects.toThrow("application_baseline.quality_context.ai_cannot_bind");

    const { service } = createRuntime(humanActor(), lookup);
    const humanVersion = await draft(service);
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "quality_context",
        authority: "known",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.quality_context.objects_required");
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "quality_context",
        authority: "provisional",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.quality_context.objects_required");
  });

  it("does not bind on an accepted version", async () => {
    const lookup = createInMemoryQualityContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        kind: "defect",
        objectId: "def-1",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      text: "Ship a governed quality workspace.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      actorKind: "human",
    });
    await expect(
      service.bindQualityContextObject({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        kind: "defect",
        objectId: "def-1",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
  });
});
