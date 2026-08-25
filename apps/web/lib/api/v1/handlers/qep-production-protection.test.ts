import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createQepApplicationRegistry } from "@apzhub/qep-applications";
import { QEP_OPERATOR_PERMISSIONS } from "@apzhub/platform-authorization";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import {
  API_TEST_TENANT_A,
  API_TEST_USER_ID,
  buildMockSession,
  buildTestServiceContext,
} from "../testing/fixtures";
import { resetProductionProtectionRuntimeForTests } from "@/lib/qep/production-protection-runtime";
import { consultQualityExecutionPlanStart } from "@/lib/qep/production-protection-plan-start";

vi.mock("@/lib/commercial/require-product-access", () => ({
  requireProductAccess: () => undefined,
}));

vi.mock("@/lib/api/v1/auth/authenticate", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/api/v1/auth/authenticate")>();
  return {
    ...actual,
    authenticatePlatformApiRequest: vi.fn(async () => ({
      authenticated: false,
      session: null,
    })),
  };
});

const apps = createQepApplicationRegistry();

vi.mock("@/lib/qep/application-runtime", () => ({
  getApplicationService: () => apps.service,
}));

import {
  handleGetProductionAuthorisation,
  handleGrantProductionAuthorisation,
  handleListProductionAuthorisations,
  handleRevokeProductionAuthorisation,
} from "./qep-production-protection";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../../..");

const AUTHORISE = ["qep.production.read", "qep.production.authorise"] as const;
const READ = ["qep.production.read"] as const;
const EXECUTE = ["qep.execution.create"] as const;

function makeRequest(url: string, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  if (!headers.has("content-type") && init?.body) {
    headers.set("content-type", "application/json");
  }
  return new NextRequest(new URL(url, "http://localhost"), {
    ...init,
    headers,
  } as ConstructorParameters<typeof NextRequest>[1]);
}

