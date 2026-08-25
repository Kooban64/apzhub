import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";
import { DOCUMENT_CHECKSUM_ALGORITHMS } from "@apzhub/document-contracts";

import {
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
} from "../identifiers";
import {
  locatorKind,
  type DocumentationLocator,
  type DocumentationPin,
  type IntegrityAlgorithm,
  type IntegrityPin,
} from "../locators";
import type {
  ApplicationBaselineVersion,
  BaselineFacets,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  DocumentationObservationEvidence,
  DocumentationSet,
  DocumentationSetMember,
  ObservationPinIdentity,
  EnvironmentsFacet,
  FacetAuthority,
  IntentFacet,
  ProvenanceRecord,
  QualityContextFacet,
  SourceContextFacet,
} from "../models";
import type {
  AuthorityState,
  BaselineFacetId,
  BaselineVersionStatus,
  ConditionState,
  DocumentationKind,
  ObservationCause,
  ObservationProvenanceKind,
  ObservationScope,
  ProvenanceKind,
} from "../vocabulary";
import { isQualityContextKind } from "../quality-context/vocabulary";
import {
  BASELINE_FACET_IDS,
  isApplicationEnvironmentCategory,
  isAuthorityState,
  isBaselineFacetId,
  isConditionState,
  isEnvironmentSafetyClass,
  isObservationCause,
  isObservationProvenanceKind,
  isObservationScope,
  isProvenanceKind,
} from "../vocabulary";
import { assertAllFacetsPresent } from "../defaults";
import { assertLocatorDoesNotLiveFollow } from "../guards";

export function facetRowId(versionId: string, facet: BaselineFacetId): string {
  return `${versionId}:${facet}`;
}

export function memberRowId(setId: string, itemId: string): string {
  return `${setId}:${itemId}`;
}

export type StoredProvenanceRecord = {
  readonly kind: string;
  readonly recordedAt: string;
  readonly actorId?: string;
  readonly actorKind?: string;
  readonly note?: string;
};

export type StoredFacetPayload = {
  readonly statement?: {
    readonly text: string;
    readonly provenance: readonly StoredProvenanceRecord[];
  };
  readonly documentationSetId?: string;
  readonly repositories?: ReadonlyArray<{
    readonly applicationRepositoryId?: string;
    readonly scmRepositoryId: string;
    readonly pin?: {
      readonly identity: string;
      readonly pinnedAt: string;
    };
  }>;
  readonly environments?: ReadonlyArray<{
    readonly applicationEnvironmentId: string;
    readonly category: string;
    readonly safetyClass?: string;
  }>;
  readonly objects?: ReadonlyArray<{
    readonly kind: string;
    readonly objectId: string;
    readonly pin?: {
      readonly identity: string;
      readonly pinnedAt: string;
    };
  }>;
};

export function provenanceToStored(
  records: readonly ProvenanceRecord[],
): StoredProvenanceRecord[] {
  return records.map((record) => ({
    kind: record.kind,
    recordedAt: record.recordedAt,
    ...(record.actorId ? { actorId: record.actorId } : {}),
    ...(record.actorKind ? { actorKind: record.actorKind } : {}),
    ...(record.note ? { note: record.note } : {}),
  }));
}

export function parseProvenance(value: unknown): readonly ProvenanceRecord[] {
  if (!Array.isArray(value)) {
    throw new Error("application_baseline.provenance.invalid");
  }
  return value.map((entry) => {
    const record = entry as StoredProvenanceRecord;
    if (!isProvenanceKind(record.kind) || typeof record.recordedAt !== "string") {
      throw new Error("application_baseline.provenance.invalid");
    }
    return {
      kind: record.kind as ProvenanceKind,
      recordedAt: record.recordedAt,
      ...(record.actorId ? { actorId: record.actorId } : {}),
      ...(record.actorKind === "human" ||
      record.actorKind === "ai" ||
      record.actorKind === "system"
        ? { actorKind: record.actorKind }
        : {}),
      ...(record.note ? { note: record.note } : {}),
    };
  });
}

function parseIntegrity(value: unknown): IntegrityPin | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as { algorithm?: string; hex?: string };
  if (!record.algorithm || !record.hex) return undefined;
  if (!(DOCUMENT_CHECKSUM_ALGORITHMS as readonly string[]).includes(record.algorithm)) {
    throw new Error("application_baseline.integrity.invalid");
  }
  return { algorithm: record.algorithm as IntegrityAlgorithm, hex: record.hex };
}

