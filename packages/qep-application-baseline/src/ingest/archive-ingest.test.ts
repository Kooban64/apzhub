import { describe, expect, it } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryArchiveInspectionStore,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  commitArchiveInspection,
  inspectArchive,
  inspectArchiveForIngest,
  INGEST_ERROR_CODES,
  matchDefaultExclusionPolicy,
  sha256Hex,
  type BaselineActorContext,
  type GovernedDocumentCapture,
} from "../index";
import { buildTarGz, buildTarSymlink, buildZip, md } from "./archive-fixtures";

const HUMAN: BaselineActorContext = {
  tenantId: "tenant_a",
  actorId: "user_1",
  actorKind: "human",
  permissions: ["qep.baseline.read", "qep.baseline.draft", "qep.baseline.accept"],
};

const README = md("# Application intent\n");

function captureStub(): GovernedDocumentCapture & {
  calls: number;
  copied: Uint8Array[];
} {
  const port = {
    calls: 0,
    copied: [] as Uint8Array[],
    async capture(input: { bytes: Uint8Array; displayFilename: string }) {
      port.calls += 1;
      port.copied.push(input.bytes);
      return {
        documentId: `doc_${port.calls}`,
        versionId: `ver_${port.calls}`,
        checksumHex: sha256Hex(input.bytes),
        checksumAlgorithm: "sha256" as const,
        byteLength: input.bytes.byteLength,
        mimeType: "text/markdown",
        displayFilename: input.displayFilename,
      };
    },
  };
  return port;
}

function runtime() {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const store = createInMemoryArchiveInspectionStore();
  const service = createApplicationBaselineService({
    repository,
    actor: HUMAN,
    audit,
    events: createInMemoryBaselineEvents(),
    applications: { exists: async () => true },
  });
  return { service, repository, audit, store };
}

