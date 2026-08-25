import { describe, expect, it } from "vitest";

import {
  createInMemoryProductionEnvironmentLookup,
  createInMemoryProductionProtectionAudit,
  createInMemoryProductionProtectionEvents,
  createInMemoryProductionProtectionRepository,
  createProductionProtectionService,
  MAX_UNUSED_LIFETIME_MS,
  resolveProductionAffectingEnvironmentIds,
  createInMemoryExecutionTargetLookup,
} from "./index";
import type { ProductionProtectionActorContext } from "./application/ports";

const TENANT = "tenant-a";
const APP = "qapp-app-1";
const PROD_ENV = "qappe-prod-1";
const STAGING_ENV = "qappe-stg-1";
const OTHER_APP_ENV = "qappe-other-1";

function human(
  overrides: Partial<ProductionProtectionActorContext> = {},
): ProductionProtectionActorContext {
  return {
    tenantId: TENANT,
    actorId: "user-human",
    actorKind: "human",
    permissions: ["qep.production.read", "qep.production.authorise"],
    ...overrides,
  };
}

function applications() {
  return {
    async exists(tenantId: string, applicationId: string) {
      return tenantId === TENANT && applicationId === APP;
    },
  };
}

function envLookup() {
  return createInMemoryProductionEnvironmentLookup([
    {
      tenantId: TENANT,
      applicationId: APP,
      applicationEnvironmentId: PROD_ENV,
      category: "production",
    },
    {
      tenantId: TENANT,
      applicationId: APP,
      applicationEnvironmentId: STAGING_ENV,
      category: "staging",
    },
    {
      tenantId: TENANT,
      applicationId: "qapp-other",
      applicationEnvironmentId: OTHER_APP_ENV,
      category: "production",
    },
  ]);
}

function serviceFor(
  actor: ProductionProtectionActorContext,
  now = () => new Date("2026-08-24T12:00:00.000Z"),
) {
  const repository = createInMemoryProductionProtectionRepository();
  const audit = createInMemoryProductionProtectionAudit();
  const events = createInMemoryProductionProtectionEvents();
  const service = createProductionProtectionService({
    repository,
    actor,
    audit,
    events,
    environments: envLookup(),
    applications: applications(),
    now,
  });
  return { service, repository, audit, events };
}