export function locatorToRecord(
  locator: DocumentationLocator,
): Record<string, unknown> {
  return { ...locator };
}

export function parseLocator(value: unknown): DocumentationLocator {
  if (!value || typeof value !== "object") {
    throw new Error("application_baseline.locator.invalid");
  }
  const record = value as Record<string, unknown>;
  if (record.currentVersionId !== undefined) {
    throw new Error("application_baseline.pin.must_not_live_follow");
  }
  if (record.kind === "platform_document") {
    if (typeof record.documentId !== "string" || typeof record.versionId !== "string") {
      throw new Error("application_baseline.locator.invalid");
    }
    const platformIntegrity = parseIntegrity(record.integrity);
    const locator: DocumentationLocator = {
      kind: "platform_document",
      documentId: asDocumentId(record.documentId),
      versionId: asDocumentVersionId(record.versionId),
      ...(platformIntegrity ? { integrity: platformIntegrity } : {}),
    };
    assertLocatorDoesNotLiveFollow(locator);
    return locator;
  }
  if (record.kind === "external_reference") {
    if (typeof record.system !== "string" || typeof record.reference !== "string") {
      throw new Error("application_baseline.locator.invalid");
    }
    const externalIntegrity = parseIntegrity(record.integrity);
    const locator: DocumentationLocator = {
      kind: "external_reference",
      system: record.system,
      reference: record.reference,
      ...(typeof record.revision === "string" ? { revision: record.revision } : {}),
      ...(externalIntegrity ? { integrity: externalIntegrity } : {}),
    };
    assertLocatorDoesNotLiveFollow(locator);
    return locator;
  }
  if (record.kind === "source_discovered") {
    if (typeof record.scmRepositoryId !== "string" || typeof record.path !== "string") {
      throw new Error("application_baseline.locator.invalid");
    }
    const discoveredIntegrity = parseIntegrity(record.integrity);
    const locator: DocumentationLocator = {
      kind: "source_discovered",
      scmRepositoryId: record.scmRepositoryId,
      path: record.path,
      ...(typeof record.revision === "string" ? { revision: record.revision } : {}),
      ...(discoveredIntegrity ? { integrity: discoveredIntegrity } : {}),
    };
    assertLocatorDoesNotLiveFollow(locator);
    return locator;
  }
  throw new Error("application_baseline.locator.invalid");
}

export function payloadFromFacet(
  facet: BaselineFacets[keyof BaselineFacets],
): StoredFacetPayload {
  switch (facet.facet) {
    case "intent":
      return facet.statement
        ? {
            statement: {
              text: facet.statement.text,
              provenance: provenanceToStored(facet.statement.provenance),
            },
          }
        : {};
    case "documentation":
      return facet.documentationSetId
        ? { documentationSetId: facet.documentationSetId }
        : {};
    case "source_context":
      return { repositories: facet.repositories.map((row) => ({ ...row })) };
    case "environments":
      return { environments: facet.environments.map((row) => ({ ...row })) };
    case "quality_context":
      return { objects: facet.objects.map((row) => ({ ...row })) };
    default: {
      const exhaustive: never = facet;
      return exhaustive;
    }
  }
}

function authorityFields(row: {
  readonly facet: string;
  readonly authority: string;
  readonly condition: string | null;
  readonly provenanceJson: unknown;
}): FacetAuthority & { facet: BaselineFacetId } {
  if (!BASELINE_FACET_IDS.includes(row.facet as BaselineFacetId)) {
    throw new Error("application_baseline.facets.incomplete");
  }
  if (!isAuthorityState(row.authority)) {
    throw new Error("application_baseline.authority.invalid");
  }
  const condition =
    row.condition && isConditionState(row.condition)
      ? (row.condition as ConditionState)
      : undefined;
  return {
    facet: row.facet as BaselineFacetId,
    authority: row.authority as AuthorityState,
    provenance: parseProvenance(row.provenanceJson),
    ...(condition ? { condition } : {}),
  };
}