describe("AB-02.2-C archive inspect/select", () => {
  it("inspects a valid zip without persisting the archive as authority", () => {
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "docs/architecture.md", bytes: md("# Architecture\n") },
      { name: "node_modules/pkg/index.js", bytes: md("module.exports=1") },
    ]);
    const manifest = inspectArchive({ filename: "project.zip", bytes: zip });
    expect(manifest.structuralInspection).toBe("passed");
    expect(manifest.malwareScanning).toBe(false);
    expect(manifest.members.find((row) => row.path === "README.md")?.outcome).toBe(
      "included",
    );
    expect(
      manifest.members.find((row) => row.path === "node_modules/pkg/index.js")?.outcome,
    ).toBe("excluded");
    expect(matchDefaultExclusionPolicy("public/docs/spec.md").excluded).toBe(false);
    expect(matchDefaultExclusionPolicy("generated/overview.md").excluded).toBe(false);
  });

  it("does not assume every vendor/public/generated path is unoverridable noise", () => {
    expect(matchDefaultExclusionPolicy("vendor/pkg/x.md").excluded).toBe(true);
    expect(matchDefaultExclusionPolicy("vendor/pkg/x.md").reason).toContain(
      "directory:vendor",
    );
    expect(matchDefaultExclusionPolicy("docs/public-api.md").excluded).toBe(false);
  });

  it("rejects path traversal and absolute paths", () => {
    expect(() =>
      inspectArchive({
        filename: "evil.zip",
        bytes: buildZip([{ name: "../etc/passwd", bytes: README }]),
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveUnsafePath);
    expect(() =>
      inspectArchive({
        filename: "evil.zip",
        bytes: buildZip([{ name: "/tmp/x.md", bytes: README }]),
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveUnsafePath);
  });

  it("rejects tar symlink escape", () => {
    expect(() =>
      inspectArchive({
        filename: "link.tar.gz",
        bytes: buildTarSymlink("docs/readme.md", "/etc/passwd"),
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveLinkEscape);
  });

  it("rejects member-count and expanded-size limits", () => {
    const many = Array.from({ length: 5 }, (_, index) => ({
      name: `doc-${index}.md`,
      bytes: README,
    }));
    expect(() =>
      inspectArchive({
        filename: "many.zip",
        bytes: buildZip(many),
        limits: { maxMemberCount: 3 },
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveMemberLimit);
    expect(() =>
      inspectArchive({
        filename: "big.zip",
        bytes: buildZip([{ name: "README.md", bytes: README }]),
        limits: { maxExpandedBytes: 1 },
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveExpandedLimit);
  });

  it("rejects a decompression bomb using an explicit ratio limit", () => {
    const zeros = new Uint8Array(200_000);
    expect(() =>
      inspectArchive({
        filename: "bomb.zip",
        bytes: buildZip([{ name: "zeros.md", bytes: zeros, deflate: true }]),
        limits: {
          bombFloorBytes: 1000,
          maxCompressionRatio: 2,
          maxExpandedBytes: 10_000_000,
          maxMemberBytes: 10_000_000,
        },
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveBomb);
  });

  it("rejects malformed archives", () => {
    expect(() =>
      inspectArchive({
        filename: "bad.zip",
        bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]),
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveMalformed);
  });

  it("rejects encrypted zip members", () => {
    expect(() =>
      inspectArchive({
        filename: "secret.zip",
        bytes: buildZip([{ name: "README.md", bytes: README, encrypted: true }]),
      }),
    ).toThrowError(INGEST_ERROR_CODES.archiveEncrypted);
  });

  it("marks nested archives and binaries unsupported without persisting them", () => {
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "inner.zip", bytes: buildZip([{ name: "x.md", bytes: README }]) },
      { name: "tool.exe", bytes: new Uint8Array([0x4d, 0x5a]) },
    ]);
    const manifest = inspectArchive({ filename: "docs.zip", bytes: zip });
    expect(manifest.members.find((row) => row.path === "inner.zip")?.outcome).toBe(
      "unsupported",
    );
    expect(manifest.members.find((row) => row.path === "tool.exe")?.outcome).toBe(
      "unsupported",
    );
  });

  it("marks duplicate member content without creating two authority objects on commit", async () => {
    const { service, store, audit } = runtime();
    const capture = captureStub();
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "docs/README.md", bytes: README },
    ]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-dup",
        filename: "docs.zip",
        bytes: zip,
      },
    });
    expect(
      inspected.manifest.members.find((row) => row.path === "docs/README.md")?.outcome,
    ).toBe("duplicate");
    const committed = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-dup-commit",
        inspectionId: inspected.inspectionId,
      },
    });
    expect(committed.state).toBe("succeeded");
    expect(committed.baselineVersion?.status).toBe("draft");
    const items = await service.listItems("tenant_a", "qapp-app1");
    expect(items).toHaveLength(1);
    expect(items[0]?.origin).toBe("qep.ingest.archive_member");
    expect(items[0]?.claims).toContain("memberPath=README.md");
    expect(items[0]?.claims).toContain(
      `archiveSha256=${inspected.manifest.checksumHex}`,
    );
    expect(capture.calls).toBe(1);
  });

  it("commits selected members through Platform Documents and not the archive blob", async () => {
    const { service, store, audit, repository } = runtime();
    const capture = captureStub();
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "docs/api.yaml", bytes: md("openapi: 3.0.0\n") },
      { name: "node_modules/pkg/README.md", bytes: md("# dep\n") },
    ]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-sel",
        filename: "project.zip",
        bytes: zip,
      },
    });
    const committed = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-sel-commit",
        inspectionId: inspected.inspectionId,
        memberPaths: ["docs/api.yaml"],
      },
    });
    expect(committed.state).toBe("succeeded");
    expect(committed.members).toHaveLength(1);
    expect(committed.members[0]?.outcome).toBe("registered");
    expect(committed.members[0]?.item?.authority).toBe("known");
    expect(committed.members[0]?.item?.authority).not.toBe("accepted");
    expect(capture.calls).toBe(1);
    expect(new TextDecoder().decode(capture.copied[0]!)).toContain("openapi");
    const items = await repository.listItems("tenant_a", "qapp-app1");
    expect(items).toHaveLength(1);
    expect(items[0]?.locator.kind).toBe("platform_document");
    if (items[0]?.locator.kind === "platform_document") {
      expect(items[0].locator.documentId).toBeTruthy();
      expect(items[0].locator.versionId).toBeTruthy();
      expect(items[0].locator.integrity?.hex).toBe(sha256Hex(md("openapi: 3.0.0\n")));
    }
  });

  it("audits an explicit exclusion override and still cannot accept", async () => {
    const { service, store, audit } = runtime();
    const capture = captureStub();
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "vendor/notes.md", bytes: md("# Vendor notes that are actually docs\n") },
    ]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-ov",
        filename: "pack.zip",
        bytes: zip,
      },
    });
    expect(
      inspected.manifest.members.find((row) => row.path === "vendor/notes.md")?.outcome,
    ).toBe("excluded");
    const committed = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-ov-commit",
        inspectionId: inspected.inspectionId,
        memberPaths: ["vendor/notes.md"],
      },
    });
    expect(committed.members[0]?.outcome).toBe("registered");
    expect(committed.members[0]?.exclusionOverridden).toBe(true);
    expect(committed.members[0]?.item?.authority).toBe("known");
    expect(
      audit.records.some((row) => row.payload.phase === "exclusion_override"),
    ).toBe(true);
  });

  it("does not treat excluded or quarantined material as Baseline authority", async () => {
    const { service, store, audit } = runtime();
    const capture = captureStub();
    const zip = buildZip([{ name: "node_modules/x.md", bytes: README }]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-ex",
        filename: "noise.zip",
        bytes: zip,
      },
    });
    const committed = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-ex-commit",
        inspectionId: inspected.inspectionId,
      },
    });
    expect(committed.createdDraft).toBe(false);
    expect(await service.listItems("tenant_a", "qapp-app1")).toEqual([]);
    expect(capture.calls).toBe(0);
  });

  it("retries do not create duplicate authority objects", async () => {
    const { service, store, audit } = runtime();
    const capture = captureStub();
    const zip = buildZip([{ name: "README.md", bytes: README }]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-id",
        filename: "once.zip",
        bytes: zip,
      },
    });
    const command = {
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      actorId: "user_1",
      correlationId: "corr-id-commit",
      inspectionId: inspected.inspectionId,
    };
    const first = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command,
    });
    const second = await commitArchiveInspection({
      service,
      store,
      capture,
      actor: HUMAN,
      audit,
      command: { ...command, correlationId: "corr-id-retry" },
    });
    expect(first.members[0]?.outcome).toBe("registered");
    expect(second.members[0]?.outcome).toBe("duplicate_reused");
    expect(second.members[0]?.item?.id).toBe(first.members[0]?.item?.id);
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(1);
  });

  it("reports partial rather than full success when a selected member fails", async () => {
    const { service, store, audit } = runtime();
    let calls = 0;
    const zip = buildZip([
      { name: "README.md", bytes: README },
      { name: "docs/spec.md", bytes: md("# Spec\n") },
    ]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-part",
        filename: "two.zip",
        bytes: zip,
      },
    });
    const committed = await commitArchiveInspection({
      service,
      store,
      capture: {
        async capture(input) {
          calls += 1;
          if (input.displayFilename === "spec.md") {
            throw new Error("storage down");
          }
          return {
            documentId: "doc_ok",
            versionId: "ver_ok",
            checksumHex: sha256Hex(input.bytes),
            checksumAlgorithm: "sha256",
            byteLength: input.bytes.byteLength,
            mimeType: "text/markdown",
            displayFilename: input.displayFilename,
          };
        },
      },
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-part-commit",
        inspectionId: inspected.inspectionId,
      },
    });
    expect(committed.state).toBe("partial");
    expect(committed.members.some((row) => row.outcome === "registered")).toBe(true);
    expect(committed.members.some((row) => row.outcome === "failed")).toBe(true);
    expect(calls).toBe(2);
  });

  it("inspects tar.gz and fail-closes cross-application inspection ids", async () => {
    const { service, store, audit } = runtime();
    const tgz = buildTarGz([{ name: "docs/adr-001.md", bytes: md("# ADR\n") }]);
    const inspected = await inspectArchiveForIngest({
      service,
      store,
      actor: HUMAN,
      audit,
      command: {
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        actorId: "user_1",
        correlationId: "corr-tar",
        filename: "docs.tar.gz",
        bytes: tgz,
      },
    });
    expect(inspected.manifest.format).toBe("tar.gz");
    await expect(
      commitArchiveInspection({
        service,
        store,
        capture: captureStub(),
        actor: HUMAN,
        audit,
        command: {
          tenantId: "tenant_a",
          applicationId: "qapp-other",
          actorId: "user_1",
          correlationId: "corr-iso",
          inspectionId: inspected.inspectionId,
        },
      }),
    ).rejects.toMatchObject({ code: INGEST_ERROR_CODES.inspectionNotFound });
  });
});
