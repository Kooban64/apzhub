export {
  APPLICATION_BASELINE_SERVICE_ID,
  QEP_APPLICATION_BASELINE_CONTRACTS_VERSION,
} from "./version";

export {
  APPLICATION_BASELINE_VERSION_ID_PREFIX,
  APPLICATION_IDENTITY_ID_PREFIX,
  DOCUMENTATION_CONFLICT_ID_PREFIX,
  DOCUMENTATION_EXTRACTION_ID_PREFIX,
  DOCUMENTATION_ITEM_ID_PREFIX,
  DOCUMENTATION_OBSERVATION_ID_PREFIX,
  DOCUMENTATION_SET_ID_PREFIX,
  REQUIREMENT_BASELINE_ID_PREFIX,
  asApplicationBaselineVersionId,
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
  isApplicationBaselineVersionId,
  isDocumentationConflictId,
  isDocumentationExtractionId,
  isDocumentationItemId,
  isDocumentationObservationId,
  isDocumentationSetId,
  isRequirementBaselineId,
  type ApplicationBaselineVersionId,
  type DocumentationConflictId,
  type DocumentationExtractionId,
  type DocumentationItemId,
  type DocumentationObservationId,
  type DocumentationSetId,
} from "./identifiers";

export {
  ACTOR_KINDS,
  APPLICATION_ENVIRONMENT_CATEGORIES,
  AUTHORITY_STATES,
  BASELINE_FACET_IDS,
  BASELINE_REUSE_RELATIONSHIP,
  BASELINE_VERSION_STATUSES,
  CONDITION_STATES,
  DOCUMENTATION_KIND_CATALOGUE,
  DOCUMENTATION_LOCATOR_KINDS,
  ENVIRONMENT_SAFETY_CLASSES,
  OBSERVATION_CAUSES,
  OBSERVATION_PROVENANCE_KINDS,
  OBSERVATION_SCOPES,
  PROVENANCE_KINDS,
  isAuthorityState,
  isApplicationEnvironmentCategory,
  isBaselineFacetId,
  isBaselineVersionStatus,
  isConditionState,
  isDocumentationKind,
  isDocumentationLocatorKind,
  isEnvironmentSafetyClass,
  isObservationCause,
  isObservationProvenanceKind,
  isObservationScope,
  isProvenanceKind,
  isSeedDocumentationKind,
  type ActorKind,
  type ApplicationEnvironmentCategory,
  type AuthorityState,
  type BaselineFacetId,
  type BaselineVersionStatus,
  type ConditionState,
  type DocumentationKind,
  type DocumentationLocatorKind,
  type EnvironmentSafetyClass,
  type ObservationCause,
  type ObservationProvenanceKind,
  type ObservationScope,
  type ProvenanceKind,
  type SeedDocumentationKind,
} from "./vocabulary";

export {
  APPLICATION_BASELINE_PERMISSIONS,
  APPLICATION_BASELINE_PERMISSION_OPERATIONS,
  isApplicationBaselinePermission,
  requiredPermissionFor,
  type ApplicationBaselinePermission,
  type ApplicationBaselinePermissionOperation,
} from "./permissions";

export {
  APPLICATION_BASELINE_EVENT_KEYS,
  APPLICATION_BASELINE_EVENT_MANIFEST_IDS,
  type ApplicationBaselineEventKey,
} from "./events";

export {
  locatorKind,
  pinFollowsLiveDocumentHead,
  pinFromLocator,
  revisionIdentityForLocator,
  type DocumentationLocator,
  type DocumentationPin,
  type ExternalReferenceLocator,
  type IntegrityAlgorithm,
  type IntegrityPin,
  type PlatformDocumentLocator,
  type SourceDiscoveredLocator,
} from "./locators";

export type {
  ApplicationBaselineVersion,
  BaselineFacets,
  BaselineReuseRelationship,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationFacet,
  DocumentationItem,
  DocumentationObservation,
  DocumentationObservationEvidence,
  DocumentationSet,
  DocumentationSetMember,
  EnvironmentContextRef,
  EnvironmentsFacet,
  FacetAuthority,
  IntentFacet,
  IntentStatement,
  ObservationPinIdentity,
  ProvenanceRecord,
  QualityContextFacet,
  QualityContextPin,
  QualityContextRef,
  SourceContextFacet,
  SourceContextPin,
  SourceContextRef,
} from "./models";