export function assembleFacets(
  rows: ReadonlyArray<{
    readonly facet: string;
    readonly authority: string;
    readonly condition: string | null;
    readonly provenanceJson: unknown;
    readonly payloadJson: StoredFacetPayload | null;
  }>,
): BaselineFacets {
  const byFacet = new Map(rows.map((row) => [row.facet, row]));
  const intentRow = byFacet.get("intent");
  const documentationRow = byFacet.get("documentation");
  const sourceRow = byFacet.get("source_context");
  const environmentsRow = byFacet.get("environments");
  const qualityRow = byFacet.get("quality_context");
  if (
    !intentRow ||
    !documentationRow ||
    !sourceRow ||
    !environmentsRow ||
    !qualityRow
  ) {
    throw new Error("application_baseline.facets.incomplete");
  }
  const intent: IntentFacet = {
    ...authorityFields(intentRow),
    facet: "intent",
    ...(intentRow.payloadJson?.statement
      ? {
          statement: {
            text: intentRow.payloadJson.statement.text,
            provenance: parseProvenance(intentRow.payloadJson.statement.provenance),
          },
        }
      : {}),
  };
  const documentation = {
    ...authorityFields(documentationRow),
    facet: "documentation" as const,
    ...(documentationRow.payloadJson?.documentationSetId
      ? {
          documentationSetId: asDocumentationSetId(
            documentationRow.payloadJson.documentationSetId,
          ),
        }
      : {}),
  };
  const source_context: SourceContextFacet = {
    ...authorityFields(sourceRow),
    facet: "source_context",
    repositories: (sourceRow.payloadJson?.repositories ?? []).map((row) => ({
      scmRepositoryId: row.scmRepositoryId,
      ...(row.applicationRepositoryId
        ? { applicationRepositoryId: row.applicationRepositoryId }
        : {}),
      ...(row.pin?.identity && row.pin.pinnedAt
        ? {
            pin: {
              identity: row.pin.identity,
              pinnedAt: row.pin.pinnedAt,
            },
          }
        : {}),
    })),
  };
  const environments: EnvironmentsFacet = {
    ...authorityFields(environmentsRow),
    facet: "environments",
    environments: (environmentsRow.payloadJson?.environments ?? []).map((row) => {
      if (
        !isApplicationEnvironmentCategory(row.category) ||
        !row.applicationEnvironmentId?.trim()
      ) {
        throw new Error("application_baseline.environments.category_invalid");
      }
      return {
        applicationEnvironmentId: row.applicationEnvironmentId,
        category: row.category,
        ...(row.safetyClass && isEnvironmentSafetyClass(row.safetyClass)
          ? { safetyClass: row.safetyClass }
          : {}),
      };
    }),
  };
  const quality_context: QualityContextFacet = {
    ...authorityFields(qualityRow),
    facet: "quality_context",
    objects: (qualityRow.payloadJson?.objects ?? []).map((row) => {
      if (!isQualityContextKind(row.kind) || !row.objectId?.trim()) {
        throw new Error("application_baseline.quality_context.kind_invalid");
      }
      return {
        kind: row.kind,
        objectId: row.objectId,
        ...(row.pin?.identity && row.pin.pinnedAt
          ? {
              pin: {
                identity: row.pin.identity,
                pinnedAt: row.pin.pinnedAt,
              },
            }
          : {}),
      };
    }),
  };
  const facets: BaselineFacets = {
    intent,
    documentation,
    source_context,
    environments,
    quality_context,
  };
  assertAllFacetsPresent(facets);
  return facets;
}

export function toVersion(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly status: string;
  readonly current: boolean;
  readonly documentationSetId: string | null;
  readonly createdAt: Date | string;
  readonly createdBy: string;
  readonly acceptedAt: Date | string | null;
  readonly acceptedBy: string | null;
  readonly supersededAt: Date | string | null;
  readonly facets: BaselineFacets;
}): ApplicationBaselineVersion {
  return {
    id: input.id as ApplicationBaselineVersion["id"],
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    status: input.status as BaselineVersionStatus,
    current: input.current,
    facets: input.facets,
    ...(input.documentationSetId
      ? { documentationSetId: asDocumentationSetId(input.documentationSetId) }
      : {}),
    createdAt: toIso(input.createdAt),
    createdBy: input.createdBy,
    ...(input.acceptedAt ? { acceptedAt: toIso(input.acceptedAt) } : {}),
    ...(input.acceptedBy ? { acceptedBy: input.acceptedBy } : {}),
    ...(input.supersededAt ? { supersededAt: toIso(input.supersededAt) } : {}),
  };
}

