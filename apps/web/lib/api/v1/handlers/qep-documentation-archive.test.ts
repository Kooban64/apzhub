import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sha256Hex } from "@apzhub/qep-application-baseline";
import { createQepApplicationRegistry } from "@apzhub/qep-applications";

import {
  buildZip,
  md,
} from "../../../../../../packages/qep-application-baseline/src/ingest/archive-fixtures";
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

import { POST as inspectUnauthenticated } from "@/app/api/v1/qep/applications/[applicationId]/documentation-archive-inspections/route";
import {
  handleCommitApplicationDocumentationArchive,
  handleInspectApplicationDocumentationArchive,
} from "./qep-documentation-archive";

const DRAFT = ["qep.baseline.read", "qep.baseline.draft"] as const;
const README = md("# Intent\n");

function uploadFile(bytes: Uint8Array, name: string, type: string): File {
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
      requestId: "req-archive",
      correlationId: "corr-archive",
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
    name: `Archive ${Math.random().toString(36).slice(2, 8)}`,
    key: `A${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

function multipartRequest(file: File) {
  const form = new FormData();
  form.set("file", file);
  return {
    headers: new Headers({ "content-type": "multipart/form-data; boundary=test" }),
    async formData() {
      return form;
    },
  } as unknown as NextRequest;
}

function jsonRequest(body: Record<string, unknown>) {
  return {
    async json() {
      return body;
    },
  } as unknown as NextRequest;
}

async function json(response: Response) {
  return (await response.json()) as {
    data?: {
      inspectionId?: string;
      state?: string;
      archivePersisted?: boolean;
      malwareScanning?: boolean;
      members?: Array<{
        path?: string;
        outcome?: string;
        exclusionOverridden?: boolean;
        item?: {
          authority?: string;
          origin?: string;
          locator?: { versionId?: string };
        };
      }>;
      baselineVersion?: { status?: string } | null;
      summary?: { included?: number; excluded?: number };
    };
    error?: { code?: string; message?: string };
  };
}

describe("AB-02.2-C Application-child archive inspect/select API", () => {
  beforeEach(() => {
    process.env.APZQEP_CORE_QE_PERSISTENCE_MODE = "memory";
    resetApplicationBaselineRuntimeForTests();
    setGovernedDocumentCaptureForTests({
      async capture(input) {
        return {
          documentId: "doc_archive1",
          versionId: "ver_archive1",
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

  it("rejects unauthenticated inspect at the route boundary", async () => {
    const response = await inspectUnauthenticated(
      new NextRequest(
        new URL(
          "/api/v1/qep/applications/qapp-x/documentation-archive-inspections",
          "http://localhost",
        ),
        { method: "POST" },
      ),
      { params: Promise.resolve({ applicationId: "qapp-x" }) },
    );
    expect(response.status).toBe(401);
  });

  it("inspects an archive without persisting it as authority", async () => {
    const app = await createApp();
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "node_modules/pkg/README.md", bytes: md("# dep\n") },
    ]);
    const response = await handleInspectApplicationDocumentationArchive(
      multipartRequest(uploadFile(zip, "project.zip", "application/zip")),
      makeContext(DRAFT),
      routeContext({ applicationId: app.id }),
    );
    expect(response.status).toBe(201);
    const body = await json(response);
    expect(body.data?.archivePersisted).toBe(false);
    expect(body.data?.malwareScanning).toBe(false);
    expect(body.data?.state).toBe("inspected");
    expect(body.data?.summary?.included).toBe(1);
    expect(body.data?.summary?.excluded).toBe(1);
    expect(body.data?.members?.find((row) => row.path === "README.md")?.outcome).toBe(
      "included",
    );
  });

  it("commits selected members through Documents pins without accepting", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "docs/spec.md", bytes: md("# Spec\n") },
    ]);
    const inspected = await handleInspectApplicationDocumentationArchive(
      multipartRequest(uploadFile(zip, "docs.zip", "application/zip")),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const inspectBody = await json(inspected);
    const committed = await handleCommitApplicationDocumentationArchive(
      jsonRequest({ memberPaths: ["docs/spec.md"] }),
      ctx,
      routeContext({
        applicationId: app.id,
        inspectionId: inspectBody.data?.inspectionId ?? "",
      }),
    );
    expect(committed.status).toBe(200);
    const body = await json(committed);
    expect(body.data?.archivePersisted).toBe(false);
    expect(body.data?.malwareScanning).toBe(false);
    expect(body.data?.state).toBe("succeeded");
    expect(body.data?.members?.[0]?.item?.authority).toBe("known");
    expect(body.data?.members?.[0]?.item?.origin).toBe("qep.ingest.archive_member");
    expect(body.data?.members?.[0]?.item?.locator?.versionId).toBe("ver_archive1");
    expect(body.data?.baselineVersion?.status).toBe("draft");
    expect(
      getApplicationBaselineAuditRecords().some((row) => row.outcome === "succeeded"),
    ).toBe(true);
  });

  it("fail-closes cross-tenant archive inspect", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    try {
      await handleInspectApplicationDocumentationArchive(
        multipartRequest(
          uploadFile(
            buildZip([{ name: "README.md", bytes: README }]),
            "a.zip",
            "application/zip",
          ),
        ),
        makeContext(DRAFT, API_TEST_TENANT_B),
        routeContext({ applicationId: app.id }),
      );
      expect.fail("expected cross-tenant rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(PlatformApiHttpError);
      expect((error as PlatformApiHttpError).status).toBe(404);
      expect((error as PlatformApiHttpError).body.message).toBe("Not found");
    }
  });

  it("rejects missing draft permission and manufactured acceptance fields", async () => {
    const app = await createApp();
    await expect(
      handleInspectApplicationDocumentationArchive(
        multipartRequest(
          uploadFile(
            buildZip([{ name: "README.md", bytes: README }]),
            "a.zip",
            "application/zip",
          ),
        ),
        makeContext(["qep.baseline.read"]),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
    await expect(
      handleCommitApplicationDocumentationArchive(
        jsonRequest({
          memberPaths: ["README.md"],
          authority: "accepted",
          actorKind: "human",
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id, inspectionId: "aqi_missing" }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
  });

  it("rejects path traversal archives", async () => {
    const app = await createApp();
    await expect(
      handleInspectApplicationDocumentationArchive(
        multipartRequest(
          uploadFile(
            buildZip([{ name: "../etc/passwd", bytes: README }]),
            "evil.zip",
            "application/zip",
          ),
        ),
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