function makeContext(
  permissions: readonly string[],
  tenantId = API_TEST_TENANT_A,
): PlatformApiRequestContext {
  return {
    tracing: {
      requestId: "req-test-qppa",
      correlationId: "corr-test-qppa",
      timestamp: "2026-08-24T12:00:00.000Z",
    },
    session: buildMockSession({
      userId: API_TEST_USER_ID,
      tenantId,
    }) as unknown as PlatformApiRequestContext["session"],
    serviceContext: buildTestServiceContext({
      tenantId,
      userId: API_TEST_USER_ID,
      permissions: [...permissions],
    }),
  };
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

async function createApp() {
  return apps.service.create({
    tenantId: API_TEST_TENANT_A,
    name: `App ${Math.random().toString(36).slice(2, 8)}`,
    key: `P${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

describe("AB-06-B Production Authorisation HTTP", () => {
  beforeEach(() => {
    resetProductionProtectionRuntimeForTests();
  });

  afterEach(() => {
    resetProductionProtectionRuntimeForTests();
  });

  it("does not seed qep.production.authorise onto the operator role", () => {
    expect(QEP_OPERATOR_PERMISSIONS).toContain("qep.production.read");
    expect(QEP_OPERATOR_PERMISSIONS).not.toContain("qep.production.authorise");
  });

  it("grants, reads, and revokes a Production authorisation", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Live",
      category: "production",
      actorId: API_TEST_USER_ID,
    });
    const granted = await handleGrantProductionAuthorisation(
      makeRequest("http://localhost/grant", {
        method: "POST",
        body: JSON.stringify({ applicationEnvironmentId: env.id }),
      }),
      makeContext(AUTHORISE),
      routeContext({ applicationId: app.id }),
    );
    expect(granted.status).toBe(201);
    const body = (await granted.json()) as {
      data?: { item?: { id?: string; status?: string } };
    };
    const id = body.data?.item?.id;
    expect(id?.startsWith("qppa_")).toBe(true);
    expect(body.data?.item?.status).toBe("open");

    const listed = await handleListProductionAuthorisations(
      makeRequest("http://localhost/list"),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    const listedBody = (await listed.json()) as {
      data?: { items?: Array<{ id: string }> };
    };
    expect(listedBody.data?.items?.some((row) => row.id === id)).toBe(true);

    const got = await handleGetProductionAuthorisation(
      makeRequest("http://localhost/get"),
      makeContext(READ),
      routeContext({ applicationId: app.id, authorisationId: id ?? "" }),
    );
    expect(got.status).toBe(200);

    const revoked = await handleRevokeProductionAuthorisation(
      makeRequest("http://localhost/revoke", {
        method: "POST",
        body: JSON.stringify({}),
      }),
      makeContext(AUTHORISE),
      routeContext({ applicationId: app.id, authorisationId: id ?? "" }),
    );
    const revokedBody = (await revoked.json()) as {
      data?: { item?: { status?: string } };
    };
    expect(revokedBody.data?.item?.status).toBe("revoked");
  });

  it("rejects extra keys including client-supplied category", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Live",
      category: "production",
      actorId: API_TEST_USER_ID,
    });
    await expect(
      handleGrantProductionAuthorisation(
        makeRequest("http://localhost/grant", {
          method: "POST",
          body: JSON.stringify({
            applicationEnvironmentId: env.id,
            category: "staging",
          }),
        }),
        makeContext(AUTHORISE),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toBeInstanceOf(PlatformApiHttpError);
  });

  it("rejects grant of a staging environment", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Stage",
      category: "staging",
      actorId: API_TEST_USER_ID,
    });
    await expect(
      handleGrantProductionAuthorisation(
        makeRequest("http://localhost/grant", {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: env.id }),
        }),
        makeContext(AUTHORISE),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("rejects grant without qep.production.authorise", async () => {
    const app = await createApp();
    await expect(
      handleGrantProductionAuthorisation(
        makeRequest("http://localhost/grant", {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: "qappe-x" }),
        }),
        makeContext(EXECUTE),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("establishes human actorKind from the authenticated session only", async () => {
    const actorSource = readFileSync(
      path.join(repoRoot, "apps/web/lib/qep/production-protection-actor.ts"),
      "utf8",
    );
    const handlerSource = readFileSync(
      path.join(__dirname, "qep-production-protection.ts"),
      "utf8",
    );
    expect(actorSource).toContain('actorKind: "human"');
    expect(handlerSource).toContain(
      "productionProtectionActorFromAuthenticatedContext",
    );
    expect(handlerSource).not.toContain("body.actorKind");
  });
});

describe("AB-06-B plan-start consult", () => {
  beforeEach(() => {
    resetProductionProtectionRuntimeForTests();
  });

  afterEach(() => {
    resetProductionProtectionRuntimeForTests();
  });

  it("refuses Production-affecting plan start without an applicable grant", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Live",
      category: "production",
      actorId: API_TEST_USER_ID,
    });
    await expect(
      consultQualityExecutionPlanStart({
        context: makeContext(EXECUTE),
        applicationId: app.id,
        planId: "plan-1",
        correlationId: "qxt_corr_1",
        testExecutionId: "te-1",
        strategyGroups: [{ environmentId: env.id }],
      }),
    ).rejects.toThrow("production_protection.authorisation_required");
  });

  it("allows Staging plan start without a Production grant", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Stage",
      category: "staging",
      actorId: API_TEST_USER_ID,
    });
    await consultQualityExecutionPlanStart({
      context: makeContext(EXECUTE),
      applicationId: app.id,
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      strategyGroups: [{ environmentId: env.id }],
    });
  });

  it("allows Production plan start after a matching open grant and consumes it", async () => {
    const app = await createApp();
    const env = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Live",
      category: "production",
      actorId: API_TEST_USER_ID,
    });
    const granted = await handleGrantProductionAuthorisation(
      makeRequest("http://localhost/grant", {
        method: "POST",
        body: JSON.stringify({ applicationEnvironmentId: env.id }),
      }),
      makeContext(AUTHORISE),
      routeContext({ applicationId: app.id }),
    );
    const grantedBody = (await granted.json()) as {
      data?: { item?: { id?: string } };
    };
    await consultQualityExecutionPlanStart({
      context: makeContext(EXECUTE),
      applicationId: app.id,
      planId: "plan-1",
      correlationId: "qxt_corr_1",
      testExecutionId: "te-1",
      strategyGroups: [{ environmentId: env.id }],
    });
    const got = await handleGetProductionAuthorisation(
      makeRequest("http://localhost/get"),
      makeContext(READ),
      routeContext({
        applicationId: app.id,
        authorisationId: grantedBody.data?.item?.id ?? "",
      }),
    );
    const gotBody = (await got.json()) as {
      data?: { item?: { status?: string } };
    };
    expect(gotBody.data?.item?.status).toBe("consumed");
  });

  it("enforces consult immediately before orchestrator.startPlan", () => {
    const source = readFileSync(
      path.join(__dirname, "qep-phase4-executions.ts"),
      "utf8",
    );
    const consultIdx = source.indexOf("consultQualityExecutionPlanStart");
    const startIdx = source.indexOf("getQualityExecutionOrchestrator().startPlan");
    expect(consultIdx).toBeGreaterThan(0);
    expect(startIdx).toBeGreaterThan(consultIdx);
  });

  it("does not encode Production policy in the frozen QXT orchestrator", () => {
    const source = readFileSync(
      path.join(
        repoRoot,
        "packages/quality-execution/src/orchestrator/orchestrator.ts",
      ),
      "utf8",
    );
    expect(source).not.toContain("production_protection");
    expect(source).not.toContain("qep.production");
    expect(source).not.toContain('category === "production"');
  });
});
