import type {
  ApplicationBaselineVersionId,
  DocumentationItemId,
  DocumentationObservationId,
  DocumentationExtractionId,
  DocumentationSetId,
} from "./identifiers";
import type { DocumentationLocator, IntegrityPin } from "./locators";
import type {
  AuthorityState,
  BaselineFacetId,
  BaselineVersionStatus,
  ConditionState,
  DocumentationKind,
  ObservationCause,
  ObservationProvenanceKind,
  ObservationScope,
} from "./vocabulary";
import type { DocumentationConflict, DocumentationObservation } from "./models";

export type CreateDraftVersionCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
};

export type AssociateDocumentationItemCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly documentationSetId: DocumentationSetId;
  readonly itemId: DocumentationItemId;
  readonly actorId: string;
};

export type CreateDocumentationItemCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly kind: DocumentationKind;
  readonly locator: DocumentationLocator;
  readonly actorId: string;
  readonly claims?: string;
  readonly origin?: string;
  readonly condition?: ConditionState;
};

export type RecordConflictCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly itemIdA: DocumentationItemId;
  readonly itemIdB: DocumentationItemId;
  readonly assessment: string;
  readonly actorId: string;
};

export type ObservationPinInput = {
  readonly locator: DocumentationLocator;
  readonly revisionIdentity?: string;
  readonly integrity?: IntegrityPin;
};

export type RecordObservationCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly scope: ObservationScope;
  readonly statement: string;
  readonly cause: ObservationCause;
  readonly provenanceKind: ObservationProvenanceKind;
  readonly itemIds?: readonly DocumentationItemId[];
  readonly documentationSetId?: DocumentationSetId;
  readonly kindGroup?: string;
  readonly facet?: BaselineFacetId;
  readonly pin?: ObservationPinInput;
  readonly conflictId?: string;
  readonly ruleId?: string;
  readonly classifierId?: string;
  readonly aiProposalId?: string;
  readonly aiProvider?: string;
  readonly aiModel?: string;
  readonly aiRunId?: string;
  readonly supersedesObservationId?: DocumentationObservationId;
  readonly extractionId?: DocumentationExtractionId;
};

export type UnderstandDocumentationItemCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly itemId: DocumentationItemId;
};

export type AssessDocumentationCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly actorId: string;
  readonly baselineVersionId?: ApplicationBaselineVersionId;
  readonly kindGroup?: string;
};

export type DocumentationAssessmentResult = {
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly documentationSetId: DocumentationSetId;
  readonly observations: readonly DocumentationObservation[];
  readonly conflicts: readonly DocumentationConflict[];
  readonly reusedObservationIds: readonly DocumentationObservationId[];
  readonly setCondition?: ConditionState;
  readonly documentationFacetCondition?: ConditionState;
  readonly documentationFacetAuthority: AuthorityState;
  readonly baselineStatus: BaselineVersionStatus;
};

export type SetFacetAuthorityCommand = {
  readonly tenantId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly facet: BaselineFacetId;
  readonly authority: Exclude<AuthorityState, "accepted">;
  readonly actorId: string;
};

export type PutIntentStatementCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly text?: string;
  readonly source?: "application_description";
};

export type ClearIntentStatementCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
};

export type BindQualityContextObjectCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly kind: string;
  readonly objectId: string;
};

export type UnbindQualityContextObjectCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly kind: string;
  readonly objectId: string;
};

export type BindSourceContextRepositoryCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly scmRepositoryId?: string;
  readonly applicationRepositoryId?: string;
};

export type UnbindSourceContextRepositoryCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly scmRepositoryId?: string;
  readonly applicationRepositoryId?: string;
};

export type BindEnvironmentContextCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly applicationEnvironmentId: string;
};

export type UnbindEnvironmentContextCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly applicationEnvironmentId: string;
};

export type SetFacetConditionCommand = {
  readonly tenantId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly facet: BaselineFacetId;
  readonly condition: ConditionState;
  readonly actorId: string;
};

/**
 * Historical all-five acceptance command. AB-07-A retires this as an
 * authority path: `recordHumanAcceptance` must fail closed. Named-facet
 * commands are the only remaining accept paths besides Intent-B.
 */
export type RecordHumanAcceptanceCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly actorKind: "human";
  readonly correlationId?: string;
};

export type SupersedeAcceptedVersionCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly acceptedVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
};

export type RecordHumanAcceptanceResult = {
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly acceptedAt: string;
  readonly acceptedBy: string;
};

/**
 * AB-03-I-B Intent-facet human acceptance. Does not accept the other four
 * facets. All-five `recordHumanAcceptance` is retired (AB-07-A).
 */
export type RecordHumanAcceptanceOfIntentCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly actorKind: "human";
  readonly correlationId?: string;
};

export type RecordHumanAcceptanceOfIntentResult = {
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly acceptedAt: string;
  readonly acceptedBy: string;
  readonly acceptedFacetIds: readonly ["intent"];
  readonly overallPositionEligible: boolean;
};

/**
 * AB-07-A Documentation-facet human acceptance. Draft-only. Does not freeze
 * the version. Does not accept other facets.
 */
export type RecordHumanAcceptanceOfDocumentationCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly actorKind: "human";
  readonly correlationId?: string;
};

export type RecordHumanAcceptanceOfDocumentationResult = {
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly acceptedAt: string;
  readonly acceptedBy: string;
  readonly acceptedFacetIds: readonly ["documentation"];
  readonly overallPositionEligible: boolean;
};

/**
 * AB-07-A Quality Context-facet human acceptance. Draft-only. Does not freeze
 * the version. Does not bind, unbind, or refresh pins.
 */
export type RecordHumanAcceptanceOfQualityContextCommand = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly actorId: string;
  readonly actorKind: "human";
  readonly correlationId?: string;
};

export type RecordHumanAcceptanceOfQualityContextResult = {
  readonly baselineVersionId: ApplicationBaselineVersionId;
  readonly acceptedAt: string;
  readonly acceptedBy: string;
  readonly acceptedFacetIds: readonly ["quality_context"];
  readonly overallPositionEligible: boolean;
};
