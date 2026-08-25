import { describe, expect, it } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createInMemorySourceContextLookup,
  isHonestRevisionIdentity,
  type ApplicationBaselineService,
  type BaselineActorContext,
  type SourceContextRepositoryLookup,
} from "../index";

const HUMAN_PERMISSIONS = [
  "qep.baseline.read",
  "qep.baseline.draft",
  "qep.baseline.accept",
] as const;

const HONEST_SHA = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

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
  sourceContext?: SourceContextRepositoryLookup,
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
    ...(sourceContext ? { sourceContext } : {}),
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

describe("AB-04-A Source Identity Bind", () => {
  it("treats only git SHAs as honest revision pins", () => {
    expect(isHonestRevisionIdentity(HONEST_SHA)).toBe(true);
    expect(isHonestRevisionIdentity("deadbeef")).toBe(true);
    expect(isHonestRevisionIdentity("main")).toBe(false);
    expect(isHonestRevisionIdentity("HEAD")).toBe(false);
    expect(isHonestRevisionIdentity("offline-main")).toBe(false);
    expect(isHonestRevisionIdentity("")).toBe(false);
  });

  it("binds a linked repository as known with an honest pin and never accepted", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scmRepositoryId: "scm_alpha",
        applicationRepositoryId: "qappr_alpha",
        pinIdentity: HONEST_SHA,
      },
    ]);
    const { service, events } = createRuntime(humanActor(), lookup);
    const version = await draft(service);

    const bound = await service.bindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_alpha",
    });

    expect(bound.status).toBe("draft");
    expect(bound.facets.source_context.authority).toBe("known");
    expect(bound.facets.source_context.authority).not.toBe("accepted");
    expect(bound.facets.source_context.repositories).toHaveLength(1);
    expect(bound.facets.source_context.repositories[0]).toMatchObject({
      scmRepositoryId: "scm_alpha",
      applicationRepositoryId: "qappr_alpha",
      pin: { identity: HONEST_SHA },
    });
    expect(bound.facets.source_context.repositories[0]?.pin?.pinnedAt).toBeTruthy();
    expect(bound.facets.intent.authority).toBe("missing");
    expect(bound.facets.quality_context.authority).toBe("missing");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_baseline.facet_recorded",
    );
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_baseline.human_accepted",
    );

    const loaded = await service.getSourceContext("tenant_a", "qapp-app1", version.id);
    expect(loaded.authority).toBe("known");
    expect(loaded.repositories[0]?.scmRepositoryId).toBe("scm_alpha");
  });

  it("omits pin when no honest revision exists, including defaultBranch names", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scmRepositoryId: "scm_unpinned",
        pinIdentity: "main",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    const bound = await service.bindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_unpinned",
    });
    expect(bound.facets.source_context.authority).toBe("known");
    expect(bound.facets.source_context.repositories[0]?.pin).toBeUndefined();
    expect(JSON.stringify(bound.facets.source_context)).not.toContain("main");
  });

  it("does not live-follow HEAD on get; re-bind may refresh the pin", async () => {
    let pinIdentity = HONEST_SHA;
    const lookup: SourceContextRepositoryLookup = {
      async resolve() {
        return {
          status: "resolved",
          scmRepositoryId: "scm_alpha",
          pinIdentity,
        };
      },
    };
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_alpha",
    });
    pinIdentity = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
    const loaded = await service.getSourceContext("tenant_a", "qapp-app1", version.id);
    expect(loaded.repositories[0]?.pin?.identity).toBe(HONEST_SHA);

    const rebound = await service.bindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_alpha",
    });
    expect(rebound.facets.source_context.repositories).toHaveLength(1);
    expect(rebound.facets.source_context.repositories[0]?.pin?.identity).toBe(
      pinIdentity,
    );
  });

  it("unbinds the last repository back to missing", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scmRepositoryId: "scm_alpha",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_alpha",
    });
    const cleared = await service.unbindSourceContextRepository({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      scmRepositoryId: "scm_alpha",
    });
    expect(cleared.facets.source_context.authority).toBe("missing");
    expect(cleared.facets.source_context.repositories).toEqual([]);
  });

  it("refuses missing identities, unknown repositories, and unassociated links", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app2",
        scmRepositoryId: "scm_other",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    const bind = {
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
    };
    await expect(service.bindSourceContextRepository(bind)).rejects.toThrow(
      "application_baseline.source_context.repository_required",
    );
    await expect(
      service.bindSourceContextRepository({ ...bind, scmRepositoryId: "missing" }),
    ).rejects.toThrow("application_baseline.source_context.not_found");
    await expect(
      service.bindSourceContextRepository({ ...bind, scmRepositoryId: "scm_other" }),
    ).rejects.toThrow("application_baseline.source_context.not_associated");
  });

  it("refuses bind without a lookup port", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    await expect(
      service.bindSourceContextRepository({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        scmRepositoryId: "scm_alpha",
      }),
    ).rejects.toThrow("application_baseline.source_context.lookup_required");
  });

  it("refuses AI bind and empty known Source Context", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scmRepositoryId: "scm_alpha",
      },
    ]);
    const ai = createRuntime(humanActor({ actorKind: "ai", actorId: "ai_1" }), lookup);
    const version = await ai.service.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "ai_1",
    });
    await expect(
      ai.service.bindSourceContextRepository({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "ai_1",
        scmRepositoryId: "scm_alpha",
      }),
    ).rejects.toThrow("application_baseline.source_context.ai_cannot_bind");

    const { service } = createRuntime(humanActor(), lookup);
    const humanVersion = await draft(service);
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "source_context",
        authority: "known",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.source_context.repositories_required");
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "source_context",
        authority: "provisional",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.source_context.repositories_required");
  });

  it("does not bind on an accepted version", async () => {
    const lookup = createInMemorySourceContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        scmRepositoryId: "scm_alpha",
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
      service.bindSourceContextRepository({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        scmRepositoryId: "scm_alpha",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
  });
});
