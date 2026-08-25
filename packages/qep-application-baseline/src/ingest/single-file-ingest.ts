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
  assertInspectionReleased,
  inspectSingleFile,
  inspectionPermitsDocumentationUse,
  originalFilename,
  QEP_SINGLE_FILE_MAX_BYTES,
  type IngestInspectionReleased,
} from "./inspect";
import { ensureDraftBaselineVersion } from "./ensure-draft";
import { resolveIngestKind } from "./kind-suggestion";

export type GovernedDocumentCaptureInput = {
  readonly tenantId: string;
  readonly userId: string;
  readonly correlationId: string;
  readonly organisationId?: string;
  readonly title: string;
  readonly displayFilename: string;
  readonly mimeType: string;
  readonly bytes: Uint8Array;
  readonly maxBytes: number;
};

export type GovernedDocumentCaptureResult = {
  readonly documentId: string;
  readonly versionId: string;
  readonly checksumHex: string;
  readonly checksumAlgorithm: "sha256";
  readonly byteLength: number;
  readonly mimeType: string;
  readonly displayFilename?: string;
};

export type GovernedDocumentCapture = {
  capture(input: GovernedDocumentCaptureInput): Promise<GovernedDocumentCaptureResult>;
};

export type IngestSingleFileCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly filename: string;
  readonly declaredMimeType?: string;
  readonly bytes: Uint8Array;
  readonly organisationId?: string;
  readonly overrideDefaultExclusion?: boolean;
  readonly kindHint?: string;
  readonly maxBytes?: number;
};

export type IngestSingleFileResult = {
  readonly outcome: "registered" | "duplicate_reused";
  readonly inspection: IngestInspectionReleased;
  readonly item: DocumentationItem;
  readonly baselineVersion: ApplicationBaselineVersion;
  readonly documentationSet: DocumentationSet;
  readonly createdDraft: boolean;
  readonly capture?: GovernedDocumentCaptureResult;
};

function itemMatchesChecksum(item: DocumentationItem, checksumHex: string): boolean {
  if (item.locator.kind !== "platform_document") {
    return false;
  }
  return item.locator.integrity?.hex === checksumHex;
}

async function recordIngestAudit(
  audit: BaselineAuditSink | undefined,
  actor: BaselineActorContext,
  command: IngestSingleFileCommand,
  outcome: "succeeded" | "rejected",
  payload: Readonly<Record<string, unknown>>,
  reason?: string,
): Promise<void> {
  if (!audit) {
    return;
  }
  await audit.record({
    action: "qep.documentation.ingest.single_file",
    tenantId: command.tenantId,
    applicationId: command.applicationId,
    actorId: actor.actorId,
    actorKind: actor.actorKind,
    permission: "qep.baseline.draft",
    outcome,
    ...(reason ? { reason } : {}),
    correlationId: command.correlationId,
    payload,
  });
}

