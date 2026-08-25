import {
  asApplicationBaselineVersionId,
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
  type DocumentationObservationId,
} from "../identifiers";
import { APPLICATION_BASELINE_EVENT_KEYS } from "../events";
import { missingBaselineFacets } from "../defaults";
import {
  appendHumanAcceptanceProvenance,
  assertActorMayEstablishAccepted,
  assertAiProposalDoesNotAccept,
  assertAcceptedFacetPayloadImmutable,
  assertAllFiveHumanAcceptanceRetired,
  assertConflictNotMerged,
  assertCreateItemDoesNotAccept,
  assertDistinctConditionAndAuthority,
  assertDocumentationSetMayBeHumanAccepted,
  assertHumanAcceptanceOfDocumentationCommand,
  assertHumanAcceptanceOfIntentCommand,
  assertHumanAcceptanceOfQualityContextCommand,
  assertItemNotSilentlyAccepted,
  assertNamedFacetNotAlreadyAccepted,
  assertProvenanceNotErased,
  assertLocatorDoesNotEstablishAcceptance,
  assertLocatorDoesNotLiveFollow,
  assertMembershipMutationAllowed,
  assertQualityContextMayBeHumanAccepted,
  assertSetHistoryPinned,
  mayRepresentOverallApplicationQualityPosition,
} from "../guards";
import { pinFromLocator } from "../locators";
import type {
  ApplicationBaselineVersion,
  BaselineFacets,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  DocumentationSet,
} from "../models";
import type { ApplicationBaselineService } from "../service-contract";
import type {
  AssessDocumentationCommand,
  BindQualityContextObjectCommand,
  BindSourceContextRepositoryCommand,
  BindEnvironmentContextCommand,
  ClearIntentStatementCommand,
  CreateDocumentationItemCommand,
  CreateDraftVersionCommand,
  PutIntentStatementCommand,
  RecordConflictCommand,
  RecordHumanAcceptanceCommand,
  RecordHumanAcceptanceOfDocumentationCommand,
  RecordHumanAcceptanceOfIntentCommand,
  RecordHumanAcceptanceOfQualityContextCommand,
  RecordObservationCommand,
  SetFacetAuthorityCommand,
  SetFacetConditionCommand,
  SupersedeAcceptedVersionCommand,
  UnbindQualityContextObjectCommand,
  UnbindSourceContextRepositoryCommand,
  UnbindEnvironmentContextCommand,
  UnderstandDocumentationItemCommand,
} from "../commands";
import type { AuthorityState, BaselineFacetId } from "../vocabulary";
import type { ApplicationBaselineRepository } from "./repository";
import type {
  ApplicationIdentityLookup,
  BaselineActorContext,
  BaselineAuditSink,
  BaselineEventPublisher,
  BaselineIdFactory,
  PlatformDocumentLocatorValidator,
  QualityContextObjectLookup,
  SourceContextRepositoryLookup,
  EnvironmentContextLookup,
} from "./ports";
import type { PlatformDocumentContentReader } from "../understanding/prepare-item";
import { prepareItemUnderstanding } from "../understanding/prepare-item";
import { extractionReuseKey } from "../understanding/invariants";
import {
  assertActorIdentity,
  assertActorTenant,
  assertBaselineInspect,
  assertBaselinePermission,
  assertHumanActor,
} from "./authorization";
import { validateLocatorReference } from "./document-locator-validation";
import {
  assertObservationEvidenceEnvelope,
  evidenceFromFields,
  observationPinIdentityKey,
  pinIdentityFromLocator,
} from "../observations/invariants";
import {
  observationMatchesPlan,
  observationSameSubject,
  planDocumentationAssessment,
} from "../assessment/plan";
import { isAssessmentRuleId } from "../assessment/vocabulary";
import {
  assertIntentAuthorityMatchesStatement,
  assertIntentClearRemovesStatement,
  assertHumanMayAuthorIntent,
  assertIntentMayBeHumanAccepted,
  assertIntentStatementText,
} from "../intent/invariants";
import {
  assertQualityContextAuthorityMatchesObjects,
  assertQualityContextKind,
  assertQualityContextObjectId,
  assertHumanMayBindQualityContext,
  removeQualityContextObject,
  upsertQualityContextObject,
} from "../quality-context/invariants";
import {
  assertHumanMayBindSourceContext,
  assertSourceContextAuthorityMatchesRepositories,
  assertSourceContextBindIdentity,
  honestRevisionIdentity,
  removeSourceContextRepository,
  upsertSourceContextRepository,
} from "../source-context/invariants";
import {
  assertEnvironmentBindIdentity,
  assertEnvironmentCategory,
  assertEnvironmentsAuthorityMatchesMembers,
  assertHumanMayBindEnvironments,
  removeEnvironmentContext,
  safetyClassSnapshotForBind,
  upsertEnvironmentContext,
} from "../environments/invariants";
import {
  APPLICATION_DESCRIPTION_INTENT_SOURCE,
  INTENT_IMPORTED_FROM_DESCRIPTION_NOTE,
} from "../intent/vocabulary";
import type { DocumentationAssessmentResult } from "../commands";
import {
  baselineEvent,
  correlationIdFor,
  createBaselineIdFactory,
} from "./runtime-support";

export type CreateApplicationBaselineServiceInput = {
  readonly repository: ApplicationBaselineRepository;
  readonly actor: BaselineActorContext;
  readonly audit: BaselineAuditSink;
  readonly events?: BaselineEventPublisher;
  readonly documents?: PlatformDocumentLocatorValidator;
  readonly documentContent?: PlatformDocumentContentReader;
  readonly applications?: ApplicationIdentityLookup;
  readonly qualityContext?: QualityContextObjectLookup;
  readonly sourceContext?: SourceContextRepositoryLookup;
  readonly environments?: EnvironmentContextLookup;
  readonly now?: () => string;
  readonly ids?: BaselineIdFactory;
};

function withFacet(
  facets: BaselineFacets,
  facet: BaselineFacetId,
  patch: Partial<BaselineFacets[BaselineFacetId]> & {
    readonly authority?: AuthorityState;
  },
): BaselineFacets {
  return {
    ...facets,
    [facet]: {
      ...facets[facet],
      ...patch,
      facet,
    },
  };
}