export function toItem(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly kind: string;
  readonly locatorJson: unknown;
  readonly authority: string;
  readonly condition: string | null;
  readonly provenanceJson: unknown;
  readonly claims: string | null;
  readonly origin: string | null;
  readonly supersedesItemId: string | null;
  readonly current: boolean;
}): DocumentationItem {
  const locator = parseLocator(input.locatorJson);
  return {
    id: asDocumentationItemId(input.id),
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    kind: input.kind as DocumentationKind,
    locator,
    authority: input.authority as AuthorityState,
    ...(input.condition && isConditionState(input.condition)
      ? { condition: input.condition }
      : {}),
    provenance: parseProvenance(input.provenanceJson),
    ...(input.claims ? { claims: input.claims } : {}),
    ...(input.origin ? { origin: input.origin } : {}),
    ...(input.supersedesItemId
      ? { supersedesItemId: asDocumentationItemId(input.supersedesItemId) }
      : {}),
    current: input.current,
  };
}

export function toMember(input: {
  readonly itemId: string;
  readonly locatorJson: unknown;
  readonly revisionIdentity: string;
  readonly integrityAlgorithm: string | null;
  readonly integrityHex: string | null;
  readonly pinnedAt: Date | string;
}): DocumentationSetMember {
  const locator = parseLocator(input.locatorJson);
  return {
    itemId: asDocumentationItemId(input.itemId),
    pin: {
      locator,
      revisionIdentity: input.revisionIdentity,
      ...(input.integrityAlgorithm && input.integrityHex
        ? {
            integrity: {
              algorithm: input.integrityAlgorithm as IntegrityAlgorithm,
              hex: input.integrityHex,
            },
          }
        : {}),
      pinnedAt: toIso(input.pinnedAt),
    },
  };
}

export function toSet(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: string;
  readonly condition: string | null;
  readonly members: readonly DocumentationSetMember[];
}): DocumentationSet {
  return {
    id: asDocumentationSetId(input.id),
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    baselineVersionId: input.baselineVersionId as DocumentationSet["baselineVersionId"],
    ...(input.condition && isConditionState(input.condition)
      ? { condition: input.condition }
      : {}),
    members: input.members,
  };
}

export function toConflict(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly itemIdA: string;
  readonly itemIdB: string;
  readonly assessment: string;
  readonly provenanceJson: unknown;
}): DocumentationConflict {
  return {
    id: input.id as DocumentationConflict["id"],
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    itemIdA: asDocumentationItemId(input.itemIdA),
    itemIdB: asDocumentationItemId(input.itemIdB),
    assessment: input.assessment,
    provenance: parseProvenance(input.provenanceJson),
  };
}

export type StoredObservationEvidence = {
  readonly itemIds?: readonly string[];
  readonly documentationSetId?: string;
  readonly kindGroup?: string;
  readonly facet?: string;
  readonly pin?: {
    readonly locator: Record<string, unknown>;
    readonly revisionIdentity: string;
    readonly integrity?: { readonly algorithm: string; readonly hex: string };
  };
  readonly conflictId?: string;
  readonly extractionId?: string;
  readonly ruleId?: string;
  readonly classifierId?: string;
  readonly aiProposalId?: string;
  readonly aiProvider?: string;
  readonly aiModel?: string;
  readonly aiRunId?: string;
};

export function evidenceToStored(
  evidence: DocumentationObservationEvidence,
): StoredObservationEvidence {
  return {
    ...(evidence.itemIds ? { itemIds: [...evidence.itemIds] } : {}),
    ...(evidence.documentationSetId
      ? { documentationSetId: evidence.documentationSetId }
      : {}),
    ...(evidence.kindGroup ? { kindGroup: evidence.kindGroup } : {}),
    ...(evidence.facet ? { facet: evidence.facet } : {}),
    ...(evidence.pin
      ? {
          pin: {
            locator: locatorToRecord(evidence.pin.locator),
            revisionIdentity: evidence.pin.revisionIdentity,
            ...(evidence.pin.integrity ? { integrity: evidence.pin.integrity } : {}),
          },
        }
      : {}),
    ...(evidence.conflictId ? { conflictId: evidence.conflictId } : {}),
    ...(evidence.extractionId ? { extractionId: evidence.extractionId } : {}),
    ...(evidence.ruleId ? { ruleId: evidence.ruleId } : {}),
    ...(evidence.classifierId ? { classifierId: evidence.classifierId } : {}),
    ...(evidence.aiProposalId ? { aiProposalId: evidence.aiProposalId } : {}),
    ...(evidence.aiProvider ? { aiProvider: evidence.aiProvider } : {}),
    ...(evidence.aiModel ? { aiModel: evidence.aiModel } : {}),
    ...(evidence.aiRunId ? { aiRunId: evidence.aiRunId } : {}),
  };
}