describe("AB-06-B Production Authorisation", () => {
  it("grants an open authorisation for a Production environment", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    expect(granted.id.startsWith("qppa_")).toBe(true);
    expect(granted.status).toBe("open");
    expect(granted.activity).toBe("quality_execution_plan_start");
    expect(granted.categorySnapshot).toBe("production");
    const grantedAt = Date.parse(granted.grantedAt);
    const expiresAt = Date.parse(granted.expiresAt);
    expect(expiresAt - grantedAt).toBe(MAX_UNUSED_LIFETIME_MS);
  });

  it("rejects an expiresAt more than four hours from grant time", async () => {
    const { service } = serviceFor(human());
    await expect(
      service.grant({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "user-human",
        applicationEnvironmentId: PROD_ENV,
        expiresAt: "2026-08-24T17:00:01.000Z",
      }),
    ).rejects.toThrow("production_protection.lifetime_exceeded");
  });

  it("allows a shorter expiry chosen by the grantor", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
      expiresAt: "2026-08-24T13:00:00.000Z",
    });
    expect(granted.expiresAt).toBe("2026-08-24T13:00:00.000Z");
  });

  it("rejects AI grantors", async () => {
    const { service } = serviceFor(human({ actorKind: "ai", actorId: "ai_1" }));
    await expect(
      service.grant({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "ai_1",
        applicationEnvironmentId: PROD_ENV,
      }),
    ).rejects.toThrow("production_protection.ai_cannot_grant");
  });

  it("rejects grant of a staging environment", async () => {
    const { service } = serviceFor(human());
    await expect(
      service.grant({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "user-human",
        applicationEnvironmentId: STAGING_ENV,
      }),
    ).rejects.toThrow("production_protection.environment_not_production");
  });

  it("rejects a grant for another Application's environment", async () => {
    const { service } = serviceFor(human());
    await expect(
      service.grant({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "user-human",
        applicationEnvironmentId: OTHER_APP_ENV,
      }),
    ).rejects.toThrow("production_protection.not_associated");
  });

  it("consumes an open grant on successful plan-start consult", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    const result = await service.assertQualityExecutionPlanStartAllowed({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "operator-1",
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      productionEnvironmentIds: [PROD_ENV],
    });
    expect(result.consumedAuthorisationIds).toEqual([granted.id]);
    const loaded = await service.get(TENANT, APP, granted.id);
    expect(loaded.status).toBe("consumed");
    expect(loaded.consumedPlanId).toBe("plan-1");
    expect(loaded.consumedCorrelationId).toBe("qxt_corr_1");
  });

  it("does not consume on denied consult", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    await expect(
      service.assertQualityExecutionPlanStartAllowed({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "operator-1",
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        productionEnvironmentIds: [PROD_ENV, "qappe-prod-missing"],
      }),
    ).rejects.toThrow("production_protection.environment_unproven");
    const loaded = await service.get(TENANT, APP, granted.id);
    expect(loaded.status).toBe("open");
  });

  it("refuses Production plan-start without an open grant", async () => {
    const { service } = serviceFor(human());
    await expect(
      service.assertQualityExecutionPlanStartAllowed({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "operator-1",
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        productionEnvironmentIds: [PROD_ENV],
      }),
    ).rejects.toThrow("production_protection.authorisation_required");
  });

  it("does not require a grant when no Production environment is referenced", async () => {
    const { service } = serviceFor(human());
    const result = await service.assertQualityExecutionPlanStartAllowed({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "operator-1",
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      productionEnvironmentIds: [],
    });
    expect(result.consumedAuthorisationIds).toEqual([]);
  });

  it("does not consume when two Production environments have only one grant", async () => {
    const lookup = createInMemoryProductionEnvironmentLookup([
      {
        tenantId: TENANT,
        applicationId: APP,
        applicationEnvironmentId: PROD_ENV,
        category: "production",
      },
      {
        tenantId: TENANT,
        applicationId: APP,
        applicationEnvironmentId: "qappe-prod-2",
        category: "production",
      },
    ]);
    const repository = createInMemoryProductionProtectionRepository();
    const service = createProductionProtectionService({
      repository,
      actor: human(),
      audit: createInMemoryProductionProtectionAudit(),
      events: createInMemoryProductionProtectionEvents(),
      environments: lookup,
      applications: applications(),
      now: () => new Date("2026-08-24T12:00:00.000Z"),
    });
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    await expect(
      service.assertQualityExecutionPlanStartAllowed({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "operator-1",
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        productionEnvironmentIds: [PROD_ENV, "qappe-prod-2"],
      }),
    ).rejects.toThrow("production_protection.authorisation_required");
    expect((await service.get(TENANT, APP, granted.id)).status).toBe("open");
  });

  it("revokes an open grant and refuses later consult", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    const revoked = await service.revoke({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      authorisationId: granted.id,
    });
    expect(revoked.status).toBe("revoked");
    await expect(
      service.assertQualityExecutionPlanStartAllowed({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "operator-1",
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        productionEnvironmentIds: [PROD_ENV],
      }),
    ).rejects.toThrow("production_protection.revoked");
  });

  it("expires an unused grant at consult and does not consume it", async () => {
    let now = new Date("2026-08-24T12:00:00.000Z");
    const { service } = serviceFor(human(), () => now);
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
      expiresAt: "2026-08-24T13:00:00.000Z",
    });
    now = new Date("2026-08-24T13:00:01.000Z");
    await expect(
      service.assertQualityExecutionPlanStartAllowed({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "operator-1",
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        productionEnvironmentIds: [PROD_ENV],
      }),
    ).rejects.toThrow("production_protection.expired");
    expect((await service.get(TENANT, APP, granted.id)).status).toBe("expired");
  });

  it("does not treat qep.execution.create as Production authorisation", async () => {
    const { service } = serviceFor(
      human({
        permissions: ["qep.execution.create", "qep.production.read"],
      }),
    );
    await expect(
      service.grant({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "user-human",
        applicationEnvironmentId: PROD_ENV,
      }),
    ).rejects.toThrow("production_protection.permission_required");
  });

  it("consumes the oldest open grant when several exist (FIFO)", async () => {
    const { service } = serviceFor(human());
    const first = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    const second = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    await service.assertQualityExecutionPlanStartAllowed({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "operator-1",
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      productionEnvironmentIds: [PROD_ENV],
    });
    expect((await service.get(TENANT, APP, first.id)).status).toBe("consumed");
    expect((await service.get(TENANT, APP, second.id)).status).toBe("open");
  });

  it("does not reopen a consumed grant", async () => {
    const { service } = serviceFor(human());
    const granted = await service.grant({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "user-human",
      applicationEnvironmentId: PROD_ENV,
    });
    await service.assertQualityExecutionPlanStartAllowed({
      tenantId: TENANT,
      applicationId: APP,
      actorId: "operator-1",
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      productionEnvironmentIds: [PROD_ENV],
    });
    await expect(
      service.revoke({
        tenantId: TENANT,
        applicationId: APP,
        actorId: "user-human",
        authorisationId: granted.id,
      }),
    ).rejects.toThrow("production_protection.not_open");
  });
});

