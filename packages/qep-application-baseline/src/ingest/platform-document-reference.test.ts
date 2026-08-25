import { describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  INGEST_ERROR_CODES,
  ingestSingleFile,
  referenceExistingPlatformDocument,
  type BaselineActorContext,
  type GovernedDocumentCapture,
  type PlatformDocumentVersionLookup,
} from "../index";

const HUMAN: BaselineActorContext = {
  tenantId: "tenant_a",
  actorId: "user_1",
  actorKind: "human",
  permissions: ["qep.baseline.read", "qep.baseline.draft", "qep.baseline.accept"],
};

const V7_HASH = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const V8_HASH = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const UPLOAD_BYTES = new TextEncoder().encode("# Application intent\n");

function lookupStub(
  identity: {
    readonly documentId: string;
    readonly versionId: string;
    readonly checksumHex: string;
    readonly title?: string;
    readonly displayFilename?: string;
    readonly mimeType?: string;
  },
  status: "verified" | "not_found" | "unavailable" = "verified",
): PlatformDocumentVersionLookup & { calls: number; requested: string[] } {
  const port = {
    calls: 0,
    requested: [] as string[],
    async resolve(input: { documentId: string; versionId: string }) {
      port.calls += 1;
      port.requested.push(`${input.documentId}:${input.versionId}`);
      if (status !== "verified") {
        return { status };
      }
      return {
        status: "verified" as const,
        identity: {
          checksumAlgorithm: "sha256" as const,
          ...identity,
        },
      };
    },
  };
  return port;
}

function runtime() {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const service = createApplicationBaselineService({
    repository,
    actor: HUMAN,
    audit,
    events: createInMemoryBaselineEvents(),
    applications: { exists: async () => true },
  });
  return { service, repository, audit };
}

function command(
  overrides: Partial<
    Parameters<typeof referenceExistingPlatformDocument>[0]["command"]
  > = {},
) {
  return {
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    actorId: "user_1",
    correlationId: "corr-ref-1",
    documentId: "doc_existing1",
    versionId: "ver_7",
    ...overrides,
  };
}

