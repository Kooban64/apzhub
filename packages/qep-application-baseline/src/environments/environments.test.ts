import { describe, expect, it } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createInMemoryEnvironmentContextLookup,
  type ApplicationBaselineService,
  type BaselineActorContext,
  type EnvironmentContextLookup,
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
  environments?: EnvironmentContextLookup,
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
    ...(environments ? { environments } : {}),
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

describe("AB-06-A Environment Identity Bind", () => {
  it("binds a recorded environment as known with category and safety class, never accepted", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_staging",
        category: "staging",
      },
    ]);
    const { service, events } = createRuntime(humanActor(), lookup);
    const version = await draft(service);

    const bound = await service.bindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_staging",
    });

    expect(bound.status).toBe("draft");
    expect(bound.facets.environments.authority).toBe("known");
    expect(bound.facets.environments.authority).not.toBe("accepted");
    expect(bound.facets.environments.environments).toEqual([
      {
        applicationEnvironmentId: "qappe_staging",
        category: "staging",
        safetyClass: "STAGING",
      },
    ]);
    expect(bound.facets.intent.authority).toBe("missing");
    expect(bound.facets.source_context.authority).toBe("missing");
    expect(JSON.stringify(bound.facets.environments)).not.toContain("baseUrl");
    expect(JSON.stringify(bound.facets.environments)).not.toContain("Ready");
    expect(events.events.map((row) => row.key)).toContain(
      "qep.application_baseline.facet_recorded",
    );
    expect(events.events.map((row) => row.key)).not.toContain(
      "qep.application_baseline.human_accepted",
    );

    const loaded = await service.getEnvironments("tenant_a", "qapp-app1", version.id);
    expect(loaded.authority).toBe("known");
    expect(loaded.environments[0]?.applicationEnvironmentId).toBe("qappe_staging");
  });

  it("derives DEVELOPMENT and PRODUCTION safety classes and never turns test/custom into PRODUCTION", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_dev",
        category: "development",
      },
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_prod",
        category: "production",
      },
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_test",
        category: "test",
      },
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_custom",
        category: "custom",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    const bind = {
      tenantId: "tenant_a" as const,
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
    };
    expect(
      (
        await service.bindEnvironmentContext({
          ...bind,
          applicationEnvironmentId: "qappe_dev",
        })
      ).facets.environments.environments,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          applicationEnvironmentId: "qappe_dev",
          category: "development",
          safetyClass: "DEVELOPMENT",
        }),
      ]),
    );
    const withProd = await service.bindEnvironmentContext({
      ...bind,
      applicationEnvironmentId: "qappe_prod",
    });
    expect(withProd.facets.environments.environments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          applicationEnvironmentId: "qappe_prod",
          category: "production",
          safetyClass: "PRODUCTION",
        }),
      ]),
    );
    expect(JSON.stringify(withProd)).not.toContain("dispatch");
    expect(JSON.stringify(withProd)).not.toContain("authorisation");
    const withTest = await service.bindEnvironmentContext({
      ...bind,
      applicationEnvironmentId: "qappe_test",
    });
    expect(
      withTest.facets.environments.environments.find(
        (row) => row.applicationEnvironmentId === "qappe_test",
      ),
    ).toEqual({
      applicationEnvironmentId: "qappe_test",
      category: "test",
    });
    const withCustom = await service.bindEnvironmentContext({
      ...bind,
      applicationEnvironmentId: "qappe_custom",
    });
    const custom = withCustom.facets.environments.environments.find(
      (row) => row.applicationEnvironmentId === "qappe_custom",
    );
    expect(custom?.category).toBe("custom");
    expect(custom?.safetyClass).toBeUndefined();
    expect(JSON.stringify(custom)).not.toContain("PRODUCTION");
  });

  it("does not live-follow later environment edits on get; re-bind may refresh the snapshot", async () => {
    let category: "staging" | "production" = "staging";
    const lookup: EnvironmentContextLookup = {
      async resolve() {
        return {
          status: "resolved",
          applicationEnvironmentId: "qappe_env",
          category,
        };
      },
    };
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_env",
    });
    category = "production";
    const loaded = await service.getEnvironments("tenant_a", "qapp-app1", version.id);
    expect(loaded.environments[0]?.category).toBe("staging");
    expect(loaded.environments[0]?.safetyClass).toBe("STAGING");

    const rebound = await service.bindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_env",
    });
    expect(rebound.facets.environments.environments).toHaveLength(1);
    expect(rebound.facets.environments.environments[0]?.category).toBe("production");
    expect(rebound.facets.environments.environments[0]?.safetyClass).toBe("PRODUCTION");
  });

  it("unbinds the last environment back to missing", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_staging",
        category: "staging",
      },
    ]);
    const { service } = createRuntime(humanActor(), lookup);
    const version = await draft(service);
    await service.bindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_staging",
    });
    const cleared = await service.unbindEnvironmentContext({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: version.id,
      actorId: "user_1",
      applicationEnvironmentId: "qappe_staging",
    });
    expect(cleared.facets.environments.authority).toBe("missing");
    expect(cleared.facets.environments.environments).toEqual([]);
  });

  it("refuses missing identities, unknown environments, and unassociated records", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app2",
        applicationEnvironmentId: "qappe_other",
        category: "staging",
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
    await expect(
      service.bindEnvironmentContext({ ...bind, applicationEnvironmentId: "   " }),
    ).rejects.toThrow("application_baseline.environments.environment_required");
    await expect(
      service.bindEnvironmentContext({ ...bind, applicationEnvironmentId: "missing" }),
    ).rejects.toThrow("application_baseline.environments.not_found");
    await expect(
      service.bindEnvironmentContext({
        ...bind,
        applicationEnvironmentId: "qappe_other",
      }),
    ).rejects.toThrow("application_baseline.environments.not_associated");
  });

  it("refuses bind without a lookup port", async () => {
    const { service } = createRuntime();
    const version = await draft(service);
    await expect(
      service.bindEnvironmentContext({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        applicationEnvironmentId: "qappe_staging",
      }),
    ).rejects.toThrow("application_baseline.environments.lookup_required");
  });

  it("refuses AI bind and empty known Environments", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_staging",
        category: "staging",
      },
    ]);
    const ai = createRuntime(humanActor({ actorKind: "ai", actorId: "ai_1" }), lookup);
    const version = await ai.service.createDraftVersion({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "ai_1",
    });
    await expect(
      ai.service.bindEnvironmentContext({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "ai_1",
        applicationEnvironmentId: "qappe_staging",
      }),
    ).rejects.toThrow("application_baseline.environments.ai_cannot_bind");

    const { service } = createRuntime(humanActor(), lookup);
    const humanVersion = await draft(service);
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "environments",
        authority: "known",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.environments.environments_required");
    await expect(
      service.setFacetAuthority({
        tenantId: "tenant_a",
        baselineVersionId: humanVersion.id,
        facet: "environments",
        authority: "provisional",
        actorId: "user_1",
      }),
    ).rejects.toThrow("application_baseline.environments.environments_required");
  });

  it("does not bind on an accepted version", async () => {
    const lookup = createInMemoryEnvironmentContextLookup([
      {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        applicationEnvironmentId: "qappe_staging",
        category: "staging",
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
      service.bindEnvironmentContext({
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        baselineVersionId: version.id,
        actorId: "user_1",
        applicationEnvironmentId: "qappe_staging",
      }),
    ).rejects.toThrow("application_baseline.version.frozen");
  });
});
