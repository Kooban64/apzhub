import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import type { ApplicationBaselineService } from "../service-contract";
import type {
  ApplicationBaselineVersion,
  DocumentationItem,
  DocumentationSet,
} from "../models";
import type { BaselineActorContext, BaselineAuditSink } from "../application/ports";
import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";
import { ensureDraftBaselineVersion } from "./ensure-draft";
import { resolveIngestKind } from "./kind-suggestion";

export type PlatformDocumentVersionIdentity = {
  readonly documentId: string;
  readonly versionId: string;
  readonly checksumHex: string;
  readonly checksumAlgorithm: "sha256";
  readonly title?: string;
  readonly displayFilename?: string;
  readonly mimeType?: string;
};

export type PlatformDocumentVersionLookupResult =
  | { readonly status: "verified"; readonly identity: PlatformDocumentVersionIdentity }
  | { readonly status: "not_found" }
  | { readonly status: "unavailable" };

export type PlatformDocumentVersionLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly userId: string;
    readonly correlationId: string;
    readonly organisationId?: string;
    readonly documentId: string;
    readonly versionId: string;
  }): Promise<PlatformDocumentVersionLookupResult>;
};

export type ReferenceExistingPlatformDocumentCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly documentId: string;
  readonly versionId: string;
  readonly organisationId?: string;
  readonly kindHint?: string;
  readonly claimedChecksumHex?: string;
};

export type ReferenceExistingPlatformDocumentResult = {
  readonly outcome: "registered" | "duplicate_reused";
  readonly item: DocumentationItem;
  readonly baselineVersion: ApplicationBaselineVersion;
  readonly documentationSet: DocumentationSet;
  readonly createdDraft: boolean;
  readonly identity?: PlatformDocumentVersionIdentity;
};

function normalizeHex(value: string): string {
  return value.trim().toLowerCase();
}

function itemMatchesExactReference(
  item: DocumentationItem,
  documentId: string,
  versionId: string,
  checksumHex?: string,
): boolean {
  if (item.locator.kind !== "platform_document") {
    return false;
  }
  if (item.locator.documentId === documentId && item.locator.versionId === versionId) {
    return true;
  }
  if (checksumHex && item.locator.integrity?.hex) {
    return normalizeHex(item.locator.integrity.hex) === normalizeHex(checksumHex);
  }
  return false;
}

async function recordReferenceAudit(
  audit: BaselineAuditSink | undefined,
  actor: BaselineActorContext,
  command: ReferenceExistingPlatformDocumentCommand,
  outcome: "succeeded" | "rejected",
  payload: Readonly<Record<string, unknown>>,
  reason?: string,
): Promise<void> {
  if (!audit) {
    return;
  }
  await audit.record({
    action: "qep.documentation.ingest.platform_document_reference",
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

function rejectLiveFollow(command: ReferenceExistingPlatformDocumentCommand): void {
  const smuggled = command as ReferenceExistingPlatformDocumentCommand & {
    readonly currentVersionId?: string;
  };
  if (smuggled.currentVersionId !== undefined) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.liveFollow);
  }
  if (!command.versionId.trim()) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.versionRequired);
  }
}

async function pinExistingItem(
  service: ApplicationBaselineService,
  command: ReferenceExistingPlatformDocumentCommand,
  item: DocumentationItem,
): Promise<{
  readonly item: DocumentationItem;
  readonly baselineVersion: ApplicationBaselineVersion;
  readonly documentationSet: DocumentationSet;
  readonly createdDraft: boolean;
}> {
  if (item.authority === "accepted") {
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
    item.id,
    command.actorId,
  );
  return {
    item,
    baselineVersion: draft.version,
    documentationSet,
    createdDraft: draft.createdDraft,
  };
}

