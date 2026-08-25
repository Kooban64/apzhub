import type {
  ApplicationBaselineVersionId,
  DocumentationConflictId,
  DocumentationItemId,
  DocumentationObservationId,
  DocumentationExtractionId,
  DocumentationSetId,
} from "./identifiers";
import type { DocumentationLocator, DocumentationPin, IntegrityPin } from "./locators";
import type {
  ActorKind,
  ApplicationEnvironmentCategory,
  AuthorityState,
  BaselineFacetId,
  BaselineVersionStatus,
  ConditionState,
  DocumentationKind,
  EnvironmentSafetyClass,
  ObservationCause,
  ObservationProvenanceKind,
  ObservationScope,
  ProvenanceKind,
} from "./vocabulary";
import type {
  ContentUnderstandingState,
  ExtractionMethod,
  ExtractionUnavailabilityReason,
} from "./understanding/vocabulary";
import type { DeterministicExtractionArtefact } from "./understanding/understand-bytes";
import type { QualityContextKind } from "./quality-context/vocabulary";

export type ProvenanceRecord = {
  readonly kind: ProvenanceKind;
  readonly recordedAt: string;
  readonly actorId?: string;
  readonly actorKind?: ActorKind;
  readonly note?: string;
};

/**
 * Intent is a Baseline artefact. Application identity `description` from
 * `qep-applications` is unaccepted free text and is not this object.
 */
export type IntentStatement = {
  readonly text: string;
  readonly provenance: readonly ProvenanceRecord[];
};

export type FacetAuthority = {
  readonly facet: BaselineFacetId;
  readonly authority: AuthorityState;
  readonly provenance: readonly ProvenanceRecord[];
  readonly condition?: ConditionState;
};

export type IntentFacet = FacetAuthority & {
  readonly facet: "intent";
  readonly statement?: IntentStatement;
};

export type DocumentationFacet = FacetAuthority & {
  readonly facet: "documentation";
  readonly documentationSetId?: DocumentationSetId;
};

export type SourceContextPin = {
  readonly identity: string;
  readonly pinnedAt: string;
};

export type SourceContextRef = {
  readonly applicationRepositoryId?: string;
  readonly scmRepositoryId: string;
  readonly pin?: SourceContextPin;
};

export type SourceContextFacet = FacetAuthority & {
  readonly facet: "source_context";
  readonly repositories: readonly SourceContextRef[];
};

export type EnvironmentContextRef = {
  readonly applicationEnvironmentId: string;
  readonly category: ApplicationEnvironmentCategory;
  readonly safetyClass?: EnvironmentSafetyClass;
};

export type EnvironmentsFacet = FacetAuthority & {
  readonly facet: "environments";
  readonly environments: readonly EnvironmentContextRef[];
};

export type QualityContextPin = {
  readonly identity: string;
  readonly pinnedAt: string;
};

export type QualityContextRef = {
  readonly kind: QualityContextKind;
  readonly objectId: string;
  readonly pin?: QualityContextPin;
};

export type QualityContextFacet = FacetAuthority & {
  readonly facet: "quality_context";
  readonly objects: readonly QualityContextRef[];
};

export type BaselineFacets = {
  readonly intent: IntentFacet;
  readonly documentation: DocumentationFacet;
  readonly source_context: SourceContextFacet;
  readonly environments: EnvironmentsFacet;
  readonly quality_context: QualityContextFacet;
};

export type ApplicationBaselineVersion = {
  readonly id: ApplicationBaselineVersionId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly status: BaselineVersionStatus;
  readonly current: boolean;
  readonly facets: BaselineFacets;
  readonly documentationSetId?: DocumentationSetId;
  readonly createdAt: string;
  readonly createdBy: string;
  readonly acceptedAt?: string;
  readonly acceptedBy?: string;
  readonly supersededAt?: string;
};

export type BaselineReuseRelationship = {
  readonly kind: "reused";
  readonly fromVersionId: ApplicationBaselineVersionId;
  readonly toVersionId: ApplicationBaselineVersionId;
};

export type DocumentationItem = {
  readonly id: DocumentationItemId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly kind: DocumentationKind;
  readonly locator: DocumentationLocator;
  readonly authority: AuthorityState;
  readonly condition?: ConditionState;
  readonly provenance: readonly ProvenanceRecord[];
  readonly claims?: string;
  readonly origin?: string;
  readonly supersedesItemId?: DocumentationItemId;
  readonly current: boolean;
};

export type DocumentationSetMember = {
  readonly itemId: DocumentationItemId;
  readonly pin: DocumentationPin;
};

export type DocumentationSet = {
  readonly id: DocumentationSetId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly condition?: ConditionState;
  readonly members: readonly DocumentationSetMember[];
};

export type DocumentationConflict = {
  readonly id: DocumentationConflictId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly itemIdA: DocumentationItemId;
  readonly itemIdB: DocumentationItemId;
  readonly assessment: string;
  readonly provenance: readonly ProvenanceRecord[];
};

/**
 * Pin identity the observation is historically bound to (C10).
 * Not a live-follow. Not an extraction artefact (AB-02.3-B).
 */
export type ObservationPinIdentity = {
  readonly locator: DocumentationLocator;
  readonly revisionIdentity: string;
  readonly integrity?: IntegrityPin;
};

/**
 * C8 evidence envelope. Omit only when genuinely inapplicable.
 * Must not imply extraction, content-understanding, or AI runs that did not occur.
 */
export type DocumentationObservationEvidence = {
  readonly itemIds?: readonly DocumentationItemId[];
  readonly documentationSetId?: DocumentationSetId;
  readonly kindGroup?: string;
  readonly facet?: BaselineFacetId;
  readonly pin?: ObservationPinIdentity;
  readonly conflictId?: DocumentationConflictId;
  readonly extractionId?: DocumentationExtractionId;
  readonly ruleId?: string;
  readonly classifierId?: string;
  readonly aiProposalId?: string;
  readonly aiProvider?: string;
  readonly aiModel?: string;
  readonly aiRunId?: string;
};

export type DocumentationObservation = {
  readonly id: DocumentationObservationId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly scope: ObservationScope;
  readonly statement: string;
  readonly cause: ObservationCause;
  readonly provenance: ProvenanceRecord & { readonly kind: ObservationProvenanceKind };
  readonly recordedAt: string;
  readonly evidence: DocumentationObservationEvidence;
  readonly supersedesObservationId?: DocumentationObservationId;
  readonly createdBy: string;
};

/**
 * Pin-bound extraction/understanding record (AB-02.3-B).
 * Derived understanding, not a copy of Platform Document bytes and not a
 * documentation-quality judgement.
 */
export type DocumentationExtraction = {
  readonly id: DocumentationExtractionId;
  readonly tenantId: string;
  readonly applicationId: string;
  readonly itemId: DocumentationItemId;
  readonly pin: ObservationPinIdentity;
  readonly sourceMimeType?: string;
  readonly displayFilename?: string;
  readonly byteLength?: number;
  readonly method: ExtractionMethod;
  readonly understandingState: ContentUnderstandingState;
  readonly extractedAt: string;
  readonly artefact?: DeterministicExtractionArtefact;
  readonly artefactDigest?: IntegrityPin;
  readonly unavailabilityReason?: ExtractionUnavailabilityReason;
  readonly supersedesExtractionId?: DocumentationExtractionId;
  readonly provenance: ProvenanceRecord & { readonly kind: "OBSERVED" };
  readonly createdBy: string;
};
