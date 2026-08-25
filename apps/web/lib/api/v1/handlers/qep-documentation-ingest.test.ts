import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sha256Hex } from "@apzhub/qep-application-baseline";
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
  resetApplicationBaselineRuntimeForTests,
  setGovernedDocumentCaptureForTests,
  getApplicationBaselineAuditRecords,
} from "@/lib/qep/application-baseline-runtime";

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

import { POST as ingestUnauthenticated } from "@/app/api/v1/qep/applications/[applicationId]/documentation-ingest/route";
import { handleIngestApplicationDocumentationFile } from "./qep-documentation-ingest";

const DRAFT = ["qep.baseline.read", "qep.baseline.draft"] as const;
const markdown = "# Intent\n";

function uploadFile(contents: string | Uint8Array, name: string, type: string): File {
  const bytes =
    typeof contents === "string" ? new TextEncoder().encode(contents) : contents;
  const copy = Uint8Array.from(bytes);
  const file = new globalThis.File([copy], name, { type });
  if (typeof file.arrayBuffer !== "function") {
    Object.defineProperty(file, "arrayBuffer", {
      value: async () =>
        copy.buffer.slice(copy.byteOffset, copy.byteOffset + copy.byteLength),
    });
  }
  return file;
}

function makeContext(
  permissions: readonly string[],
  tenantId = API_TEST_TENANT_A,
): PlatformApiRequestContext {
  return {
    tracing: {
      requestId: "req-ingest",
      correlationId: "corr-ingest",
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
    name: `Ingest ${Math.random().toString(36).slice(2, 8)}`,
    key: `I${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

function multipartRequest(
  applicationId: string,
  file: File,
  extra?: Record<string, string>,
) {
  const form = new FormData();
  form.set("file", file);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      form.set(key, value);
    }
  }
  const headers = new Headers({
    "content-type": "multipart/form-data; boundary=test",
  });
  return {
    headers,
    async formData() {
      return form;
    },
  } as unknown as NextRequest;
}

async function json(response: Response) {
  return (await response.json()) as {
    data?: {
      outcome?: string;
      item?: { authority?: string; locator?: { versionId?: string } };
      baselineVersion?: { status?: string; createdDraft?: boolean };
      malwareScanning?: boolean;
    };
    error?: { code?: string; message?: string };
  };
}

describe("AB-02.2-A Application-child single-file ingest API", () => {
  beforeEach(() => {
    process.env.APZQEP_CORE_QE_PERSISTENCE_MODE = "memory";
    resetApplicationBaselineRuntimeForTests();
    setGovernedDocumentCaptureForTests({
      async capture(input) {
        return {
          documentId: "doc_captured1",
          versionId: "ver_captured1",
          checksumHex: sha256Hex(input.bytes),
          checksumAlgorithm: "sha256",
          byteLength: input.bytes.byteLength,
          mimeType: input.mimeType,
          displayFilename: input.displayFilename,
        };
      },
    });
  });

  afterEach(() => {
    resetApplicationBaselineRuntimeForTests();
  });

  it("rejects unauthenticated ingest at the route boundary", async () => {
    const response = await ingestUnauthenticated(
      new NextRequest(
        new URL(
          "/api/v1/qep/applications/qapp-x/documentation-ingest",
          "http://localhost",
        ),
        { method: "POST" },
      ),
      { params: Promise.resolve({ applicationId: "qapp-x" }) },
    );
    expect(response.status).toBe(401);
  });

  it("ingests an authorised markdown file onto a new draft Baseline", async () => {
    const app = await createApp();
    const file = uploadFile(markdown, "README.md", "text/markdown");
    const response = await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, file),
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    expect(response.status).toBe(201);
    const body = await json(response);
    expect(body.data?.outcome).toBe("registered");
    expect(body.data?.item?.authority).toBe("known");
    expect(body.data?.item?.authority).not.toBe("accepted");
    expect(body.data?.baselineVersion?.status).toBe("draft");
    expect(body.data?.baselineVersion?.createdDraft).toBe(true);
    expect(body.data?.item?.locator?.versionId).toBe("ver_captured1");
    expect(body.data?.malwareScanning).toBe(false);
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "succeeded"),
    ).toBe(true);
  });

  it("reuses an existing draft Baseline on a second ingest", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, uploadFile(markdown, "README.md", "text/markdown")),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const second = await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, uploadFile("# Other\n", "notes.md", "text/markdown")),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const body = await json(second);
    expect(second.status).toBe(201);
    expect(body.data?.baselineVersion?.createdDraft).toBe(false);
    expect(body.data?.baselineVersion?.status).toBe("draft");
  });

  it("rejects missing qep.baseline.draft", async () => {
    const app = await createApp();
    await expect(
      handleIngestApplicationDocumentationFile(
        multipartRequest(app.id, uploadFile(markdown, "README.md", "text/markdown")),
        makeContext(["qep.baseline.read"]),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
  });

  it("fail-closes cross-tenant ingest without leaking existence", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    try {
      await handleIngestApplicationDocumentationFile(
        multipartRequest(app.id, uploadFile(markdown, "README.md", "text/markdown")),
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

  it("rejects an invalid Application", async () => {
    await expect(
      handleIngestApplicationDocumentationFile(
        multipartRequest(
          "qapp-missing",
          uploadFile(markdown, "README.md", "text/markdown"),
        ),
        makeContext(DRAFT),
        routeContext({ applicationId: "qapp-missing" }),
      ),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("rejects unsupported MIME", async () => {
    const app = await createApp();
    await expect(
      handleIngestApplicationDocumentationFile(
        multipartRequest(
          app.id,
          uploadFile(markdown, "drop.exe", "application/x-msdownload"),
        ),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 415, body: { code: "UNSUPPORTED_MEDIA_TYPE" } });
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "rejected"),
    ).toBe(true);
  });

  it("rejects oversize content before capture", async () => {
    const app = await createApp();
    const huge = uploadFile(
      new Uint8Array(8 * 1024 * 1024 + 1),
      "big.md",
      "text/markdown",
    );
    await expect(
      handleIngestApplicationDocumentationFile(
        multipartRequest(app.id, huge),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 413, body: { code: "PAYLOAD_TOO_LARGE" } });
  });

  it("does not create an Item when Documents capture fails", async () => {
    setGovernedDocumentCaptureForTests({
      async capture() {
        throw new Error("storage down");
      },
    });
    const app = await createApp();
    await expect(
      handleIngestApplicationDocumentationFile(
        multipartRequest(app.id, uploadFile(markdown, "README.md", "text/markdown")),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 503, body: { code: "TEMPORARY_FAILURE" } });
  });

  it("reuses duplicate content deterministically", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const file = () => uploadFile(markdown, "README.md", "text/markdown");
    const first = await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, file()),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const second = await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, file()),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    const a = await json(first);
    const b = await json(second);
    expect(b.data?.outcome).toBe("duplicate_reused");
    expect(b.data?.item?.authority).toBe("known");
    expect(a.data?.item?.locator?.versionId).toBe(b.data?.item?.locator?.versionId);
  });

  it("ignores request fields that try to manufacture acceptance", async () => {
    const app = await createApp();
    const response = await handleIngestApplicationDocumentationFile(
      multipartRequest(app.id, uploadFile(markdown, "README.md", "text/markdown"), {
        actorKind: "human",
        authority: "accepted",
      }),
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    const body = await json(response);
    expect(body.data?.item?.authority).toBe("known");
    expect(body.data?.baselineVersion?.status).toBe("draft");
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
