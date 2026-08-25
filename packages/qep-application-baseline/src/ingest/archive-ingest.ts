import { randomUUID } from "node:crypto";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import type { ApplicationBaselineService } from "../service-contract";
import type {
  ApplicationBaselineVersion,
  DocumentationItem,
  DocumentationSet,
} from "../models";
import type { BaselineActorContext, BaselineAuditSink } from "../application/ports";
import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";
import {
  extractArchiveMemberBytes,
  inspectArchive,
  type ArchiveInspectionManifest,
  type ArchiveMemberManifest,
} from "./archive-inspect";
import type { ArchiveLimits } from "./archive-limits";
import { QEP_ARCHIVE_INSPECTION_TTL_MS } from "./archive-limits";
import {
  createInMemoryArchiveInspectionStore,
  type ArchiveInspectionRecord,
  type ArchiveInspectionStore,
  type ArchiveIngestOperationState,
} from "./archive-store";
import { ensureDraftBaselineVersion } from "./ensure-draft";
import { inspectSingleFile, inspectionPermitsDocumentationUse } from "./inspect";
import { resolveIngestKind } from "./kind-suggestion";
import type { GovernedDocumentCapture } from "./single-file-ingest";

export type ArchiveMemberCommitResult = {
  readonly path: string;
  readonly outcome:
    | "registered"
    | "duplicate_reused"
    | "excluded"
    | "unsupported"
    | "failed"
    | "quarantined";
  readonly exclusionOverridden?: boolean;
  readonly item?: DocumentationItem;
  readonly reason?: string;
};

export type InspectArchiveIngestResult = {
  readonly inspectionId: string;
  readonly state: ArchiveIngestOperationState;
  readonly manifest: ArchiveInspectionManifest;
};

export type CommitArchiveIngestResult = {
  readonly inspectionId: string;
  readonly state: Extract<
    ArchiveIngestOperationState,
    "succeeded" | "partial" | "failed"
  >;
  readonly members: readonly ArchiveMemberCommitResult[];
  readonly baselineVersion?: ApplicationBaselineVersion;
  readonly documentationSet?: DocumentationSet;
  readonly createdDraft: boolean;
  readonly malwareScanning: false;
};

function itemMatchesChecksum(item: DocumentationItem, checksumHex: string): boolean {
  if (item.locator.kind !== "platform_document") {
    return false;
  }
  return item.locator.integrity?.hex === checksumHex;
}

async function recordArchiveAudit(
  audit: BaselineAuditSink | undefined,
  actor: BaselineActorContext,
  input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly correlationId: string;
  },
  outcome: "succeeded" | "rejected",
  payload: Readonly<Record<string, unknown>>,
  reason?: string,
): Promise<void> {
  if (!audit) {
    return;
  }
  await audit.record({
    action: "qep.documentation.ingest.archive",
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    actorId: actor.actorId,
    actorKind: actor.actorKind,
    permission: "qep.baseline.draft",
    outcome,
    ...(reason ? { reason } : {}),
    correlationId: input.correlationId,
    payload,
  });
}

function existingChecksums(items: readonly DocumentationItem[]): Set<string> {
  const hashes = new Set<string>();
  for (const item of items) {
    if (item.locator.kind === "platform_document" && item.locator.integrity?.hex) {
      hashes.add(item.locator.integrity.hex);
    }
  }
  return hashes;
}

export async function inspectArchiveForIngest(input: {
  readonly service: ApplicationBaselineService;
  readonly store: ArchiveInspectionStore;
  readonly actor: BaselineActorContext;
  readonly audit?: BaselineAuditSink;
  readonly command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly filename: string;
    readonly bytes: Uint8Array;
    readonly organisationId?: string;
    readonly limits?: Partial<ArchiveLimits>;
  };
}): Promise<InspectArchiveIngestResult> {
  const { service, store, actor, audit, command } = input;
  try {
    const items = await service.listItems(command.tenantId, command.applicationId);
    const manifest = inspectArchive({
      filename: command.filename,
      bytes: command.bytes,
      ...(command.limits ? { limits: command.limits } : {}),
      existingChecksums: existingChecksums(items),
    });
    const now = Date.now();
    const record: ArchiveInspectionRecord = {
      id: `aqi_${randomUUID().replace(/-/g, "").slice(0, 24)}`,
      tenantId: command.tenantId,
      applicationId: command.applicationId,
      actorId: command.actorId,
      correlationId: command.correlationId,
      ...(command.organisationId ? { organisationId: command.organisationId } : {}),
      createdAt: now,
      expiresAt: now + QEP_ARCHIVE_INSPECTION_TTL_MS,
      state: "inspected",
      archiveFilename: manifest.filename,
      archiveBytes: command.bytes,
      format: manifest.format,
      manifest,
    };
    await store.save(record);
    await recordArchiveAudit(audit, actor, command, "succeeded", {
      phase: "inspect",
      inspectionId: record.id,
      archiveChecksumHex: manifest.checksumHex,
      format: manifest.format,
      summary: manifest.summary,
      malwareScanning: false,
      structuralInspection: "passed",
    });
    return {
      inspectionId: record.id,
      state: "inspected",
      manifest,
    };
  } catch (error) {
    const reason =
      error instanceof ApplicationBaselineIngestError
        ? error.code
        : error instanceof Error
          ? error.message
          : INGEST_ERROR_CODES.archiveMalformed;
    await recordArchiveAudit(
      audit,
      actor,
      command,
      "rejected",
      { phase: "inspect", filename: command.filename },
      reason,
    );
    throw error;
  }
}

