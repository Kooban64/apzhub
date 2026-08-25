import { describe, expect, it } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  ingestSingleFile,
  INGEST_ERROR_CODES,
  isApplicationBaselineIngestError,
  sha256Hex,
  type BaselineActorContext,
  type GovernedDocumentCapture,
} from "../index";

const HUMAN: BaselineActorContext = {
  tenantId: "tenant_a",
  actorId: "user_1",
  actorKind: "human",
  permissions: ["qep.baseline.read", "qep.baseline.draft"],
};

const bytes = new TextEncoder().encode("# Application intent\n");

function captureStub(
  overrides: Partial<Awaited<ReturnType<GovernedDocumentCapture["capture"]>>> = {},
): GovernedDocumentCapture & { calls: number } {
  const port = {
    calls: 0,
    async capture() {
      port.calls += 1;
      return {
        documentId: "doc_ingested1",
        versionId: "ver_ingested1",
        checksumHex: sha256Hex(bytes),
        checksumAlgorithm: "sha256" as const,
        byteLength: bytes.byteLength,
        mimeType: "text/markdown",
        displayFilename: "README.md",
        ...overrides,
      };
    },
  };
  return port;
}

function runtime(
  extras: {
    documents?: Parameters<typeof createApplicationBaselineService>[0]["documents"];
    applications?: Parameters<
      typeof createApplicationBaselineService
    >[0]["applications"];
  } = {},
) {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const service = createApplicationBaselineService({
    repository,
    actor: HUMAN,
    audit,
    events: createInMemoryBaselineEvents(),
    applications: extras.applications ?? { exists: async () => true },
    ...(extras.documents ? { documents: extras.documents } : {}),
  });
  return { service, repository, audit };
}

describe("AB-02.2-A single-file ingest", () => {
  it("captures, registers a known item, pins a draft set, and never accepts", async () => {
    const { service, audit } = runtime();
    const capture = captureStub();
    const result = await ingestSingleFile({
      service,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-ingest-1",
        filename: "README.md",
        declaredMimeType: "text/markdown",
        bytes,
      },
    });
    expect(result.outcome).toBe("registered");
    expect(result.createdDraft).toBe(true);
    expect(result.baselineVersion.status).toBe("draft");
    expect(result.item.authority).toBe("known");
    expect(result.item.authority).not.toBe("accepted");
    expect(result.item.locator.kind).toBe("platform_document");
    if (result.item.locator.kind === "platform_document") {
      expect(result.item.locator.versionId).toBe("ver_ingested1");
      expect(result.item.locator.integrity?.hex).toBe(sha256Hex(bytes));
    }
    expect(result.documentationSet.members).toHaveLength(1);
    expect(capture.calls).toBe(1);
    expect(audit.records.some((row) => row.outcome === "succeeded")).toBe(true);
  });

  it("reuses an existing Application item for the same checksum", async () => {
    const { service, audit } = runtime();
    const capture = captureStub();
    const first = await ingestSingleFile({
      service,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-dup-1",
        filename: "README.md",
        declaredMimeType: "text/markdown",
        bytes,
      },
    });
    const second = await ingestSingleFile({
      service,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-dup-2",
        filename: "README.md",
        declaredMimeType: "text/markdown",
        bytes,
      },
    });
    expect(second.outcome).toBe("duplicate_reused");
    expect(second.item.id).toBe(first.item.id);
    expect(second.createdDraft).toBe(false);
    expect(capture.calls).toBe(1);
  });

  it("does not create an Item when Documents capture fails", async () => {
    const { service, repository, audit } = runtime();
    await expect(
      ingestSingleFile({
        service,
        capture: {
          async capture() {
            throw new Error("storage unavailable");
          },
        },
        actor: HUMAN,
        audit,
        command: {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          actorId: "user_1",
          correlationId: "corr-cap-fail",
          filename: "README.md",
          declaredMimeType: "text/markdown",
          bytes,
        },
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.captureFailed });
    expect(await repository.listItems("tenant_a", "qapp-app1")).toEqual([]);
    expect(await repository.listVersions("tenant_a", "qapp-app1")).toEqual([]);
    expect(audit.records.some((row) => row.outcome === "rejected")).toBe(true);
  });

  it("does not report success when QEP registration fails after capture", async () => {
    const { service, repository, audit } = runtime({
      documents: {
        validatePlatformDocument: async () => ({ status: "not_found" }),
      },
    });
    let captured = false;
    await expect(
      ingestSingleFile({
        service,
        capture: {
          async capture() {
            captured = true;
            return {
              documentId: "doc_ingested1",
              versionId: "ver_ingested1",
              checksumHex: sha256Hex(bytes),
              checksumAlgorithm: "sha256",
              byteLength: bytes.byteLength,
              mimeType: "text/markdown",
            };
          },
        },
        actor: HUMAN,
        audit,
        command: {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          actorId: "user_1",
          correlationId: "corr-reg-fail",
          filename: "README.md",
          declaredMimeType: "text/markdown",
          bytes,
        },
      }),
    ).rejects.toSatisfy((error: unknown) => {
      return (
        isApplicationBaselineIngestError(error) &&
        error.code === INGEST_ERROR_CODES.registerFailed
      );
    });
    expect(captured).toBe(true);
    expect(await repository.listItems("tenant_a", "qapp-app1")).toEqual([]);
  });

  it("rejects unsupported MIME before capture", async () => {
    const { service, audit } = runtime();
    const capture = captureStub();
    await expect(
      ingestSingleFile({
        service,
        capture,
        actor: HUMAN,
        audit,
        command: {
          tenantId: "tenant_a",
          applicationId: "qapp-app1",
          actorId: "user_1",
          correlationId: "corr-mime",
          filename: "drop.exe",
          declaredMimeType: "application/octet-stream",
          bytes,
        },
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.unsupportedMime });
    expect(capture.calls).toBe(0);
  });
});