function parseObservationPin(value: unknown): ObservationPinIdentity | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as {
    locator?: unknown;
    revisionIdentity?: string;
    integrity?: unknown;
  };
  if (!record.locator || typeof record.revisionIdentity !== "string") {
    throw new Error("application_baseline.observation.pin_required");
  }
  const locator = parseLocator(record.locator);
  const integrity = parseIntegrity(record.integrity);
  return {
    locator,
    revisionIdentity: record.revisionIdentity,
    ...(integrity ? { integrity } : {}),
  };
}

export function parseObservationEvidence(
  value: unknown,
): DocumentationObservationEvidence {
  if (!value || typeof value !== "object") {
    throw new Error("application_baseline.observation.evidence_invalid");
  }
  const record = value as Record<string, unknown>;
  const itemIds = Array.isArray(record.itemIds)
    ? record.itemIds.map((id) => asDocumentationItemId(String(id)))
    : undefined;
  const pin = parseObservationPin(record.pin);
  return {
    ...(itemIds && itemIds.length > 0 ? { itemIds } : {}),
    ...(typeof record.documentationSetId === "string"
      ? { documentationSetId: asDocumentationSetId(record.documentationSetId) }
      : {}),
    ...(typeof record.kindGroup === "string" ? { kindGroup: record.kindGroup } : {}),
    ...(typeof record.facet === "string" && isBaselineFacetId(record.facet)
      ? { facet: record.facet }
      : {}),
    ...(pin ? { pin } : {}),
    ...(typeof record.conflictId === "string"
      ? { conflictId: asDocumentationConflictId(record.conflictId) }
      : {}),
    ...(typeof record.extractionId === "string"
      ? { extractionId: asDocumentationExtractionId(record.extractionId) }
      : {}),
    ...(typeof record.ruleId === "string" ? { ruleId: record.ruleId } : {}),
    ...(typeof record.classifierId === "string"
      ? { classifierId: record.classifierId }
      : {}),
    ...(typeof record.aiProposalId === "string"
      ? { aiProposalId: record.aiProposalId }
      : {}),
    ...(typeof record.aiProvider === "string" ? { aiProvider: record.aiProvider } : {}),
    ...(typeof record.aiModel === "string" ? { aiModel: record.aiModel } : {}),
    ...(typeof record.aiRunId === "string" ? { aiRunId: record.aiRunId } : {}),
  };
}

export function toObservation(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly scope: string;
  readonly statement: string;
  readonly cause: string;
  readonly provenanceJson: unknown;
  readonly recordedAt: Date | string;
  readonly evidenceJson: unknown;
  readonly supersedesObservationId: string | null;
  readonly createdBy: string;
}): DocumentationObservation {
  if (!isObservationScope(input.scope)) {
    throw new Error("application_baseline.observation.scope_invalid");
  }
  if (!isObservationCause(input.cause)) {
    throw new Error("application_baseline.observation.cause_invalid");
  }
  const provenanceRecords = parseProvenance(
    Array.isArray(input.provenanceJson) ? input.provenanceJson : [input.provenanceJson],
  );
  const provenance = provenanceRecords[0];
  if (!provenance || !isObservationProvenanceKind(provenance.kind)) {
    throw new Error("application_baseline.observation.provenance_invalid");
  }
  return {
    id: asDocumentationObservationId(input.id),
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    scope: input.scope as ObservationScope,
    statement: input.statement,
    cause: input.cause as ObservationCause,
    provenance: { ...provenance, kind: provenance.kind as ObservationProvenanceKind },
    recordedAt: toIso(input.recordedAt),
    evidence: parseObservationEvidence(input.evidenceJson),
    ...(input.supersedesObservationId
      ? {
          supersedesObservationId: asDocumentationObservationId(
            input.supersedesObservationId,
          ),
        }
      : {}),
    createdBy: input.createdBy,
  };
}