export type {
  AssessDocumentationCommand,
  AssociateDocumentationItemCommand,
  CreateDocumentationItemCommand,
  CreateDraftVersionCommand,
  DocumentationAssessmentResult,
  RecordConflictCommand,
  RecordHumanAcceptanceCommand,
  RecordHumanAcceptanceOfDocumentationCommand,
  RecordHumanAcceptanceOfDocumentationResult,
  RecordHumanAcceptanceOfIntentCommand,
  RecordHumanAcceptanceOfIntentResult,
  RecordHumanAcceptanceOfQualityContextCommand,
  RecordHumanAcceptanceOfQualityContextResult,
  RecordHumanAcceptanceResult,
  RecordObservationCommand,
  SetFacetAuthorityCommand,
  SetFacetConditionCommand,
  PutIntentStatementCommand,
  ClearIntentStatementCommand,
  BindQualityContextObjectCommand,
  BindSourceContextRepositoryCommand,
  BindEnvironmentContextCommand,
  UnbindQualityContextObjectCommand,
  UnbindSourceContextRepositoryCommand,
  UnbindEnvironmentContextCommand,
  SupersedeAcceptedVersionCommand,
  UnderstandDocumentationItemCommand,
} from "./commands";

export {
  assertIntentAuthorityMatchesStatement,
  assertIntentClearRemovesStatement,
  assertHumanMayAuthorIntent,
  assertIntentMayBeHumanAccepted,
  assertIntentStatementText,
  intentStatementHasText,
} from "./intent/invariants";
export {
  APPLICATION_DESCRIPTION_INTENT_SOURCE,
  INTENT_IMPORTED_FROM_DESCRIPTION_NOTE,
  INTENT_STATEMENT_MAX_CHARS,
} from "./intent/vocabulary";

export {
  QUALITY_CONTEXT_KINDS,
  isQualityContextKind,
  type QualityContextKind,
} from "./quality-context/vocabulary";
export {
  assertQualityContextAuthorityMatchesObjects,
  assertQualityContextKind,
  assertQualityContextObjectId,
  assertHumanMayBindQualityContext,
} from "./quality-context/invariants";
export { createInMemoryQualityContextLookup } from "./quality-context/in-memory-lookup";

export {
  assertSourceContextAuthorityMatchesRepositories,
  assertSourceContextBindIdentity,
  assertHumanMayBindSourceContext,
  honestRevisionIdentity,
  isHonestRevisionIdentity,
} from "./source-context/invariants";
export { createInMemorySourceContextLookup } from "./source-context/in-memory-lookup";

export {
  assertEnvironmentsAuthorityMatchesMembers,
  assertEnvironmentBindIdentity,
  assertHumanMayBindEnvironments,
  safetyClassSnapshotForBind,
} from "./environments/invariants";
export { createInMemoryEnvironmentContextLookup } from "./environments/in-memory-lookup";

export {
  appendHumanAcceptanceProvenance,
  assertActorMayEstablishAccepted,
  assertAiProposalDoesNotAccept,
  assertAcceptedPartialIsValid,
  assertAllFiveHumanAcceptanceRetired,
  assertConflictNotMerged,
  assertCreateItemDoesNotAccept,
  assertDistinctConditionAndAuthority,
  assertEnvironmentCannotImpersonateProduction,
  assertHumanAcceptanceCommand,
  assertHumanAcceptanceOfIntentCommand,
  assertHumanAcceptanceOfDocumentationCommand,
  assertHumanAcceptanceOfQualityContextCommand,
  assertItemNotSilentlyAccepted,
  assertLocatorDoesNotEstablishAcceptance,
  assertMembershipMutationAllowed,
  assertProvenanceNotErased,
  assertSetHistoryPinned,
  assertNamedFacetNotAlreadyAccepted,
  assertDocumentationSetMayBeHumanAccepted,
  assertQualityContextMayBeHumanAccepted,
  assertAcceptedFacetPayloadImmutable,
  mayRepresentOverallApplicationQualityPosition,
  safetyClassForEnvironmentCategory,
} from "./guards";

export {
  assertObservationEvidenceEnvelope,
  assertObservationImmutable,
  assertObservationPersistable,
  assertObservationProvenanceKind,
  assertSamePinSupersession,
  observationPinIdentityKey,
  pinIdentityFromLocator,
} from "./observations/invariants";

export {
  CONTENT_UNDERSTANDING_STATES,
  EXTRACTION_METHODS,
  EXTRACTION_UNAVAILABILITY_REASONS,
  isContentUnderstandingState,
  isExtractionMethod,
  isExtractionUnavailabilityReason,
  type ContentUnderstandingState,
  type ExtractionMethod,
  type ExtractionUnavailabilityReason,
} from "./understanding/vocabulary";

export {
  htmlExtractorAvailable,
  understandRetrievedBytes,
} from "./understanding/understand-bytes";