async function pinMember(input: {
  readonly service: ApplicationBaselineService;
  readonly capture: GovernedDocumentCapture;
  readonly command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly organisationId?: string;
  };
  readonly path: string;
  readonly bytes: Uint8Array;
  readonly mimeType: string;
  readonly checksumHex: string;
  readonly archiveChecksumHex: string;
  readonly exclusionOverridden: boolean;
}): Promise<{ item: DocumentationItem; outcome: "registered" | "duplicate_reused" }> {
  const existingItems = await input.service.listItems(
    input.command.tenantId,
    input.command.applicationId,
  );
  const duplicate = existingItems.find((item) =>
    itemMatchesChecksum(item, input.checksumHex),
  );
  if (duplicate) {
    if (duplicate.authority === "accepted") {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
    }
    return { item: duplicate, outcome: "duplicate_reused" };
  }

  const captured = await input.capture.capture({
    tenantId: input.command.tenantId,
    userId: input.command.actorId,
    correlationId: input.command.correlationId,
    ...(input.command.organisationId
      ? { organisationId: input.command.organisationId }
      : {}),
    title: input.path.split("/").pop() || input.path,
    displayFilename: input.path.split("/").pop() || input.path,
    mimeType: input.mimeType,
    bytes: input.bytes,
    maxBytes: input.bytes.byteLength,
  });

  const item = await input.service.createItem({
    tenantId: input.command.tenantId,
    applicationId: input.command.applicationId,
    kind: resolveIngestKind(input.path, input.mimeType),
    locator: {
      kind: "platform_document",
      documentId: asDocumentId(captured.documentId),
      versionId: asDocumentVersionId(captured.versionId),
      integrity: {
        algorithm: "sha256",
        hex: captured.checksumHex,
      },
    },
    actorId: input.command.actorId,
    origin: "qep.ingest.archive_member",
    claims: `archiveSha256=${input.archiveChecksumHex}; memberPath=${input.path}`,
  });
  if (item.authority === "accepted") {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
  }
  return { item, outcome: "registered" };
}