describe("AB-06-B Production-affecting environment resolution", () => {
  it("treats strategy environmentId production as Production-affecting", async () => {
    const ids = await resolveProductionAffectingEnvironmentIds({
      tenantId: TENANT,
      applicationId: APP,
      strategyGroups: [{ environmentId: PROD_ENV }],
      environments: envLookup(),
      targets: createInMemoryExecutionTargetLookup(),
    });
    expect(ids).toEqual([PROD_ENV]);
  });

  it("does not treat staging as Production-affecting", async () => {
    const ids = await resolveProductionAffectingEnvironmentIds({
      tenantId: TENANT,
      applicationId: APP,
      strategyGroups: [{ environmentId: STAGING_ENV }],
      environments: envLookup(),
      targets: createInMemoryExecutionTargetLookup(),
    });
    expect(ids).toEqual([]);
  });

  it("resolves Production via execution target environmentId", async () => {
    const ids = await resolveProductionAffectingEnvironmentIds({
      tenantId: TENANT,
      applicationId: APP,
      strategyGroups: [{ infrastructureTargetId: "qappt-1" }],
      environments: envLookup(),
      targets: createInMemoryExecutionTargetLookup([
        {
          tenantId: TENANT,
          applicationId: APP,
          targetId: "qappt-1",
          environmentId: PROD_ENV,
        },
      ]),
    });
    expect(ids).toEqual([PROD_ENV]);
  });

  it("fails closed when a referenced environment cannot be proven", async () => {
    await expect(
      resolveProductionAffectingEnvironmentIds({
        tenantId: TENANT,
        applicationId: APP,
        strategyGroups: [{ environmentId: "qappe-missing" }],
        environments: envLookup(),
        targets: createInMemoryExecutionTargetLookup(),
      }),
    ).rejects.toThrow("production_protection.environment_unproven");
  });

  it("does not treat an unbound CI target as Production-affecting", async () => {
    const ids = await resolveProductionAffectingEnvironmentIds({
      tenantId: TENANT,
      applicationId: APP,
      strategyGroups: [{ infrastructureTargetId: "qappt-ci" }],
      environments: envLookup(),
      targets: createInMemoryExecutionTargetLookup([
        {
          tenantId: TENANT,
          applicationId: APP,
          targetId: "qappt-ci",
        },
      ]),
    });
    expect(ids).toEqual([]);
  });
});