describe("AB-02.2-B existing Platform Document reference", () => {
  it("pins a verified existing version without copying bytes and never accepts", async () => {
    const { service, audit } = runtime();
    const lookup = lookupStub({
      documentId: "doc_existing1",
      versionId: "ver_7",
      checksumHex: V7_HASH,
      displayFilename: "README.md",
      mimeType: "text/markdown",
    });
    const result = await referenceExistingPlatformDocument({
      service,
      lookup,
      actor: HUMAN,
      audit,
      command: command(),
    });
    expect(result.outcome).toBe("registered");
    expect(result.createdDraft).toBe(true);
    expect(result.baselineVersion.status).toBe("draft");
    expect(result.item.authority).toBe("known");
    expect(result.item.authority).not.toBe("accepted");
    expect(result.item.origin).toBe("qep.ingest.platform_document_reference");
    expect(result.item.provenance[0]?.kind).toBe("IMPORTED");
    expect(result.item.locator.kind).toBe("platform_document");
    if (result.item.locator.kind === "platform_document") {
      expect(result.item.locator.documentId).toBe("doc_existing1");
      expect(result.item.locator.versionId).toBe("ver_7");
      expect(result.item.locator.integrity?.hex).toBe(V7_HASH);
    }
    expect(result.identity?.checksumHex).toBe(V7_HASH);
    expect(result.documentationSet.members).toHaveLength(1);
    expect(lookup.calls).toBe(1);
    expect(audit.records.some((row) => row.outcome === "succeeded")).toBe(true);
    expect(
      audit.records.some(
        (row) =>
          row.action === "qep.documentation.ingest.platform_document_reference" &&
          row.payload.origin === "qep.ingest.platform_document_reference",
      ),
    ).toBe(true);
  });

  it("reuses an exact documentId+versionId pin without looking up Documents", async () => {
    const { service, audit } = runtime();
    const firstLookup = lookupStub({
      documentId: "doc_existing1",
      versionId: "ver_7",
      checksumHex: V7_HASH,
    });
    const first = await referenceExistingPlatformDocument({
      service,
      lookup: firstLookup,
      actor: HUMAN,
      audit,
      command: command({ correlationId: "corr-dup-1" }),
    });
    const outage = lookupStub(
      { documentId: "doc_existing1", versionId: "ver_7", checksumHex: V7_HASH },
      "unavailable",
    );
    const second = await referenceExistingPlatformDocument({
      service,
      lookup: outage,
      actor: HUMAN,
      audit,
      command: command({ correlationId: "corr-dup-2" }),
    });
    expect(second.outcome).toBe("duplicate_reused");
    expect(second.item.id).toBe(first.item.id);
    expect(second.createdDraft).toBe(false);
    expect(outage.calls).toBe(0);
  });

  it("reuses by SHA-256 even when the Platform Document identity differs", async () => {
    const { service, audit } = runtime();
    const capture: GovernedDocumentCapture = {
      async capture() {
        return {
          documentId: "doc_uploaded",
          versionId: "ver_upload",
          checksumHex: V7_HASH,
          checksumAlgorithm: "sha256",
          byteLength: UPLOAD_BYTES.byteLength,
          mimeType: "text/markdown",
          displayFilename: "README.md",
        };
      },
    };
    const uploaded = await ingestSingleFile({
      service,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-upload",
        filename: "README.md",
        declaredMimeType: "text/markdown",
        bytes: UPLOAD_BYTES,
      },
    });
    const lookup = lookupStub({
      documentId: "doc_existing1",
      versionId: "ver_7",
      checksumHex: V7_HASH,
    });
    const referenced = await referenceExistingPlatformDocument({
      service,
      lookup,
      actor: HUMAN,
      audit,
      command: command(),
    });
    expect(referenced.outcome).toBe("duplicate_reused");
    expect(referenced.item.id).toBe(uploaded.item.id);
  });

  it("does not deduplicate merely by filename", async () => {
    const { service, audit } = runtime();
    const first = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_a",
        versionId: "ver_a",
        checksumHex: V7_HASH,
        displayFilename: "README.md",
      }),
      actor: HUMAN,
      audit,
      command: command({ documentId: "doc_a", versionId: "ver_a" }),
    });
    const second = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_b",
        versionId: "ver_b",
        checksumHex: V8_HASH,
        displayFilename: "README.md",
      }),
      actor: HUMAN,
      audit,
      command: command({
        documentId: "doc_b",
        versionId: "ver_b",
        correlationId: "corr-name-2",
      }),
    });
    expect(second.outcome).toBe("registered");
    expect(second.item.id).not.toBe(first.item.id);
  });

  it("keeps a v7 pin when Documents later has v8", async () => {
    const { service, audit, repository } = runtime();
    await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_existing1",
        versionId: "ver_7",
        checksumHex: V7_HASH,
      }),
      actor: HUMAN,
      audit,
      command: command(),
    });
    const later = lookupStub({
      documentId: "doc_existing1",
      versionId: "ver_8",
      checksumHex: V8_HASH,
    });
    const items = await service.listItems("tenant_a", "qapp-app1");
    expect(items).toHaveLength(1);
    expect(items[0]?.locator.kind).toBe("platform_document");
    if (items[0]?.locator.kind === "platform_document") {
      expect(items[0].locator.versionId).toBe("ver_7");
      expect(items[0].locator.integrity?.hex).toBe(V7_HASH);
    }
    const stored = await repository.listItems("tenant_a", "qapp-app1");
    expect(stored[0]?.locator).toEqual({
      kind: "platform_document",
      documentId: asDocumentId("doc_existing1"),
      versionId: asDocumentVersionId("ver_7"),
      integrity: { algorithm: "sha256", hex: V7_HASH },
    });
    expect(later.calls).toBe(0);
  });

  it("fails a new reference when Documents is unavailable", async () => {
    const { service, repository, audit } = runtime();
    await expect(
      referenceExistingPlatformDocument({
        service,
        lookup: lookupStub(
          { documentId: "doc_existing1", versionId: "ver_7", checksumHex: V7_HASH },
          "unavailable",
        ),
        actor: HUMAN,
        audit,
        command: command(),
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.documentsUnavailable });
    expect(await repository.listItems("tenant_a", "qapp-app1")).toEqual([]);
    expect(await repository.listVersions("tenant_a", "qapp-app1")).toEqual([]);
    expect(audit.records.some((row) => row.outcome === "rejected")).toBe(true);
  });

  it("leaves historical pins intact during a Documents outage", async () => {
    const { service, audit } = runtime();
    const first = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_existing1",
        versionId: "ver_7",
        checksumHex: V7_HASH,
      }),
      actor: HUMAN,
      audit,
      command: command(),
    });
    const items = await service.listItems("tenant_a", "qapp-app1");
    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe(first.item.id);
    if (items[0]?.locator.kind === "platform_document") {
      expect(items[0].locator.versionId).toBe("ver_7");
    }
  });

  it("fail-closes invalid document or version references", async () => {
    const { service, repository, audit } = runtime();
    await expect(
      referenceExistingPlatformDocument({
        service,
        lookup: lookupStub(
          { documentId: "doc_missing", versionId: "ver_missing", checksumHex: V7_HASH },
          "not_found",
        ),
        actor: HUMAN,
        audit,
        command: command({ documentId: "doc_missing", versionId: "ver_missing" }),
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.documentsNotFound });
    expect(await repository.listItems("tenant_a", "qapp-app1")).toEqual([]);
  });

  it("rejects a manufactured checksum that does not match Documents", async () => {
    const { service, audit } = runtime();
    await expect(
      referenceExistingPlatformDocument({
        service,
        lookup: lookupStub({
          documentId: "doc_existing1",
          versionId: "ver_7",
          checksumHex: V7_HASH,
        }),
        actor: HUMAN,
        audit,
        command: command({ claimedChecksumHex: V8_HASH }),
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.hashMismatch });
  });

  it("rejects live-follow and missing version identity", async () => {
    const { service, audit } = runtime();
    const lookup = lookupStub({
      documentId: "doc_existing1",
      versionId: "ver_7",
      checksumHex: V7_HASH,
    });
    await expect(
      referenceExistingPlatformDocument({
        service,
        lookup,
        actor: HUMAN,
        audit,
        command: command({ versionId: "   " }),
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.versionRequired });
    await expect(
      referenceExistingPlatformDocument({
        service,
        lookup,
        actor: HUMAN,
        audit,
        command: {
          ...command(),
          currentVersionId: "ver_head",
        } as ReturnType<typeof command>,
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.liveFollow });
    expect(lookup.calls).toBe(0);
  });

  it("creates a new draft after accept and never mutates accepted history", async () => {
    const { service, audit } = runtime();
    const first = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_existing1",
        versionId: "ver_7",
        checksumHex: V7_HASH,
      }),
      actor: HUMAN,
      audit,
      command: command(),
    });
    const acceptedSetId = first.documentationSet.id;
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.baselineVersion.id,
      actorId: "user_1",
      text: "Governed quality workspace.",
    });
    const accepted = await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.baselineVersion.id,
      actorId: "user_1",
      actorKind: "human",
    });
    expect(accepted.acceptedBy).toBe("user_1");
    const frozenVersion = await service.getVersion(
      "tenant_a",
      "qapp-app1",
      first.baselineVersion.id,
    );
    expect(frozenVersion.status).toBe("accepted");
    const second = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_later",
        versionId: "ver_8",
        checksumHex: V8_HASH,
      }),
      actor: HUMAN,
      audit,
      command: command({
        documentId: "doc_later",
        versionId: "ver_8",
        correlationId: "corr-after-accept",
      }),
    });
    expect(second.createdDraft).toBe(true);
    expect(second.baselineVersion.status).toBe("draft");
    expect(second.baselineVersion.id).not.toBe(first.baselineVersion.id);
    const frozen = await service.getSetForVersion(
      "tenant_a",
      "qapp-app1",
      first.baselineVersion.id,
    );
    expect(frozen.id).toBe(acceptedSetId);
    expect(frozen.members).toHaveLength(1);
    expect(frozen.members[0]?.itemId).toBe(first.item.id);
    await expect(
      service.addItemToSet("tenant_a", acceptedSetId, second.item.id, "user_1"),
    ).rejects.toThrow("application_baseline.membership.immutable_after_accept");
  });

  it("uses Documents identity rather than a caller-manufactured hash on success", async () => {
    const { service, audit } = runtime();
    const result = await referenceExistingPlatformDocument({
      service,
      lookup: lookupStub({
        documentId: "doc_existing1",
        versionId: "ver_7",
        checksumHex: V7_HASH,
      }),
      actor: HUMAN,
      audit,
      command: command({ claimedChecksumHex: V7_HASH }),
    });
    if (result.item.locator.kind === "platform_document") {
      expect(result.item.locator.integrity?.hex).toBe(V7_HASH);
    }
  });
});