export {
  ASSESSMENT_RULE_IDS,
  ASSESSMENT_RULE_ID_PREFIX,
  isAssessmentRuleId,
  isItemUnderstandingRule,
  isKindIdentificationRule,
  type AssessmentRuleId,
} from "./assessment/vocabulary";

export {
  createInMemoryPlatformDocumentContentReader,
  pinnedDocumentContentKey,
  prepareItemUnderstanding,
  type PinnedDocumentRead,
  type PlatformDocumentContentReader,
} from "./understanding/prepare-item";

export type { ApplicationBaselineService } from "./service-contract";

export { missingBaselineFacets, assertAllFacetsPresent } from "./defaults";

export type { ApplicationBaselineRepository } from "./application/repository";
export { createInMemoryApplicationBaselineRepository } from "./application/in-memory-repository";
export { createApplicationBaselinePersistence } from "./infrastructure/persistence";
export { createPostgresApplicationBaselineRepository } from "./infrastructure/postgres/baseline-repository";
export { createApplicationBaselineService } from "./application/baseline-service";
export type { CreateApplicationBaselineServiceInput } from "./application/baseline-service";
export { createApplicationBaselineRuntime } from "./compose";
export {
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createBaselineIdFactory,
} from "./application/runtime-support";
export {
  hasBaselinePermission,
  assertBaselineInspect,
} from "./application/authorization";
export type {
  BaselineActorContext,
  BaselineAuditRecord,
  BaselineAuditSink,
  BaselineEventPublisher,
  PlatformDocumentLocatorValidator,
  ApplicationIdentityLookup,
  QualityContextObjectLookup,
  QualityContextLookupResult,
  SourceContextRepositoryLookup,
  SourceContextLookupResult,
  EnvironmentContextLookup,
  EnvironmentContextLookupResult,
} from "./application/ports";

export {
  ApplicationBaselineIngestError,
  INGEST_ERROR_CODES,
  isApplicationBaselineIngestError,
} from "./ingest/errors";
export {
  matchDefaultExclusionPolicy,
  type DefaultExclusionMatch,
} from "./ingest/exclusion-policy";
export {
  QEP_SINGLE_FILE_MAX_BYTES,
  assertInspectionReleased,
  inspectSingleFile,
  inspectionPermitsDocumentationUse,
  originalFilename,
  resolveAllowedMimeType,
  sha256Hex,
  type IngestInspection,
  type IngestInspectionReleased,
} from "./ingest/inspect";
export { resolveIngestKind, suggestDocumentationKind } from "./ingest/kind-suggestion";
export {
  ingestSingleFile,
  type GovernedDocumentCapture,
  type GovernedDocumentCaptureInput,
  type GovernedDocumentCaptureResult,
  type IngestSingleFileCommand,
  type IngestSingleFileResult,
} from "./ingest/single-file-ingest";
export {
  referenceExistingPlatformDocument,
  type PlatformDocumentVersionIdentity,
  type PlatformDocumentVersionLookup,
  type PlatformDocumentVersionLookupResult,
  type ReferenceExistingPlatformDocumentCommand,
  type ReferenceExistingPlatformDocumentResult,
} from "./ingest/platform-document-reference";
export {
  QEP_ARCHIVE_INSPECTION_TTL_MS,
  QEP_ARCHIVE_MAX_COMPRESSED_BYTES,
  QEP_ARCHIVE_MAX_EXPANDED_BYTES,
  QEP_ARCHIVE_MAX_MEMBER_COUNT,
  type ArchiveLimits,
} from "./ingest/archive-limits";
export {
  inspectArchive,
  extractArchiveMemberBytes,
  type ArchiveFormat,
  type ArchiveInspectionManifest,
  type ArchiveMemberManifest,
  type ArchiveMemberOutcome,
} from "./ingest/archive-inspect";
export {
  commitArchiveInspection,
  inspectArchiveForIngest,
  createInMemoryArchiveInspectionStore,
  type ArchiveInspectionStore,
  type ArchiveIngestOperationState,
  type ArchiveMemberCommitResult,
  type CommitArchiveIngestResult,
  type InspectArchiveIngestResult,
} from "./ingest/archive-ingest";
export {
  parseExternalReference,
  redactExternalReferenceForAudit,
  externalReferencePinClass,
  externalReferenceIsMutable,
  type ExternalReferencePinClass,
  type ParsedExternalReference,
  type RegisterExternalReferenceInput,
} from "./ingest/external-reference";
export {
  EXTERNAL_REFERENCE_ORIGIN,
  registerExternalReference,
  type RegisterExternalReferenceCommand,
  type RegisterExternalReferenceResult,
} from "./ingest/external-reference-ingest";
