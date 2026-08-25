import type { ApplicationBaselineService } from "../service-contract";
import type {
  ApplicationBaselineVersion,
  DocumentationItem,
  DocumentationSet,
} from "../models";
import type { ExternalReferenceLocator } from "../locators";
import type { BaselineActorContext, BaselineAuditSink } from "../application/ports";
import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";
import { ensureDraftBaselineVersion } from "./ensure-draft";
import { resolveIngestKind } from "./kind-suggestion";
import {
  parseExternalReference,
  redactExternalReferenceForAudit,
  type ExternalReferencePinClass,
  type ParsedExternalReference,
} from "./external-reference";

export const EXTERNAL_REFERENCE_ORIGIN = "qep.ingest.external_reference";

export type RegisterExternalReferenceCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly system: string;
  readonly reference: string;
  readonly organisationId?: string;
  readonly displayName?: string;
  readonly kindHint?: string;
  readonly revision?: string;
  readonly integrity?: { readonly algorithm?: string; readonly hex?: string };
};

export type RegisterExternalReferenceResult = {
  readonly outcome: "registered" | "duplicate_reused";
  readonly item: DocumentationItem;
  readonly baselineVersion: ApplicationBaselineVersion;
  readonly documentationSet: DocumentationSet;
  readonly createdDraft: boolean;
  readonly pinClass: ExternalReferencePinClass;
  readonly mutable: boolean;
  readonly fetched: false;
  readonly contentInspected: false;
  readonly contentMatched: false;
};

function locatorsMatch(
  item: DocumentationItem,
  locator: ExternalReferenceLocator,
): boolean {
  if (item.locator.kind !== "external_reference") {
    return false;
  }
  return (
    item.locator.system === locator.system &&
    item.locator.reference === locator.reference &&
    (item.locator.revision ?? "") === (locator.revision ?? "") &&
    (item.locator.integrity?.hex ?? "") === (locator.integrity?.hex ?? "")
  );
}

function buildClaims(parsed: ParsedExternalReference): string {
  const parts = [
    `pinClass=${parsed.pinClass}`,
    `mutable=${parsed.mutable ? "true" : "false"}`,
    "fetched=false",
    "contentInspected=false",
    "contentMatched=false",
  ];
  if (parsed.displayName) {
    parts.push(`displayName=${parsed.displayName}`);
  }
  return parts.join("; ");
}

async function recordExternalAudit(
  audit: BaselineAuditSink | undefined,
  actor: BaselineActorContext,
  command: RegisterExternalReferenceCommand,
  outcome: "succeeded" | "rejected",
  payload: Readonly<Record<string, unknown>>,
  reason?: string,
): Promise<void> {
  if (!audit) {
    return;
  }
  await audit.record({
    action: "qep.documentation.ingest.external_reference",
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

function auditLocatorPayload(
  command: RegisterExternalReferenceCommand,
  extra: Readonly<Record<string, unknown>> = {},
): Readonly<Record<string, unknown>> {
  return {
    system: command.system.trim().toLowerCase(),
    reference: redactExternalReferenceForAudit(command.reference),
    fetched: false,
    contentInspected: false,
    ...extra,
  };
}

async function pinExistingItem(
  service: ApplicationBaselineService,
  command: RegisterExternalReferenceCommand,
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

export async function registerExternalReference(input: {
  readonly service: ApplicationBaselineService;
  readonly actor: BaselineActorContext;
  readonly command: RegisterExternalReferenceCommand;
  readonly audit?: BaselineAuditSink;
}): Promise<RegisterExternalReferenceResult> {
  const { service, actor, command, audit } = input;

  try {
    const smuggled = command as RegisterExternalReferenceCommand & {
      readonly currentVersionId?: string;
      readonly accepted?: unknown;
    };
    if (smuggled.currentVersionId !== undefined || smuggled.accepted !== undefined) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.liveFollow);
    }

    const parsed = parseExternalReference(command);
    const existingItems = await service.listItems(
      command.tenantId,
      command.applicationId,
    );
    const duplicate = existingItems.find((item) => locatorsMatch(item, parsed.locator));

    if (duplicate) {
      const pinned = await pinExistingItem(service, command, duplicate);
      await recordExternalAudit(audit, actor, command, "succeeded", {
        ...auditLocatorPayload(command, {
          outcome: "duplicate_reused",
          documentationItemId: duplicate.id,
          pinClass: parsed.pinClass,
          mutable: parsed.mutable,
          baselineVersionId: pinned.baselineVersion.id,
          createdDraft: pinned.createdDraft,
          origin: EXTERNAL_REFERENCE_ORIGIN,
        }),
      });
      return {
        outcome: "duplicate_reused",
        pinClass: parsed.pinClass,
        mutable: parsed.mutable,
        fetched: false,
        contentInspected: false,
        contentMatched: false,
        ...pinned,
      };
    }

    const draft = await ensureDraftBaselineVersion(service, command);
    const setId = draft.version.documentationSetId;
    if (!setId) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.registerFailed);
    }

    let item: DocumentationItem;
    try {
      item = await service.createItem({
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        kind: resolveIngestKind(
          parsed.displayName ?? parsed.locator.reference,
          "",
          command.kindHint,
        ),
        locator: parsed.locator,
        actorId: command.actorId,
        origin: EXTERNAL_REFERENCE_ORIGIN,
        claims: buildClaims(parsed),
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

    await recordExternalAudit(audit, actor, command, "succeeded", {
      ...auditLocatorPayload(command, {
        outcome: "registered",
        documentationItemId: item.id,
        pinClass: parsed.pinClass,
        mutable: parsed.mutable,
        baselineVersionId: draft.version.id,
        createdDraft: draft.createdDraft,
        origin: EXTERNAL_REFERENCE_ORIGIN,
      }),
    });

    return {
      outcome: "registered",
      item,
      baselineVersion: draft.version,
      documentationSet,
      createdDraft: draft.createdDraft,
      pinClass: parsed.pinClass,
      mutable: parsed.mutable,
      fetched: false,
      contentInspected: false,
      contentMatched: false,
    };
  } catch (error) {
    const reason =
      error instanceof ApplicationBaselineIngestError
        ? error.code
        : error instanceof Error
          ? error.message
          : INGEST_ERROR_CODES.registerFailed;
    await recordExternalAudit(
      audit,
      actor,
      command,
      "rejected",
      auditLocatorPayload(command),
      reason,
    );
    throw error;
  }
}
