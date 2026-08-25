import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createQepApplicationRegistry } from "@apzhub/qep-applications";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import {
  API_TEST_TENANT_A,
  API_TEST_TENANT_B,
  API_TEST_USER_ID,
  buildMockSession,
  buildTestServiceContext,
} from "../testing/fixtures";
import { QEP_CUSTOMER_IA_HEADING_LABELS } from "@/lib/workbench/compose-qep-sidebars";
import {
  getApplicationBaselineAuditRecords,
  resetApplicationBaselineRuntimeForTests,
} from "@/lib/qep/application-baseline-runtime";
import { handleListApplicationDocumentationItems } from "./qep-application-baselines";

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

import { POST as externalUnauthenticated } from "@/app/api/v1/qep/applications/[applicationId]/documentation-external-references/route";
import { handleRegisterApplicationExternalDocumentationReference } from "./qep-documentation-external-reference";

const DRAFT = ["qep.baseline.read", "qep.baseline.draft"] as const;
const SPEC_HASH = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

function makeContext(
  permissions: readonly string[],
  tenantId = API_TEST_TENANT_A,
): PlatformApiRequestContext {
  return {
    tracing: {
      requestId: "req-ext",
      correlationId: "corr-ext",
      timestamp: "2026-08-23T18:00:00.000Z",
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

async function createApp(tenantId = API_TEST_TENANT_A) {
  return apps.service.create({
    tenantId,
    name: `Ext ${Math.random().toString(36).slice(2, 8)}`,
    key: `E${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

function jsonRequest(body: Record<string, unknown>): NextRequest {
  return {
    async json() {
      return body;
    },
  } as unknown as NextRequest;
}

async function json(response: Response) {
  return (await response.json()) as {
    data?: {
      outcome?: string;
      fetched?: boolean;
      contentInspected?: boolean;
      pinClass?: string;
      mutable?: boolean;
      item?: {
        id?: string;
        authority?: string;
        origin?: string;
        locator?: { kind?: string; revision?: string; integrity?: { hex?: string } };
        claims?: string;
      };
      baselineVersion?: { status?: string; createdDraft?: boolean };
    };
    error?: { code?: string; message?: string };
  };
}

describe("AB-02.2-D Application-child external reference API", () => {
  beforeEach(() => {
    process.env.APZQEP_CORE_QE_PERSISTENCE_MODE = "memory";
    resetApplicationBaselineRuntimeForTests();
  });

  afterEach(() => {
    resetApplicationBaselineRuntimeForTests();
    vi.unstubAllGlobals();
  });

  it("rejects unauthenticated registration at the route boundary", async () => {
    const response = await externalUnauthenticated(
      new NextRequest(
        new URL(
          "/api/v1/qep/applications/qapp-x/documentation-external-references",
          "http://localhost",
        ),
        {
          method: "POST",
          body: JSON.stringify({
            system: "confluence",
            reference: "https://docs.example.com/a",
          }),
        },
      ),
      { params: Promise.resolve({ applicationId: "qapp-x" }) },
    );
    expect(response.status).toBe(401);
  });

  it("registers an external reference without fetching or accepting", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const app = await createApp();
    const response = await handleRegisterApplicationExternalDocumentationReference(
      jsonRequest({
        system: "confluence",
        reference: "https://docs.example.com/architecture",
        displayName: "Architecture",
        kind: "architecture",
      }),
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    expect(response.status).toBe(201);
    const body = await json(response);
    expect(body.data?.outcome).toBe("registered");
    expect(body.data?.fetched).toBe(false);
    expect(body.data?.contentInspected).toBe(false);
    expect(body.data?.pinClass).toBe("locator_only");
    expect(body.data?.mutable).toBe(true);
    expect(body.data?.item?.authority).toBe("known");
    expect(body.data?.item?.authority).not.toBe("accepted");
    expect(body.data?.item?.origin).toBe("qep.ingest.external_reference");
    expect(body.data?.item?.locator?.kind).toBe("external_reference");
    expect(body.data?.baselineVersion?.status).toBe("draft");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "succeeded"),
    ).toBe(true);
  });

  it("reuses exact identity and pins revision/hash without implying a fetch", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const first = await handleRegisterApplicationExternalDocumentationReference(
      jsonRequest({
        system: "web",
        reference: "https://docs.example.com/api",
        revision: "2026-08-01",
        integrity: { algorithm: "sha256", hex: SPEC_HASH },
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const second = await handleRegisterApplicationExternalDocumentationReference(
      jsonRequest({
        system: "web",
        reference: "https://docs.example.com/api",
        revision: "2026-08-01",
        integrity: { algorithm: "sha256", hex: SPEC_HASH },
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    const a = await json(first);
    const b = await json(second);
    expect(a.data?.pinClass).toBe("revision_and_hash_pinned");
    expect(a.data?.mutable).toBe(false);
    expect(b.data?.outcome).toBe("duplicate_reused");
    expect(a.data?.item?.id).toBe(b.data?.item?.id);
    expect(a.data?.item?.locator?.revision).toBe("2026-08-01");
    expect(a.data?.item?.locator?.integrity?.hex).toBe(SPEC_HASH);
  });

  it("rejects credential-bearing locators and unsafe schemes", async () => {
    const app = await createApp();
    await expect(
      handleRegisterApplicationExternalDocumentationReference(
        jsonRequest({
          system: "web",
          reference: "https://user:hunter2@docs.example.com/spec",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleRegisterApplicationExternalDocumentationReference(
        jsonRequest({ system: "web", reference: "javascript:alert(1)" }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    expect(JSON.stringify(getApplicationBaselineAuditRecords())).not.toContain(
      "hunter2",
    );
    const listed = await handleListApplicationDocumentationItems(
      {} as NextRequest,
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    const listedBody = (await listed.json()) as { data?: { items?: unknown[] } };
    expect(listedBody.data?.items ?? []).toHaveLength(0);
  });

  it("fail-closes cross-tenant registration without leaking existence", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    try {
      await handleRegisterApplicationExternalDocumentationReference(
        jsonRequest({
          system: "web",
          reference: "https://docs.example.com/architecture",
        }),
        makeContext(DRAFT, API_TEST_TENANT_B),
        routeContext({ applicationId: app.id }),
      );
      expect.fail("expected cross-tenant rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(PlatformApiHttpError);
      const denied = error as PlatformApiHttpError;
      expect(denied.status).toBe(404);
      expect(denied.body.message).toBe("Not found");
    }
  });

  it("rejects missing draft permission and manufactured acceptance fields", async () => {
    const app = await createApp();
    await expect(
      handleRegisterApplicationExternalDocumentationReference(
        jsonRequest({
          system: "web",
          reference: "https://docs.example.com/architecture",
        }),
        makeContext(["qep.baseline.read"]),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
    await expect(
      handleRegisterApplicationExternalDocumentationReference(
        jsonRequest({
          system: "web",
          reference: "https://docs.example.com/architecture",
          authority: "accepted",
          actorKind: "human",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
  });

  it("does not add a seventh customer IA heading", () => {
    expect(QEP_CUSTOMER_IA_HEADING_LABELS).toEqual([
      "Overview",
      "Define",
      "Test",
      "Issues",
      "Evidence",
      "Release",
    ]);
  });
});