export function createApplicationBaselineService(
  input: CreateApplicationBaselineServiceInput,
): ApplicationBaselineService {
  const repository = input.repository;
  const actor = input.actor;
  const audit = input.audit;
  const ids = input.ids ?? createBaselineIdFactory();
  const now = input.now ?? (() => new Date().toISOString());

  async function recordAudit(
    entry: Parameters<BaselineAuditSink["record"]>[0],
  ): Promise<void> {
    await audit.record(entry);
  }

  function publish(
    key: (typeof APPLICATION_BASELINE_EVENT_KEYS)[keyof typeof APPLICATION_BASELINE_EVENT_KEYS],
    correlationId: string,
    payload: Readonly<Record<string, unknown>>,
  ): void {
    input.events?.publish(
      baselineEvent({
        key,
        tenantId: actor.tenantId,
        actorId: actor.actorId,
        correlationId,
        payload,
      }),
    );
  }

  async function audited<T>(
    action: string,
    meta: {
      readonly tenantId: string;
      readonly applicationId?: string;
      readonly permission?: ReturnType<typeof assertBaselinePermission>;
      readonly correlationId?: string;
      readonly payload: Readonly<Record<string, unknown>>;
    },
    fn: () => Promise<T>,
  ): Promise<T> {
    try {
      const result = await fn();
      await recordAudit({
        action,
        tenantId: meta.tenantId,
        ...(meta.applicationId ? { applicationId: meta.applicationId } : {}),
        actorId: actor.actorId,
        actorKind: actor.actorKind,
        ...(meta.permission ? { permission: meta.permission } : {}),
        outcome: "succeeded",
        ...(meta.correlationId ? { correlationId: meta.correlationId } : {}),
        payload: meta.payload,
      });
      return result;
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "application_baseline.rejected";
      await recordAudit({
        action,
        tenantId: meta.tenantId,
        ...(meta.applicationId ? { applicationId: meta.applicationId } : {}),
        actorId: actor.actorId,
        actorKind: actor.actorKind,
        ...(meta.permission ? { permission: meta.permission } : {}),
        outcome: "rejected",
        reason,
        ...(meta.correlationId ? { correlationId: meta.correlationId } : {}),
        payload: meta.payload,
      });
      throw error;
    }
  }

  async function requireApplication(
    tenantId: string,
    applicationId: string,
  ): Promise<void> {
    if (!input.applications) {
      throw new Error("application_baseline.application.lookup_required");
    }
    const exists = await input.applications.exists(tenantId, applicationId);
    if (!exists) {
      throw new Error("application_baseline.application.not_found");
    }
  }

  async function requireVersion(
    tenantId: string,
    applicationId: string,
    baselineVersionId: string,
  ): Promise<ApplicationBaselineVersion> {
    const version = await repository.getVersion(tenantId, baselineVersionId);
    if (!version) {
      throw new Error("application_baseline.version.not_found");
    }
    if (version.applicationId !== applicationId) {
      throw new Error("application_baseline.application.isolated");
    }
    return version;
  }

  async function requireDraft(
    tenantId: string,
    applicationId: string,
    baselineVersionId: string,
  ): Promise<ApplicationBaselineVersion> {
    const version = await requireVersion(tenantId, applicationId, baselineVersionId);
    if (version.status !== "draft") {
      throw new Error("application_baseline.version.frozen");
    }
    return version;
  }

  async function resolveAssessedVersion(
    tenantId: string,
    applicationId: string,
    baselineVersionId?: string,
  ): Promise<ApplicationBaselineVersion> {
    if (baselineVersionId) {
      return requireVersion(tenantId, applicationId, baselineVersionId);
    }
    const versions = await repository.listVersions(tenantId, applicationId);
    const latestDraft = versions.find((row) => row.status === "draft");
    if (latestDraft) return latestDraft;
    const current = await repository.getCurrentVersion(tenantId, applicationId);
    if (current) return current;
    throw new Error("application_baseline.version.not_found");
  }

  function assessmentView(
    version: ApplicationBaselineVersion,
    set: DocumentationSet,
    observations: readonly DocumentationObservation[],
    conflicts: readonly DocumentationConflict[],
    reusedObservationIds: DocumentationAssessmentResult["reusedObservationIds"] = [],
  ): DocumentationAssessmentResult {
    return {
      baselineVersionId: version.id,
      documentationSetId: set.id,
      observations,
      conflicts,
      reusedObservationIds,
      ...(set.condition ? { setCondition: set.condition } : {}),
      ...(version.facets.documentation.condition
        ? { documentationFacetCondition: version.facets.documentation.condition }
        : {}),
      documentationFacetAuthority: version.facets.documentation.authority,
      baselineStatus: version.status,
    };
  }

  function unorderedItemPairKey(left: string, right: string): string {
    return [left, right].sort().join("::");
  }

  return {
    async createDraftVersion(command: CreateDraftVersionCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.draft_created",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { applicationId: command.applicationId },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const timestamp = now();
          const versionId = asApplicationBaselineVersionId(ids.versionId());
          const setId = asDocumentationSetId(ids.setId());
          const facets = missingBaselineFacets();
          const version: ApplicationBaselineVersion = {
            id: versionId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            status: "draft",
            current: false,
            facets: {
              ...facets,
              documentation: {
                ...facets.documentation,
                documentationSetId: setId,
              },
            },
            documentationSetId: setId,
            createdAt: timestamp,
            createdBy: command.actorId,
          };
          await repository.saveVersion(version);
          await repository.saveSet({
            id: setId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            baselineVersionId: versionId,
            members: [],
          });
          publish(APPLICATION_BASELINE_EVENT_KEYS.draftCreated, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            baselineVersionId: versionId,
          });
          return version;
        },
      );
    },

    async getVersion(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      return requireVersion(tenantId, applicationId, baselineVersionId);
    },

    async listVersions(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.listVersions(tenantId, applicationId);
    },

    async getCurrentVersion(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.getCurrentVersion(tenantId, applicationId);
    },

    async setFacetAuthority(command: SetFacetAuthorityCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.facet_recorded",
        {
          tenantId: command.tenantId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            facet: command.facet,
            field: "authority",
          },
        },
        async () => {
          if ((command.authority as string) === "accepted") {
            throw new Error("application_baseline.accepted.human_only");
          }
          const existing = await repository.getVersion(
            command.tenantId,
            command.baselineVersionId,
          );
          if (!existing) {
            throw new Error("application_baseline.version.not_found");
          }
          if (existing.status !== "draft") {
            throw new Error("application_baseline.version.frozen");
          }
          const current = existing.facets[command.facet];
          assertAiProposalDoesNotAccept("AI-PROPOSED", command.authority);
          if (command.facet === "intent") {
            if (command.authority === "missing") {
              assertIntentClearRemovesStatement(existing.facets.intent.statement);
            } else {
              assertIntentAuthorityMatchesStatement(
                command.authority,
                existing.facets.intent.statement,
              );
            }
          }
          if (command.facet === "quality_context") {
            assertQualityContextAuthorityMatchesObjects(
              command.authority,
              existing.facets.quality_context.objects,
            );
          }
          if (command.facet === "source_context") {
            assertSourceContextAuthorityMatchesRepositories(
              command.authority,
              existing.facets.source_context.repositories,
            );
          }
          if (command.facet === "environments") {
            assertEnvironmentsAuthorityMatchesMembers(
              command.authority,
              existing.facets.environments.environments,
            );
          }
          if (current.condition) {
            assertDistinctConditionAndAuthority(current.condition, command.authority);
          }
          const timestamp = now();
          const next = withFacet(existing.facets, command.facet, {
            authority: command.authority,
            provenance: [
              ...current.provenance,
              {
                kind: "USER-PROVIDED",
                recordedAt: timestamp,
                actorId: command.actorId,
                actorKind: actor.actorKind,
              },
            ],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: command.facet,
          });
          return version;
        },
      );
    },

    async setFacetCondition(command: SetFacetConditionCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.facet_recorded",
        {
          tenantId: command.tenantId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            facet: command.facet,
            field: "condition",
          },
        },
        async () => {
          const existing = await repository.getVersion(
            command.tenantId,
            command.baselineVersionId,
          );
          if (!existing) {
            throw new Error("application_baseline.version.not_found");
          }
          if (existing.status !== "draft") {
            throw new Error("application_baseline.version.frozen");
          }
          const current = existing.facets[command.facet];
          assertDistinctConditionAndAuthority(command.condition, current.authority);
          const timestamp = now();
          const next = withFacet(existing.facets, command.facet, {
            condition: command.condition,
            authority: current.authority,
            provenance: [
              ...current.provenance,
              {
                kind: "OBSERVED",
                recordedAt: timestamp,
                actorId: command.actorId,
                actorKind: actor.actorKind,
              },
            ],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: command.facet,
          });
          return version;
        },
      );
    },

    async putIntentStatement(command: PutIntentStatementCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayAuthorIntent(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.intent_recorded",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            source: command.source ?? "text",
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const fromDescription =
            command.source === APPLICATION_DESCRIPTION_INTENT_SOURCE;
          if (fromDescription && command.text !== undefined) {
            throw new Error("application_baseline.intent.source_xor_text");
          }
          if (!fromDescription && command.source !== undefined) {
            throw new Error("application_baseline.intent.source_xor_text");
          }
          let text: string;
          let provenanceKind: "USER-PROVIDED" | "IMPORTED" = "USER-PROVIDED";
          let note: string | undefined;
          if (fromDescription) {
            if (!input.applications?.readDescription) {
              throw new Error("application_baseline.application.lookup_required");
            }
            const description = await input.applications.readDescription(
              command.tenantId,
              command.applicationId,
            );
            if (!description || !description.trim()) {
              throw new Error("application_baseline.intent.description_empty");
            }
            text = assertIntentStatementText(description);
            provenanceKind = "IMPORTED";
            note = INTENT_IMPORTED_FROM_DESCRIPTION_NOTE;
          } else {
            text = assertIntentStatementText(command.text ?? "");
          }
          const timestamp = now();
          const current = existing.facets.intent;
          const record = {
            kind: provenanceKind,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            ...(note ? { note } : {}),
          } as const;
          const statement = {
            text,
            provenance: [...(current.statement?.provenance ?? []), record],
          };
          assertIntentAuthorityMatchesStatement("known", statement);
          const next = withFacet(existing.facets, "intent", {
            authority: "known",
            condition: current.condition,
            statement,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "intent",
          });
          return version;
        },
      );
    },

    async clearIntentStatement(command: ClearIntentStatementCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayAuthorIntent(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.intent_cleared",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { baselineVersionId: command.baselineVersionId },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const timestamp = now();
          const current = existing.facets.intent;
          const next = withFacet(existing.facets, "intent", {
            authority: "missing",
            condition: current.condition,
            statement: undefined,
            provenance: [
              ...current.provenance,
              {
                kind: "USER-PROVIDED",
                recordedAt: timestamp,
                actorId: command.actorId,
                actorKind: actor.actorKind,
                note: "intent_cleared",
              },
            ],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "intent",
          });
          return version;
        },
      );
    },

    async getIntent(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      return version.facets.intent;
    },

    async bindQualityContextObject(command: BindQualityContextObjectCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindQualityContext(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const kind = assertQualityContextKind(command.kind);
      const objectId = assertQualityContextObjectId(command.objectId);
      return audited(
        "application_baseline.quality_context_bound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            kind,
            objectId,
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          if (!input.qualityContext) {
            throw new Error("application_baseline.quality_context.lookup_required");
          }
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(
            existing.facets.quality_context.authority,
          );
          const resolved = await input.qualityContext.resolve({
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            kind,
            objectId,
          });
          if (resolved.status === "not_found") {
            throw new Error("application_baseline.quality_context.not_found");
          }
          if (resolved.status === "not_associated") {
            throw new Error("application_baseline.quality_context.not_associated");
          }
          const timestamp = now();
          const current = existing.facets.quality_context;
          const nextObject = {
            kind,
            objectId,
            ...(resolved.pinIdentity
              ? {
                  pin: {
                    identity: resolved.pinIdentity,
                    pinnedAt: timestamp,
                  },
                }
              : {}),
          };
          const objects = upsertQualityContextObject(current.objects, nextObject);
          assertQualityContextAuthorityMatchesObjects("known", objects);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "quality_context_bound",
          };
          const next = withFacet(existing.facets, "quality_context", {
            authority: "known",
            condition: current.condition,
            objects,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "quality_context",
          });
          return version;
        },
      );
    },

    async unbindQualityContextObject(command: UnbindQualityContextObjectCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindQualityContext(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const kind = assertQualityContextKind(command.kind);
      const objectId = assertQualityContextObjectId(command.objectId);
      return audited(
        "application_baseline.quality_context_unbound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            kind,
            objectId,
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(
            existing.facets.quality_context.authority,
          );
          const timestamp = now();
          const current = existing.facets.quality_context;
          const objects = removeQualityContextObject(current.objects, kind, objectId);
          const authority = objects.length === 0 ? "missing" : "known";
          assertQualityContextAuthorityMatchesObjects(authority, objects);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "quality_context_unbound",
          };
          const next = withFacet(existing.facets, "quality_context", {
            authority,
            condition: current.condition,
            objects,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "quality_context",
          });
          return version;
        },
      );
    },

    async getQualityContext(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      return version.facets.quality_context;
    },

    async bindSourceContextRepository(command: BindSourceContextRepositoryCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindSourceContext(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const identity = assertSourceContextBindIdentity({
        scmRepositoryId: command.scmRepositoryId,
        applicationRepositoryId: command.applicationRepositoryId,
      });
      return audited(
        "application_baseline.source_context_bound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            ...(identity.scmRepositoryId
              ? { scmRepositoryId: identity.scmRepositoryId }
              : {}),
            ...(identity.applicationRepositoryId
              ? { applicationRepositoryId: identity.applicationRepositoryId }
              : {}),
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          if (!input.sourceContext) {
            throw new Error("application_baseline.source_context.lookup_required");
          }
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(existing.facets.source_context.authority);
          const resolved = await input.sourceContext.resolve({
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            ...identity,
          });
          if (resolved.status === "not_found") {
            throw new Error("application_baseline.source_context.not_found");
          }
          if (resolved.status === "not_associated") {
            throw new Error("application_baseline.source_context.not_associated");
          }
          const timestamp = now();
          const current = existing.facets.source_context;
          const pinIdentity = honestRevisionIdentity(resolved.pinIdentity);
          const nextRepository = {
            scmRepositoryId: resolved.scmRepositoryId,
            ...(resolved.applicationRepositoryId
              ? { applicationRepositoryId: resolved.applicationRepositoryId }
              : {}),
            ...(pinIdentity
              ? {
                  pin: {
                    identity: pinIdentity,
                    pinnedAt: timestamp,
                  },
                }
              : {}),
          };
          const repositories = upsertSourceContextRepository(
            current.repositories,
            nextRepository,
          );
          assertSourceContextAuthorityMatchesRepositories("known", repositories);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "source_context_bound",
          };
          const next = withFacet(existing.facets, "source_context", {
            authority: "known",
            condition: current.condition,
            repositories,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "source_context",
          });
          return version;
        },
      );
    },

    async unbindSourceContextRepository(command: UnbindSourceContextRepositoryCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindSourceContext(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const identity = assertSourceContextBindIdentity({
        scmRepositoryId: command.scmRepositoryId,
        applicationRepositoryId: command.applicationRepositoryId,
      });
      return audited(
        "application_baseline.source_context_unbound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            ...(identity.scmRepositoryId
              ? { scmRepositoryId: identity.scmRepositoryId }
              : {}),
            ...(identity.applicationRepositoryId
              ? { applicationRepositoryId: identity.applicationRepositoryId }
              : {}),
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(existing.facets.source_context.authority);
          const timestamp = now();
          const current = existing.facets.source_context;
          const repositories = removeSourceContextRepository(
            current.repositories,
            identity,
          );
          const authority = repositories.length === 0 ? "missing" : "known";
          assertSourceContextAuthorityMatchesRepositories(authority, repositories);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "source_context_unbound",
          };
          const next = withFacet(existing.facets, "source_context", {
            authority,
            condition: current.condition,
            repositories,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "source_context",
          });
          return version;
        },
      );
    },

    async getSourceContext(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      return version.facets.source_context;
    },

    async bindEnvironmentContext(command: BindEnvironmentContextCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindEnvironments(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const applicationEnvironmentId = assertEnvironmentBindIdentity(
        command.applicationEnvironmentId,
      );
      return audited(
        "application_baseline.environments_bound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            applicationEnvironmentId,
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          if (!input.environments) {
            throw new Error("application_baseline.environments.lookup_required");
          }
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(existing.facets.environments.authority);
          const resolved = await input.environments.resolve({
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            applicationEnvironmentId,
          });
          if (resolved.status === "not_found") {
            throw new Error("application_baseline.environments.not_found");
          }
          if (resolved.status === "not_associated") {
            throw new Error("application_baseline.environments.not_associated");
          }
          const timestamp = now();
          const current = existing.facets.environments;
          const category = assertEnvironmentCategory(resolved.category);
          const safetyClass = safetyClassSnapshotForBind(category);
          const nextEnvironment = {
            applicationEnvironmentId: resolved.applicationEnvironmentId,
            category,
            ...(safetyClass ? { safetyClass } : {}),
          };
          const environments = upsertEnvironmentContext(
            current.environments,
            nextEnvironment,
          );
          assertEnvironmentsAuthorityMatchesMembers("known", environments);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "environments_bound",
          };
          const next = withFacet(existing.facets, "environments", {
            authority: "known",
            condition: current.condition,
            environments,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "environments",
          });
          return version;
        },
      );
    },

    async unbindEnvironmentContext(command: UnbindEnvironmentContextCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanMayBindEnvironments(actor.actorKind);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      const applicationEnvironmentId = assertEnvironmentBindIdentity(
        command.applicationEnvironmentId,
      );
      return audited(
        "application_baseline.environments_unbound",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            applicationEnvironmentId,
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const existing = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          assertAcceptedFacetPayloadImmutable(existing.facets.environments.authority);
          const timestamp = now();
          const current = existing.facets.environments;
          const environments = removeEnvironmentContext(
            current.environments,
            applicationEnvironmentId,
          );
          const authority = environments.length === 0 ? "missing" : "known";
          assertEnvironmentsAuthorityMatchesMembers(authority, environments);
          const record = {
            kind: "USER-PROVIDED" as const,
            recordedAt: timestamp,
            actorId: command.actorId,
            actorKind: actor.actorKind,
            note: "environments_unbound",
          };
          const next = withFacet(existing.facets, "environments", {
            authority,
            condition: current.condition,
            environments,
            provenance: [...current.provenance, record],
          });
          const version = { ...existing, facets: next };
          await repository.saveVersion(version);
          publish(APPLICATION_BASELINE_EVENT_KEYS.facetRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: existing.applicationId,
            baselineVersionId: existing.id,
            facet: "environments",
          });
          return version;
        },
      );
    },

    async getEnvironments(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      return version.facets.environments;
    },

    async createItem(command: CreateDocumentationItemCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.item_associated",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { kind: command.kind, locatorKind: command.locator.kind },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          assertLocatorDoesNotLiveFollow(command.locator);
          assertCreateItemDoesNotAccept(undefined);
          assertLocatorDoesNotEstablishAcceptance(command.locator, "known");
          if (command.condition) {
            assertDistinctConditionAndAuthority(command.condition, "known");
          }
          const validation = await validateLocatorReference(
            command.locator,
            input.documents,
          );
          if (validation.status === "not_found") {
            throw new Error("application_baseline.documents.not_found");
          }
          const timestamp = now();
          const item: DocumentationItem = {
            id: asDocumentationItemId(ids.itemId()),
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            kind: command.kind,
            locator: command.locator,
            authority: "known",
            ...(command.condition ? { condition: command.condition } : {}),
            provenance: [
              {
                kind:
                  command.locator.kind === "source_discovered"
                    ? "OBSERVED"
                    : "IMPORTED",
                recordedAt: timestamp,
                actorId: command.actorId,
                actorKind: actor.actorKind,
              },
            ],
            ...(command.claims ? { claims: command.claims } : {}),
            ...(command.origin ? { origin: command.origin } : {}),
            current: true,
          };
          assertItemNotSilentlyAccepted(item);
          await repository.saveItem(item);
          publish(APPLICATION_BASELINE_EVENT_KEYS.itemAssociated, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            documentationItemId: item.id,
            documentsValidation: validation.status,
          });
          return item;
        },
      );
    },

    async listItems(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.listItems(tenantId, applicationId);
    },

    async addItemToSet(tenantId, documentationSetId, itemId, actorId) {
      assertActorTenant(actor, tenantId);
      assertActorIdentity(actor, actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.set_membership_pinned",
        {
          tenantId,
          permission,
          correlationId,
          payload: {
            documentationSetId,
            documentationItemId: itemId,
          },
        },
        async () => {
          const set = await repository.getSet(tenantId, documentationSetId);
          if (!set) {
            throw new Error("application_baseline.set.not_found");
          }
          const version = await requireVersion(
            tenantId,
            set.applicationId,
            set.baselineVersionId,
          );
          assertMembershipMutationAllowed(version.status);
          assertAcceptedFacetPayloadImmutable(version.facets.documentation.authority);
          const item = await repository.getItem(tenantId, itemId);
          if (!item || item.applicationId !== set.applicationId) {
            throw new Error("application_baseline.item.not_found");
          }
          assertLocatorDoesNotLiveFollow(item.locator);
          const validation = await validateLocatorReference(
            item.locator,
            input.documents,
          );
          if (validation.status === "not_found") {
            throw new Error("application_baseline.documents.not_found");
          }
          const timestamp = now();
          const next: DocumentationSet = {
            ...set,
            members: [
              ...set.members.filter((member) => member.itemId !== item.id),
              { itemId: item.id, pin: pinFromLocator(item.locator, timestamp) },
            ],
          };
          assertSetHistoryPinned(next);
          await repository.saveSet(next);
          publish(APPLICATION_BASELINE_EVENT_KEYS.membershipPinned, correlationId, {
            correlationId,
            tenantId,
            documentationSetId: set.id,
            documentationItemId: item.id,
            documentsValidation: validation.status,
          });
          return next;
        },
      );
    },

    async getSetForVersion(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      const documentationSet = version.documentationSetId
        ? await repository.getSet(tenantId, version.documentationSetId)
        : await repository.getSetForVersion(tenantId, version.id);
      if (!documentationSet) {
        throw new Error("application_baseline.set.not_found");
      }
      return documentationSet;
    },

    async recordConflict(command: RecordConflictCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.conflict_recorded",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { itemIdA: command.itemIdA, itemIdB: command.itemIdB },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const conflict: DocumentationConflict = {
            id: asDocumentationConflictId(ids.conflictId()),
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            itemIdA: command.itemIdA,
            itemIdB: command.itemIdB,
            assessment: command.assessment,
            provenance: [
              {
                kind: "OBSERVED",
                recordedAt: now(),
                actorId: command.actorId,
                actorKind: actor.actorKind,
              },
            ],
          };
          assertConflictNotMerged(conflict);
          await repository.saveConflict(conflict);
          publish(APPLICATION_BASELINE_EVENT_KEYS.conflictRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            documentationConflictId: conflict.id,
          });
          return conflict;
        },
      );
    },

    async listConflicts(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.listConflicts(tenantId, applicationId);
    },

    async recordObservation(command: RecordObservationCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.observation_recorded",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { scope: command.scope },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const timestamp = now();
          let pin = command.pin
            ? pinIdentityFromLocator(
                command.pin.integrity
                  ? { ...command.pin.locator, integrity: command.pin.integrity }
                  : command.pin.locator,
                command.pin.revisionIdentity,
              )
            : undefined;
          if (command.scope === "item" && !pin && command.itemIds?.[0]) {
            const item = await repository.getItem(command.tenantId, command.itemIds[0]);
            if (!item) {
              throw new Error("application_baseline.item.not_found");
            }
            pin = pinIdentityFromLocator(item.locator);
          }
          const observation: DocumentationObservation = {
            id: asDocumentationObservationId(ids.observationId()),
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            scope: command.scope,
            statement: command.statement,
            cause: command.cause,
            provenance: {
              kind: command.provenanceKind,
              recordedAt: timestamp,
              actorId: command.actorId,
              actorKind: actor.actorKind,
            },
            recordedAt: timestamp,
            evidence: evidenceFromFields({
              itemIds: command.itemIds,
              documentationSetId: command.documentationSetId,
              kindGroup: command.kindGroup,
              facet: command.facet,
              pin,
              ...(command.conflictId
                ? { conflictId: asDocumentationConflictId(command.conflictId) }
                : {}),
              ...(command.extractionId ? { extractionId: command.extractionId } : {}),
              ruleId: command.ruleId,
              classifierId: command.classifierId,
              aiProposalId: command.aiProposalId,
              aiProvider: command.aiProvider,
              aiModel: command.aiModel,
              aiRunId: command.aiRunId,
            }),
            ...(command.supersedesObservationId
              ? { supersedesObservationId: command.supersedesObservationId }
              : {}),
            createdBy: command.actorId,
          };
          assertObservationEvidenceEnvelope(observation);
          await repository.saveObservation(observation);
          publish(APPLICATION_BASELINE_EVENT_KEYS.observationRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            documentationObservationId: observation.id,
          });
          return observation;
        },
      );
    },

    async getObservation(tenantId, applicationId, observationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const observation = await repository.getObservation(tenantId, observationId);
      if (!observation || observation.applicationId !== applicationId) {
        throw new Error("application_baseline.observation.not_found");
      }
      return observation;
    },

    async listObservations(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.listObservations(tenantId, applicationId);
    },

    async understandDocumentationItem(command: UnderstandDocumentationItemCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.extraction_recorded",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { itemId: command.itemId },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const item = await repository.getItem(command.tenantId, command.itemId);
          if (!item || item.applicationId !== command.applicationId) {
            throw new Error("application_baseline.item.not_found");
          }
          let retrieved = undefined;
          if (item.locator.kind === "platform_document" && input.documentContent) {
            retrieved = await input.documentContent.readPinnedContent({
              tenantId: command.tenantId,
              actorId: command.actorId,
              correlationId,
              locator: item.locator,
            });
          }
          const prepared = prepareItemUnderstanding(item, retrieved);
          const timestamp = now();
          const candidate: DocumentationExtraction = {
            id: asDocumentationExtractionId(ids.extractionId()),
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            itemId: item.id,
            pin: prepared.pin,
            ...(prepared.sourceMimeType
              ? { sourceMimeType: prepared.sourceMimeType }
              : {}),
            ...(prepared.displayFilename
              ? { displayFilename: prepared.displayFilename }
              : {}),
            ...(prepared.byteLength !== undefined
              ? { byteLength: prepared.byteLength }
              : {}),
            method: prepared.method,
            understandingState: prepared.understandingState,
            extractedAt: timestamp,
            ...(prepared.artefact ? { artefact: prepared.artefact } : {}),
            ...(prepared.artefactDigestHex
              ? {
                  artefactDigest: {
                    algorithm: "sha256",
                    hex: prepared.artefactDigestHex,
                  },
                }
              : {}),
            ...(prepared.unavailabilityReason
              ? { unavailabilityReason: prepared.unavailabilityReason }
              : {}),
            provenance: {
              kind: "OBSERVED",
              recordedAt: timestamp,
              actorId: command.actorId,
              actorKind: actor.actorKind,
            },
            createdBy: command.actorId,
          };
          const existing = await repository.listExtractions(
            command.tenantId,
            command.applicationId,
          );
          const pinKey = observationPinIdentityKey(candidate.pin);
          const samePin = existing.filter(
            (row) =>
              row.itemId === item.id && observationPinIdentityKey(row.pin) === pinKey,
          );
          const reuseKey = extractionReuseKey(candidate);
          const reusable = samePin.find((row) => extractionReuseKey(row) === reuseKey);
          if (reusable) {
            return reusable;
          }
          const latest = [...samePin]
            .sort(
              (a, b) =>
                a.extractedAt.localeCompare(b.extractedAt) || a.id.localeCompare(b.id),
            )
            .at(-1);
          const extraction: DocumentationExtraction = latest
            ? { ...candidate, supersedesExtractionId: latest.id }
            : candidate;
          await repository.saveExtraction(extraction);
          publish(APPLICATION_BASELINE_EVENT_KEYS.extractionRecorded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            documentationExtractionId: extraction.id,
            documentationItemId: item.id,
            understandingState: extraction.understandingState,
          });
          return extraction;
        },
      );
    },

    async getExtraction(tenantId, applicationId, extractionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const extraction = await repository.getExtraction(tenantId, extractionId);
      if (!extraction || extraction.applicationId !== applicationId) {
        throw new Error("application_baseline.extraction.not_found");
      }
      return extraction;
    },

    async listExtractions(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      return repository.listExtractions(tenantId, applicationId);
    },

    async assessDocumentation(command: AssessDocumentationCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const permission = assertBaselinePermission(actor, "draft");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.assessment_completed",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            kindGroup: command.kindGroup,
          },
        },
        async () => {
          await requireApplication(command.tenantId, command.applicationId);
          const version = await resolveAssessedVersion(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const set = version.documentationSetId
            ? await repository.getSet(command.tenantId, version.documentationSetId)
            : await repository.getSetForVersion(command.tenantId, version.id);
          if (!set) {
            throw new Error("application_baseline.set.not_found");
          }
          const items = await repository.listItems(
            command.tenantId,
            command.applicationId,
          );
          const extractions = await repository.listExtractions(
            command.tenantId,
            command.applicationId,
          );
          const plan = planDocumentationAssessment({
            documentationSet: set,
            items,
            extractions,
            ...(command.kindGroup?.trim()
              ? { kindGroup: command.kindGroup.trim() }
              : {}),
          });
          const existingConflicts = await repository.listConflicts(
            command.tenantId,
            command.applicationId,
          );
          const knownObservations: DocumentationObservation[] = [
            ...(await repository.listObservations(
              command.tenantId,
              command.applicationId,
            )),
          ];
          const timestamp = now();
          const conflictIdByKey = new Map<
            string,
            ReturnType<typeof asDocumentationConflictId>
          >();
          const persistedConflicts: DocumentationConflict[] = [];

          for (const planned of plan.conflicts) {
            const key = unorderedItemPairKey(planned.itemIdA, planned.itemIdB);
            const reusable = existingConflicts.find(
              (row) => unorderedItemPairKey(row.itemIdA, row.itemIdB) === key,
            );
            if (reusable) {
              conflictIdByKey.set(key, reusable.id);
              persistedConflicts.push(reusable);
              continue;
            }
            const conflict: DocumentationConflict = {
              id: asDocumentationConflictId(ids.conflictId()),
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              itemIdA: asDocumentationItemId(planned.itemIdA),
              itemIdB: asDocumentationItemId(planned.itemIdB),
              assessment: planned.assessment,
              provenance: [
                {
                  kind: "OBSERVED",
                  recordedAt: timestamp,
                  actorId: command.actorId,
                  actorKind: actor.actorKind,
                },
              ],
            };
            assertConflictNotMerged(conflict);
            await repository.saveConflict(conflict);
            publish(APPLICATION_BASELINE_EVENT_KEYS.conflictRecorded, correlationId, {
              correlationId,
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              documentationConflictId: conflict.id,
            });
            conflictIdByKey.set(key, conflict.id);
            persistedConflicts.push(conflict);
          }

          const reusedObservationIds: DocumentationObservationId[] = [];
          const persistedObservations: DocumentationObservation[] = [];

          for (const planned of plan.observations) {
            const conflictId = planned.conflictKey
              ? conflictIdByKey.get(planned.conflictKey)
              : undefined;
            const match = knownObservations.find((row) =>
              observationMatchesPlan(row, planned),
            );
            if (match) {
              reusedObservationIds.push(match.id);
              persistedObservations.push(match);
              continue;
            }
            const prior = [...knownObservations]
              .filter((row) => observationSameSubject(row, planned))
              .sort(
                (left, right) =>
                  left.recordedAt.localeCompare(right.recordedAt) ||
                  left.id.localeCompare(right.id),
              )
              .at(-1);
            const itemIds = planned.itemIds?.map((id) => asDocumentationItemId(id));
            const observation: DocumentationObservation = {
              id: asDocumentationObservationId(ids.observationId()),
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              scope: planned.scope,
              statement: planned.statement,
              cause: "deterministic_rule",
              provenance: {
                kind: "OBSERVED",
                recordedAt: timestamp,
                actorId: command.actorId,
                actorKind: actor.actorKind,
              },
              recordedAt: timestamp,
              evidence: evidenceFromFields({
                itemIds,
                documentationSetId: planned.documentationSetId
                  ? asDocumentationSetId(planned.documentationSetId)
                  : undefined,
                kindGroup: planned.kindGroup,
                facet: planned.facet,
                pin: planned.pin,
                ...(conflictId ? { conflictId } : {}),
                ...(planned.extractionId
                  ? { extractionId: asDocumentationExtractionId(planned.extractionId) }
                  : {}),
                ruleId: planned.ruleId,
              }),
              ...(prior ? { supersedesObservationId: prior.id } : {}),
              createdBy: command.actorId,
            };
            assertObservationEvidenceEnvelope(observation);
            await repository.saveObservation(observation);
            publish(
              APPLICATION_BASELINE_EVENT_KEYS.observationRecorded,
              correlationId,
              {
                correlationId,
                tenantId: command.tenantId,
                applicationId: command.applicationId,
                documentationObservationId: observation.id,
              },
            );
            persistedObservations.push(observation);
            knownObservations.push(observation);
          }

          let nextSet = set;
          let nextVersion = version;
          if (version.status === "draft") {
            if (plan.setCondition === "absent" && set.condition === undefined) {
              nextSet = { ...set, condition: "absent" };
              await repository.saveSet(nextSet);
            }
            if (
              plan.setCondition === undefined &&
              set.condition === "absent" &&
              set.members.length > 0
            ) {
              const { condition: _cleared, ...rest } = set;
              nextSet = rest;
              await repository.saveSet(nextSet);
            }
            const documentation = nextVersion.facets.documentation;
            if (
              plan.documentationFacetCondition === "absent" &&
              documentation.condition === undefined
            ) {
              assertDistinctConditionAndAuthority("absent", documentation.authority);
              nextVersion = {
                ...nextVersion,
                facets: withFacet(nextVersion.facets, "documentation", {
                  condition: "absent",
                  authority: documentation.authority,
                  provenance: [
                    ...documentation.provenance,
                    {
                      kind: "OBSERVED",
                      recordedAt: timestamp,
                      actorId: command.actorId,
                      actorKind: actor.actorKind,
                    },
                  ],
                }),
              };
              await repository.saveVersion(nextVersion);
            }
            if (
              plan.documentationFacetCondition === undefined &&
              documentation.condition === "absent" &&
              set.members.length > 0
            ) {
              const { condition: _cleared, ...facetRest } = documentation;
              nextVersion = {
                ...nextVersion,
                facets: {
                  ...nextVersion.facets,
                  documentation: {
                    ...facetRest,
                    facet: "documentation",
                    provenance: [
                      ...documentation.provenance,
                      {
                        kind: "OBSERVED",
                        recordedAt: timestamp,
                        actorId: command.actorId,
                        actorKind: actor.actorKind,
                      },
                    ],
                  },
                },
              };
              await repository.saveVersion(nextVersion);
            }
          }

          publish(APPLICATION_BASELINE_EVENT_KEYS.assessmentCompleted, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            baselineVersionId: nextVersion.id,
            documentationSetId: nextSet.id,
            observationCount: persistedObservations.length,
            conflictCount: persistedConflicts.length,
          });

          return assessmentView(
            nextVersion,
            nextSet,
            persistedObservations,
            persistedConflicts,
            reusedObservationIds,
          );
        },
      );
    },

    async getDocumentationAssessment(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      await requireApplication(tenantId, applicationId);
      const version = await resolveAssessedVersion(
        tenantId,
        applicationId,
        baselineVersionId,
      );
      const set = version.documentationSetId
        ? await repository.getSet(tenantId, version.documentationSetId)
        : await repository.getSetForVersion(tenantId, version.id);
      if (!set) {
        throw new Error("application_baseline.set.not_found");
      }
      const observations = (
        await repository.listObservations(tenantId, applicationId)
      ).filter((row) => isAssessmentRuleId(row.evidence.ruleId ?? ""));
      const cited = new Set(
        observations
          .map((row) => row.evidence.conflictId)
          .filter((id): id is NonNullable<typeof id> => Boolean(id)),
      );
      const conflicts = (
        await repository.listConflicts(tenantId, applicationId)
      ).filter((row) => cited.has(row.id));
      return assessmentView(version, set, observations, conflicts);
    },

    async recordHumanAcceptance(command: RecordHumanAcceptanceCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertAllFiveHumanAcceptanceRetired();
    },

    async recordHumanAcceptanceOfIntent(command: RecordHumanAcceptanceOfIntentCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const correlationId = correlationIdFor(command.correlationId);
      return audited(
        "application_baseline.intent_accepted",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission: "qep.baseline.accept",
          correlationId,
          payload: { baselineVersionId: command.baselineVersionId, facet: "intent" },
        },
        async () => {
          assertHumanActor(actor.actorKind);
          assertHumanAcceptanceOfIntentCommand(command);
          const permission = assertBaselinePermission(actor, "accept");
          assertActorMayEstablishAccepted({
            actorKind: actor.actorKind,
            permission,
          });
          const version = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const currentIntent = version.facets.intent;
          assertIntentMayBeHumanAccepted(currentIntent.statement);
          if (currentIntent.condition) {
            assertDistinctConditionAndAuthority(currentIntent.condition, "accepted");
          }
          const timestamp = now();
          const nextFacetProvenance = appendHumanAcceptanceProvenance(
            currentIntent.provenance,
            timestamp,
            command.actorId,
          );
          assertProvenanceNotErased(currentIntent.provenance, nextFacetProvenance);
          const statement = currentIntent.statement;
          const nextStatementProvenance = appendHumanAcceptanceProvenance(
            statement?.provenance ?? [],
            timestamp,
            command.actorId,
          );
          if (statement) {
            assertProvenanceNotErased(statement.provenance, nextStatementProvenance);
          }
          const facets = withFacet(version.facets, "intent", {
            authority: "accepted",
            condition: currentIntent.condition,
            statement: statement
              ? { ...statement, provenance: nextStatementProvenance }
              : statement,
            provenance: nextFacetProvenance,
          });
          const current = await repository.getCurrentVersion(
            command.tenantId,
            command.applicationId,
          );
          if (current && current.id !== version.id) {
            await repository.saveVersion({
              ...current,
              status: "superseded",
              current: false,
              supersededAt: timestamp,
            });
            publish(APPLICATION_BASELINE_EVENT_KEYS.superseded, correlationId, {
              correlationId,
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              supersededVersionId: current.id,
              successorVersionId: version.id,
            });
          }
          const accepted: ApplicationBaselineVersion = {
            ...version,
            status: "accepted",
            current: true,
            facets,
            acceptedAt: timestamp,
            acceptedBy: command.actorId,
          };
          await repository.saveVersion(accepted);
          publish(APPLICATION_BASELINE_EVENT_KEYS.intentAccepted, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            baselineVersionId: accepted.id,
            acceptedBy: command.actorId,
            acceptedFacetIds: ["intent"],
            overallPositionEligible:
              mayRepresentOverallApplicationQualityPosition(accepted),
          });
          return {
            baselineVersionId: accepted.id,
            acceptedAt: timestamp,
            acceptedBy: command.actorId,
            acceptedFacetIds: ["intent"] as const,
            overallPositionEligible:
              mayRepresentOverallApplicationQualityPosition(accepted),
          };
        },
      );
    },

    async recordHumanAcceptanceOfDocumentation(
      command: RecordHumanAcceptanceOfDocumentationCommand,
    ) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const correlationId = correlationIdFor(command.correlationId);
      return audited(
        "application_baseline.documentation_accepted",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission: "qep.baseline.accept",
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            facet: "documentation",
          },
        },
        async () => {
          assertHumanActor(actor.actorKind);
          assertHumanAcceptanceOfDocumentationCommand(command);
          const permission = assertBaselinePermission(actor, "accept");
          assertActorMayEstablishAccepted({
            actorKind: actor.actorKind,
            permission,
          });
          const version = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const current = version.facets.documentation;
          assertNamedFacetNotAlreadyAccepted(current.authority, "documentation");
          const set = version.documentationSetId
            ? await repository.getSet(command.tenantId, version.documentationSetId)
            : await repository.getSetForVersion(command.tenantId, version.id);
          const acceptedSet = assertDocumentationSetMayBeHumanAccepted(set);
          if (current.condition) {
            assertDistinctConditionAndAuthority(current.condition, "accepted");
          }
          const timestamp = now();
          const nextProvenance = appendHumanAcceptanceProvenance(
            current.provenance,
            timestamp,
            command.actorId,
          );
          assertProvenanceNotErased(current.provenance, nextProvenance);
          const facets = withFacet(version.facets, "documentation", {
            authority: "accepted",
            condition: current.condition,
            documentationSetId: current.documentationSetId ?? acceptedSet.id,
            provenance: nextProvenance,
          });
          const nextVersion: ApplicationBaselineVersion = {
            ...version,
            facets,
          };
          await repository.saveVersion(nextVersion);
          publish(
            APPLICATION_BASELINE_EVENT_KEYS.documentationAccepted,
            correlationId,
            {
              correlationId,
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              baselineVersionId: nextVersion.id,
              acceptedBy: command.actorId,
              acceptedFacetIds: ["documentation"],
              overallPositionEligible:
                mayRepresentOverallApplicationQualityPosition(nextVersion),
            },
          );
          return {
            baselineVersionId: nextVersion.id,
            acceptedAt: timestamp,
            acceptedBy: command.actorId,
            acceptedFacetIds: ["documentation"] as const,
            overallPositionEligible:
              mayRepresentOverallApplicationQualityPosition(nextVersion),
          };
        },
      );
    },

    async recordHumanAcceptanceOfQualityContext(
      command: RecordHumanAcceptanceOfQualityContextCommand,
    ) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      const correlationId = correlationIdFor(command.correlationId);
      return audited(
        "application_baseline.quality_context_accepted",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission: "qep.baseline.accept",
          correlationId,
          payload: {
            baselineVersionId: command.baselineVersionId,
            facet: "quality_context",
          },
        },
        async () => {
          assertHumanActor(actor.actorKind);
          assertHumanAcceptanceOfQualityContextCommand(command);
          const permission = assertBaselinePermission(actor, "accept");
          assertActorMayEstablishAccepted({
            actorKind: actor.actorKind,
            permission,
          });
          const version = await requireDraft(
            command.tenantId,
            command.applicationId,
            command.baselineVersionId,
          );
          const current = version.facets.quality_context;
          assertNamedFacetNotAlreadyAccepted(current.authority, "quality_context");
          assertQualityContextMayBeHumanAccepted(current.objects);
          if (current.condition) {
            assertDistinctConditionAndAuthority(current.condition, "accepted");
          }
          const timestamp = now();
          const nextProvenance = appendHumanAcceptanceProvenance(
            current.provenance,
            timestamp,
            command.actorId,
          );
          assertProvenanceNotErased(current.provenance, nextProvenance);
          const facets = withFacet(version.facets, "quality_context", {
            authority: "accepted",
            condition: current.condition,
            objects: current.objects,
            provenance: nextProvenance,
          });
          const nextVersion: ApplicationBaselineVersion = {
            ...version,
            facets,
          };
          await repository.saveVersion(nextVersion);
          publish(
            APPLICATION_BASELINE_EVENT_KEYS.qualityContextAccepted,
            correlationId,
            {
              correlationId,
              tenantId: command.tenantId,
              applicationId: command.applicationId,
              baselineVersionId: nextVersion.id,
              acceptedBy: command.actorId,
              acceptedFacetIds: ["quality_context"],
              overallPositionEligible:
                mayRepresentOverallApplicationQualityPosition(nextVersion),
            },
          );
          return {
            baselineVersionId: nextVersion.id,
            acceptedAt: timestamp,
            acceptedBy: command.actorId,
            acceptedFacetIds: ["quality_context"] as const,
            overallPositionEligible:
              mayRepresentOverallApplicationQualityPosition(nextVersion),
          };
        },
      );
    },

    async supersedeAcceptedVersion(command: SupersedeAcceptedVersionCommand) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertHumanActor(actor.actorKind);
      const permission = assertBaselinePermission(actor, "accept");
      const correlationId = correlationIdFor();
      return audited(
        "application_baseline.superseded",
        {
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          permission,
          correlationId,
          payload: { supersededVersionId: command.acceptedVersionId },
        },
        async () => {
          const version = await requireVersion(
            command.tenantId,
            command.applicationId,
            command.acceptedVersionId,
          );
          if (version.status !== "accepted") {
            throw new Error("application_baseline.version.not_accepted");
          }
          const timestamp = now();
          const superseded: ApplicationBaselineVersion = {
            ...version,
            status: "superseded",
            current: false,
            supersededAt: timestamp,
          };
          await repository.saveVersion(superseded);
          publish(APPLICATION_BASELINE_EVENT_KEYS.superseded, correlationId, {
            correlationId,
            tenantId: command.tenantId,
            applicationId: command.applicationId,
            supersededVersionId: version.id,
            successorVersionId: "",
          });
          return superseded;
        },
      );
    },

    async readAcceptedSnapshot(tenantId, applicationId, baselineVersionId) {
      assertActorTenant(actor, tenantId);
      assertBaselineInspect(actor);
      const version = await requireVersion(tenantId, applicationId, baselineVersionId);
      if (version.status === "draft") {
        throw new Error("application_baseline.snapshot.not_accepted");
      }
      const documentationSet = version.documentationSetId
        ? await repository.getSet(tenantId, version.documentationSetId)
        : await repository.getSetForVersion(tenantId, version.id);
      return {
        version,
        ...(documentationSet ? { documentationSet } : {}),
      };
    },
  };
}
