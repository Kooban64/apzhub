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
  setGovernedDocumentCaptureForTests,
  setPlatformDocumentVersionLookupForTests,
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

import { POST as referenceUnauthenticated } from "@/app/api/v1/qep/applications/[applicationId]/documentation-references/route";
import { handleReferenceExistingApplicationDocumentation } from "./qep-documentation-reference";

const DRAFT = ["qep.baseline.read", "qep.baseline.draft"] as const;
const V7_HASH = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const V8_HASH = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

function makeContext(
  permissions: readonly string[],
  tenantId = API_TEST_TENANT_A,
): PlatformApiRequestContext {
  return {
    tracing: {
      requestId: "req-ref",
      correlationId: "corr-ref",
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
    name: `Ref ${Math.random().toString(36).slice(2, 8)}`,
    key: `R${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

function jsonRequest(
  applicationId: string,
  body: Record<string, unknown>,
): NextRequest {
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
      copied?: boolean;
      item?: {
        id?: string;
        authority?: string;
        origin?: string;
        locator?: {
          documentId?: string;
          versionId?: string;
          integrity?: { hex?: string };
        };
      };
      baselineVersion?: { status?: string; createdDraft?: boolean; id?: string };
    };
    error?: { code?: string; message?: string };
  };
}

describe("AB-02.2-B Application-child existing Document reference API", () => {
  beforeEach(() => {
    process.env.APZQEP_CORE_QE_PERSISTENCE_MODE = "memory";
    resetApplicationBaselineRuntimeForTests();
    setGovernedDocumentCaptureForTests({
      async capture() {
        throw new Error("AB-02.2-B must not copy bytes through capture");
      },
    });
    setPlatformDocumentVersionLookupForTests({
      async resolve(input) {
        if (input.documentId === "doc_missing" || input.versionId === "ver_missing") {
          return { status: "not_found" };
        }
        if (input.documentId === "doc_other_tenant") {
          return { status: "not_found" };
        }
        if (input.documentId === "doc_inaccessible") {
          return { status: "not_found" };
        }
        if (input.documentId === "doc_v8_only" && input.versionId === "ver_7") {
          return {
            status: "verified",
            identity: {
              documentId: "doc_v8_only",
              versionId: "ver_7",
              checksumHex: V7_HASH,
              checksumAlgorithm: "sha256",
              displayFilename: "README.md",
              mimeType: "text/markdown",
            },
          };
        }
        return {
          status: "verified",
          identity: {
            documentId: input.documentId,
            versionId: input.versionId,
            checksumHex: input.versionId === "ver_8" ? V8_HASH : V7_HASH,
            checksumAlgorithm: "sha256",
            displayFilename: "README.md",
            mimeType: "text/markdown",
          },
        };
      },
    });
  });

  afterEach(() => {
    resetApplicationBaselineRuntimeForTests();
  });

  it("rejects unauthenticated reference at the route boundary", async () => {
    const response = await referenceUnauthenticated(
      new NextRequest(
        new URL(
          "/api/v1/qep/applications/qapp-x/documentation-references",
          "http://localhost",
        ),
        {
          method: "POST",
          body: JSON.stringify({ documentId: "doc_1", versionId: "ver_7" }),
        },
      ),
      { params: Promise.resolve({ applicationId: "qapp-x" }) },
    );
    expect(response.status).toBe(401);
  });

  it("pins a verified existing Document version without copying bytes", async () => {
    const app = await createApp();
    const response = await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    expect(response.status).toBe(201);
    const body = await json(response);
    expect(body.data?.outcome).toBe("registered");
    expect(body.data?.copied).toBe(false);
    expect(body.data?.item?.authority).toBe("known");
    expect(body.data?.item?.authority).not.toBe("accepted");
    expect(body.data?.item?.origin).toBe("qep.ingest.platform_document_reference");
    expect(body.data?.item?.locator?.documentId).toBe("doc_existing1");
    expect(body.data?.item?.locator?.versionId).toBe("ver_7");
    expect(body.data?.item?.locator?.integrity?.hex).toBe(V7_HASH);
    expect(body.data?.baselineVersion?.status).toBe("draft");
    expect(body.data?.baselineVersion?.createdDraft).toBe(true);
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "succeeded"),
    ).toBe(true);
  });

  it("reuses an exact existing reference without recapture", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const first = await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const second = await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    const a = await json(first);
    const b = await json(second);
    expect(b.data?.outcome).toBe("duplicate_reused");
    expect(b.data?.copied).toBe(false);
    expect(a.data?.item?.locator?.versionId).toBe(b.data?.item?.locator?.versionId);
    expect(a.data?.item?.id).toBe(b.data?.item?.id);
  });

  it("does not mutate a v7 pin when a later version exists", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_v8_only", versionId: "ver_7" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_v8_only", versionId: "ver_8" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const listed = await handleListApplicationDocumentationItems(
      {} as NextRequest,
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const listedBody = (await listed.json()) as {
      data?: {
        items?: Array<{
          locator?: { versionId?: string; integrity?: { hex?: string } };
        }>;
      };
    };
    const versions =
      listedBody.data?.items?.map((item) => item.locator?.versionId) ?? [];
    expect(versions).toContain("ver_7");
    expect(versions).toContain("ver_8");
    const v7 = listedBody.data?.items?.find(
      (item) => item.locator?.versionId === "ver_7",
    );
    expect(v7?.locator?.integrity?.hex).toBe(V7_HASH);
  });

  it("rejects missing qep.baseline.draft", async () => {
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
        makeContext(["qep.baseline.read"]),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
  });

  it("fail-closes cross-tenant reference without leaking existence", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    try {
      await handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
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

  it("fail-closes an inaccessible or foreign Document as not found", async () => {
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_other_tenant", versionId: "ver_7" }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({
      status: 404,
      body: { code: "NOT_FOUND", message: "Not found" },
    });
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_inaccessible", versionId: "ver_7" }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { message: "Not found" } });
  });

  it("rejects an invalid Application", async () => {
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest("qapp-missing", {
          documentId: "doc_existing1",
          versionId: "ver_7",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: "qapp-missing" }),
      ),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("rejects an invalid document or version", async () => {
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_missing", versionId: "ver_missing" }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { message: "Not found" } });
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "rejected"),
    ).toBe(true);
  });

  it("does not create an unverified new reference when Documents is unavailable", async () => {
    setPlatformDocumentVersionLookupForTests({
      async resolve() {
        return { status: "unavailable" };
      },
    });
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 503, body: { code: "TEMPORARY_FAILURE" } });
    const listed = await handleListApplicationDocumentationItems(
      {} as NextRequest,
      makeContext(["qep.baseline.read"]),
      routeContext({ applicationId: app.id }),
    );
    const listedBody = (await listed.json()) as { data?: { items?: unknown[] } };
    expect(listedBody.data?.items).toEqual([]);
  });

  it("keeps historical pins when Documents later becomes unavailable", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const created = await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(created.status).toBe(201);
    setPlatformDocumentVersionLookupForTests({
      async resolve() {
        return { status: "unavailable" };
      },
    });
    const listed = await handleListApplicationDocumentationItems(
      {} as NextRequest,
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const listedBody = (await listed.json()) as {
      data?: { items?: Array<{ locator?: { versionId?: string } }> };
    };
    expect(listedBody.data?.items).toHaveLength(1);
    expect(listedBody.data?.items?.[0]?.locator?.versionId).toBe("ver_7");
    const reused = await handleReferenceExistingApplicationDocumentation(
      jsonRequest(app.id, { documentId: "doc_existing1", versionId: "ver_7" }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(reused.status).toBe(200);
    const reusedBody = await json(reused);
    expect(reusedBody.data?.outcome).toBe("duplicate_reused");
  });

  it("rejects live-follow and manufactured authority fields", async () => {
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, {
          documentId: "doc_existing1",
          currentVersionId: "ver_head",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, {
          documentId: "doc_existing1",
          versionId: "ver_7",
          actorKind: "human",
          authority: "accepted",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
  });

  it("rejects a claimed hash that does not match Documents", async () => {
    const app = await createApp();
    await expect(
      handleReferenceExistingApplicationDocumentation(
        jsonRequest(app.id, {
          documentId: "doc_existing1",
          versionId: "ver_7",
          integrity: { algorithm: "sha256", hex: V8_HASH },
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