export async function commitArchiveInspection(input: {
  readonly service: ApplicationBaselineService;
  readonly store: ArchiveInspectionStore;
  readonly capture: GovernedDocumentCapture;
  readonly actor: BaselineActorContext;
  readonly audit?: BaselineAuditSink;
  readonly command: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly inspectionId: string;
    readonly memberPaths?: readonly string[];
    readonly limits?: Partial<ArchiveLimits>;
  };
}): Promise<CommitArchiveIngestResult> {
  const { service, store, capture, actor, audit, command } = input;
  const record = await store.get(command.tenantId, command.inspectionId);
  if (!record || record.applicationId !== command.applicationId) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.inspectionNotFound);
  }
  if (
    record.state !== "inspected" &&
    record.state !== "partial" &&
    record.state !== "succeeded"
  ) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.inspectionNotReady);
  }

  const byPath = new Map(
    record.manifest.members.map((member) => [member.path, member]),
  );
  const selectedPaths =
    command.memberPaths && command.memberPaths.length > 0
      ? command.memberPaths
      : record.manifest.members
          .filter(
            (member) => member.outcome === "included" || member.outcome === "duplicate",
          )
          .map((member) => member.path);

  const results: ArchiveMemberCommitResult[] = [];
  const itemsToPin: DocumentationItem[] = [];

  try {
    for (const path of selectedPaths) {
      const listed: ArchiveMemberManifest | undefined = byPath.get(path);
      if (!listed) {
        results.push({
          path,
          outcome: "failed",
          reason: INGEST_ERROR_CODES.archiveMalformed,
        });
        continue;
      }
      if (listed.outcome === "unsupported") {
        results.push({
          path,
          outcome: "unsupported",
          reason: listed.reason,
        });
        continue;
      }
      if (listed.outcome === "quarantined") {
        results.push({
          path,
          outcome: "quarantined",
          reason: listed.reason,
        });
        continue;
      }
      if (listed.outcome === "failed") {
        results.push({
          path,
          outcome: "failed",
          reason: listed.reason,
        });
        continue;
      }
      const override = listed.outcome === "excluded";
      try {
        const bytes = extractArchiveMemberBytes({
          format: record.format,
          bytes: record.archiveBytes,
          memberPath: path,
          ...(command.limits ? { limits: command.limits } : {}),
        });
        const inspection = inspectSingleFile({
          filename: path,
          bytes,
          overrideDefaultExclusion: override,
        });
        if (
          !inspectionPermitsDocumentationUse(inspection) ||
          inspection.status !== "released"
        ) {
          results.push({
            path,
            outcome: override ? "excluded" : "failed",
            reason:
              inspection.status === "rejected"
                ? inspection.code
                : INGEST_ERROR_CODES.quarantined,
            ...(override ? { exclusionOverridden: false } : {}),
          });
          continue;
        }
        const pinned = await pinMember({
          service,
          capture,
          command: {
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            actorId: command.actorId,
            correlationId: command.correlationId,
            ...(record.organisationId ? { organisationId: record.organisationId } : {}),
          },
          path,
          bytes,
          mimeType: inspection.mimeType,
          checksumHex: inspection.checksumHex,
          archiveChecksumHex: record.manifest.checksumHex,
          exclusionOverridden: override,
        });
        itemsToPin.push(pinned.item);
        results.push({
          path,
          outcome: pinned.outcome,
          item: pinned.item,
          ...(override ? { exclusionOverridden: true } : {}),
        });
        if (override) {
          await recordArchiveAudit(audit, actor, command, "succeeded", {
            phase: "exclusion_override",
            inspectionId: record.id,
            memberPath: path,
            archiveChecksumHex: record.manifest.checksumHex,
          });
        }
      } catch (error) {
        results.push({
          path,
          outcome: "failed",
          reason:
            error instanceof ApplicationBaselineIngestError
              ? error.code
              : INGEST_ERROR_CODES.captureFailed,
        });
      }
    }

    const registered = results.filter(
      (row) => row.outcome === "registered" || row.outcome === "duplicate_reused",
    );
    let createdDraft = false;
    let baselineVersion: ApplicationBaselineVersion | undefined;
    let documentationSet: DocumentationSet | undefined;
    if (registered.length > 0) {
      const draft = await ensureDraftBaselineVersion(service, command);
      createdDraft = draft.createdDraft;
      baselineVersion = draft.version;
      const setId = draft.version.documentationSetId;
      if (!setId) {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
      }
      const uniqueIds = [...new Set(registered.map((row) => row.item!.id))];
      for (const itemId of uniqueIds) {
        documentationSet = await service.addItemToSet(
          command.tenantId,
          setId,
          itemId,
          command.actorId,
        );
      }
    }

    const failures = results.filter(
      (row) =>
        row.outcome === "failed" ||
        row.outcome === "quarantined" ||
        (command.memberPaths &&
          command.memberPaths.includes(row.path) &&
          (row.outcome === "unsupported" || row.outcome === "excluded")),
    );
    const state: CommitArchiveIngestResult["state"] =
      registered.length === 0 && failures.length > 0
        ? "failed"
        : failures.some(
              (row) => row.outcome === "failed" || row.outcome === "quarantined",
            )
          ? "partial"
          : "succeeded";

    if (state !== "succeeded" && registered.length === 0) {
      await recordArchiveAudit(
        audit,
        actor,
        command,
        "rejected",
        {
          phase: "commit",
          inspectionId: record.id,
          results: results.map((row) => ({ path: row.path, outcome: row.outcome })),
        },
        INGEST_ERROR_CODES.registerFailed,
      );
    } else {
      await recordArchiveAudit(audit, actor, command, "succeeded", {
        phase: "commit",
        inspectionId: record.id,
        state,
        archiveChecksumHex: record.manifest.checksumHex,
        registeredCount: registered.length,
        createdDraft,
        malwareScanning: false,
      });
    }

    await store.save({ ...record, state });

    if (state === "failed" && registered.length === 0) {
      return {
        inspectionId: record.id,
        state,
        members: results,
        createdDraft: false,
        malwareScanning: false,
      };
    }

    return {
      inspectionId: record.id,
      state,
      members: results,
      ...(baselineVersion ? { baselineVersion } : {}),
      ...(documentationSet ? { documentationSet } : {}),
      createdDraft,
      malwareScanning: false,
    };
  } catch (error) {
    await recordArchiveAudit(
      audit,
      actor,
      command,
      "rejected",
      { phase: "commit", inspectionId: command.inspectionId },
      error instanceof ApplicationBaselineIngestError
        ? error.code
        : INGEST_ERROR_CODES.registerFailed,
    );
    throw error;
  }
}

export { createInMemoryArchiveInspectionStore };
export type { ArchiveInspectionStore, ArchiveIngestOperationState };