export async function ingestSingleFile(input: {
  readonly service: ApplicationBaselineService;
  readonly capture: GovernedDocumentCapture;
  readonly actor: BaselineActorContext;
  readonly command: IngestSingleFileCommand;
  readonly audit?: BaselineAuditSink;
}): Promise<IngestSingleFileResult> {
  const { service, capture, actor, command, audit } = input;
  const filename = originalFilename(command.filename);
  const inspection = inspectSingleFile({
    filename: command.filename,
    declaredMimeType: command.declaredMimeType,
    bytes: command.bytes,
    maxBytes: command.maxBytes ?? QEP_SINGLE_FILE_MAX_BYTES,
    overrideDefaultExclusion: command.overrideDefaultExclusion,
  });

  if (!inspectionPermitsDocumentationUse(inspection)) {
    await recordIngestAudit(
      audit,
      actor,
      command,
      "rejected",
      {
        filename,
        inspectionStatus: inspection.status,
        ...(inspection.status === "rejected" ? { code: inspection.code } : {}),
      },
      inspection.status === "rejected"
        ? inspection.code
        : INGEST_ERROR_CODES.quarantined,
    );
    assertInspectionReleased(inspection);
  }

  assertInspectionReleased(inspection);

  try {
    const existingItems = await service.listItems(
      command.tenantId,
      command.applicationId,
    );
    const duplicate = existingItems.find((item) =>
      itemMatchesChecksum(item, inspection.checksumHex),
    );

    if (duplicate) {
      if (duplicate.authority === "accepted") {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
      }
      const draft = await ensureDraftBaselineVersion(service, command);
      const setId = draft.version.documentationSetId;
      if (!setId) {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
      }
      const documentationSet = await service.addItemToSet(
        command.tenantId,
        setId,
        duplicate.id,
        command.actorId,
      );
      await recordIngestAudit(audit, actor, command, "succeeded", {
        filename,
        outcome: "duplicate_reused",
        documentationItemId: duplicate.id,
        baselineVersionId: draft.version.id,
        createdDraft: draft.createdDraft,
      });
      return {
        outcome: "duplicate_reused",
        inspection,
        item: duplicate,
        baselineVersion: draft.version,
        documentationSet,
        createdDraft: draft.createdDraft,
      };
    }

    let captured: GovernedDocumentCaptureResult;
    try {
      captured = await capture.capture({
        tenantId: command.tenantId,
        userId: command.actorId,
        correlationId: command.correlationId,
        ...(command.organisationId ? { organisationId: command.organisationId } : {}),
        title: filename,
        displayFilename: filename,
        mimeType: inspection.mimeType,
        bytes: command.bytes,
        maxBytes: command.maxBytes ?? QEP_SINGLE_FILE_MAX_BYTES,
      });
    } catch (error) {
      throw new ApplicationBaselineIngestError(
        INGEST_ERROR_CODES.captureFailed,
        error instanceof Error ? error.message : INGEST_ERROR_CODES.captureFailed,
      );
    }

    const draft = await ensureDraftBaselineVersion(service, command);
    const setId = draft.version.documentationSetId;
    if (!setId) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
    }

    const locator = {
      kind: "platform_document" as const,
      documentId: asDocumentId(captured.documentId),
      versionId: asDocumentVersionId(captured.versionId),
      integrity: {
        algorithm: "sha256" as const,
        hex: captured.checksumHex,
      },
    };

    let item: DocumentationItem;
    try {
      item = await service.createItem({
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        kind: resolveIngestKind(filename, inspection.mimeType, command.kindHint),
        locator,
        actorId: command.actorId,
        origin: "qep.ingest.single_file",
      });
      if (item.authority === "accepted") {
        throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
      }
    } catch (error) {
      if (error instanceof ApplicationBaselineIngestError) {
        throw error;
      }
      throw new ApplicationBaselineIngestError(
        INGEST_ERROR_CODES.registerFailed,
        error instanceof Error ? error.message : INGEST_ERROR_CODES.registerFailed,
      );
    }

    const documentationSet = await service.addItemToSet(
      command.tenantId,
      setId,
      item.id,
      command.actorId,
    );

    await recordIngestAudit(audit, actor, command, "succeeded", {
      filename,
      outcome: "registered",
      documentationItemId: item.id,
      documentId: captured.documentId,
      versionId: captured.versionId,
      checksumHex: captured.checksumHex,
      baselineVersionId: draft.version.id,
      createdDraft: draft.createdDraft,
      exclusionOverridden: inspection.exclusionOverridden === true,
    });

    return {
      outcome: "registered",
      inspection,
      item,
      baselineVersion: draft.version,
      documentationSet,
      createdDraft: draft.createdDraft,
      capture: captured,
    };
  } catch (error) {
    const reason =
      error instanceof ApplicationBaselineIngestError
        ? error.code
        : error instanceof Error
          ? error.message
          : INGEST_ERROR_CODES.registerFailed;
    await recordIngestAudit(
      audit,
      actor,
      command,
      "rejected",
      { filename, inspectionStatus: inspection.status },
      reason,
    );
    throw error;
  }
}