export async function referenceExistingPlatformDocument(input: {
  readonly service: ApplicationBaselineService;
  readonly lookup: PlatformDocumentVersionLookup;
  readonly actor: BaselineActorContext;
  readonly command: ReferenceExistingPlatformDocumentCommand;
  readonly audit?: BaselineAuditSink;
}): Promise<ReferenceExistingPlatformDocumentResult> {
  const { service, lookup, actor, command, audit } = input;

  try {
    rejectLiveFollow(command);

    const existingItems = await service.listItems(
      command.tenantId,
      command.applicationId,
    );
    const exactVersionDuplicate = existingItems.find((item) =>
      itemMatchesExactReference(item, command.documentId, command.versionId),
    );

    if (exactVersionDuplicate) {
      const pinned = await pinExistingItem(service, command, exactVersionDuplicate);
      await recordReferenceAudit(audit, actor, command, "succeeded", {
        outcome: "duplicate_reused",
        documentationItemId: exactVersionDuplicate.id,
        documentId: command.documentId,
        versionId: command.versionId,
        baselineVersionId: pinned.baselineVersion.id,
        createdDraft: pinned.createdDraft,
        origin: "qep.ingest.platform_document_reference",
        lookupPerformed: false,
      });
      return {
        outcome: "duplicate_reused",
        ...pinned,
      };
    }

    let resolved: PlatformDocumentVersionLookupResult;
    try {
      resolved = await lookup.resolve({
        tenantId: command.tenantId,
        userId: command.actorId,
        correlationId: command.correlationId,
        ...(command.organisationId ? { organisationId: command.organisationId } : {}),
        documentId: command.documentId,
        versionId: command.versionId,
      });
    } catch {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.documentsUnavailable);
    }

    if (resolved.status === "unavailable") {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.documentsUnavailable);
    }
    if (resolved.status === "not_found") {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.documentsNotFound);
    }

    const identity = resolved.identity;
    if (
      identity.documentId !== command.documentId ||
      identity.versionId !== command.versionId ||
      identity.checksumAlgorithm !== "sha256" ||
      !identity.checksumHex.trim()
    ) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.documentsNotFound);
    }

    if (
      command.claimedChecksumHex &&
      normalizeHex(command.claimedChecksumHex) !== normalizeHex(identity.checksumHex)
    ) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.hashMismatch);
    }

    const checksumDuplicate = existingItems.find((item) =>
      itemMatchesExactReference(
        item,
        identity.documentId,
        identity.versionId,
        identity.checksumHex,
      ),
    );
    if (checksumDuplicate) {
      const pinned = await pinExistingItem(service, command, checksumDuplicate);
      await recordReferenceAudit(audit, actor, command, "succeeded", {
        outcome: "duplicate_reused",
        documentationItemId: checksumDuplicate.id,
        documentId: identity.documentId,
        versionId: identity.versionId,
        checksumHex: identity.checksumHex,
        baselineVersionId: pinned.baselineVersion.id,
        createdDraft: pinned.createdDraft,
        origin: "qep.ingest.platform_document_reference",
        lookupPerformed: true,
      });
      return {
        outcome: "duplicate_reused",
        identity,
        ...pinned,
      };
    }

    const draft = await ensureDraftBaselineVersion(service, command);
    const setId = draft.version.documentationSetId;
    if (!setId) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
    }

    const locator = {
      kind: "platform_document" as const,
      documentId: asDocumentId(identity.documentId),
      versionId: asDocumentVersionId(identity.versionId),
      integrity: {
        algorithm: "sha256" as const,
        hex: identity.checksumHex,
      },
    };

    let item: DocumentationItem;
    try {
      item = await service.createItem({
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        kind: resolveIngestKind(
          identity.displayFilename ?? identity.title ?? "document",
          identity.mimeType ?? "",
          command.kindHint,
        ),
        locator,
        actorId: command.actorId,
        origin: "qep.ingest.platform_document_reference",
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

    await recordReferenceAudit(audit, actor, command, "succeeded", {
      outcome: "registered",
      documentationItemId: item.id,
      documentId: identity.documentId,
      versionId: identity.versionId,
      checksumHex: identity.checksumHex,
      baselineVersionId: draft.version.id,
      createdDraft: draft.createdDraft,
      origin: "qep.ingest.platform_document_reference",
      lookupPerformed: true,
    });

    return {
      outcome: "registered",
      item,
      baselineVersion: draft.version,
      documentationSet,
      createdDraft: draft.createdDraft,
      identity,
    };
  } catch (error) {
    const reason =
      error instanceof ApplicationBaselineIngestError
        ? error.code
        : error instanceof Error
          ? error.message
          : INGEST_ERROR_CODES.registerFailed;
    await recordReferenceAudit(
      audit,
      actor,
      command,
      "rejected",
      {
        documentId: command.documentId,
        versionId: command.versionId,
      },
      reason,
    );
    throw error;
  }
}