export function pinIntegrity(pin: DocumentationPin): {
  integrityAlgorithm: string | null;
  integrityHex: string | null;
} {
  return {
    integrityAlgorithm: pin.integrity?.algorithm ?? null,
    integrityHex: pin.integrity?.hex ?? null,
  };
}

export function memberLocatorKind(member: DocumentationSetMember): string {
  return locatorKind(member.pin.locator);
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

export type StoredExtractionArtefact = {
  readonly kind: "text" | "json" | "yaml";
  readonly text?: string;
  readonly value?: unknown;
};

export function artefactToStored(
  artefact: DocumentationExtraction["artefact"],
): StoredExtractionArtefact | null {
  if (!artefact) return null;
  if (artefact.kind === "text") {
    return { kind: "text", text: artefact.text };
  }
  return { kind: artefact.kind, value: artefact.value };
}

function parseArtefact(value: unknown): DocumentationExtraction["artefact"] {
  if (!value || typeof value !== "object") return undefined;
  const record = value as StoredExtractionArtefact;
  if (record.kind === "text" && typeof record.text === "string") {
    return { kind: "text", text: record.text };
  }
  if (record.kind === "json" || record.kind === "yaml") {
    return { kind: record.kind, value: record.value };
  }
  return undefined;
}

export function toExtraction(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly itemId: string;
  readonly pinLocatorJson: unknown;
  readonly pinRevisionIdentity: string;
  readonly pinIntegrityAlgorithm: string | null;
  readonly pinIntegrityHex: string | null;
  readonly sourceMimeType: string | null;
  readonly displayFilename: string | null;
  readonly byteLength: number | null;
  readonly method: string;
  readonly understandingState: string;
  readonly extractedAt: Date | string;
  readonly artefactJson: unknown;
  readonly artefactDigestHex: string | null;
  readonly unavailabilityReason: string | null;
  readonly supersedesExtractionId: string | null;
  readonly provenanceJson: unknown;
  readonly createdBy: string;
}): DocumentationExtraction {
  const locator = parseLocator(input.pinLocatorJson);
  const pin: ObservationPinIdentity = {
    locator,
    revisionIdentity: input.pinRevisionIdentity,
    ...(input.pinIntegrityAlgorithm && input.pinIntegrityHex
      ? {
          integrity: {
            algorithm: input.pinIntegrityAlgorithm as IntegrityAlgorithm,
            hex: input.pinIntegrityHex,
          },
        }
      : {}),
  };
  const provenanceRecords = parseProvenance(
    Array.isArray(input.provenanceJson) ? input.provenanceJson : [input.provenanceJson],
  );
  const provenance = provenanceRecords[0];
  if (!provenance || provenance.kind !== "OBSERVED") {
    throw new Error("application_baseline.extraction.provenance_invalid");
  }
  const artefact = parseArtefact(input.artefactJson);
  return {
    id: asDocumentationExtractionId(input.id),
    tenantId: input.tenantId,
    applicationId: input.applicationId,
    itemId: asDocumentationItemId(input.itemId),
    pin,
    ...(input.sourceMimeType ? { sourceMimeType: input.sourceMimeType } : {}),
    ...(input.displayFilename ? { displayFilename: input.displayFilename } : {}),
    ...(input.byteLength !== null ? { byteLength: input.byteLength } : {}),
    method: input.method as DocumentationExtraction["method"],
    understandingState:
      input.understandingState as DocumentationExtraction["understandingState"],
    extractedAt: toIso(input.extractedAt),
    ...(artefact ? { artefact } : {}),
    ...(input.artefactDigestHex
      ? { artefactDigest: { algorithm: "sha256", hex: input.artefactDigestHex } }
      : {}),
    ...(input.unavailabilityReason
      ? {
          unavailabilityReason:
            input.unavailabilityReason as DocumentationExtraction["unavailabilityReason"],
        }
      : {}),
    ...(input.supersedesExtractionId
      ? {
          supersedesExtractionId: asDocumentationExtractionId(
            input.supersedesExtractionId,
          ),
        }
      : {}),
    provenance: { ...provenance, kind: "OBSERVED" },
    createdBy: input.createdBy,
  };
}
