import type {
  AssessDocumentationCommand,
  BindQualityContextObjectCommand,
  BindSourceContextRepositoryCommand,
  BindEnvironmentContextCommand,
  ClearIntentStatementCommand,
  CreateDocumentationItemCommand,
  CreateDraftVersionCommand,
  DocumentationAssessmentResult,
  PutIntentStatementCommand,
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
  SupersedeAcceptedVersionCommand,
  UnbindQualityContextObjectCommand,
  UnbindSourceContextRepositoryCommand,
  UnbindEnvironmentContextCommand,
  UnderstandDocumentationItemCommand,
} from "./commands";
import type {
  ApplicationBaselineVersion,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  DocumentationSet,
  IntentFacet,
  QualityContextFacet,
  SourceContextFacet,
  EnvironmentsFacet,
} from "./models";
import type {
  ApplicationBaselineVersionId,
  DocumentationExtractionId,
  DocumentationObservationId,
} from "./identifiers";

/**
 * Platform Service contract. Persistence is AB-FND-02.
 * Runtime authority is AB-FND-03 (frozen). HTTP wiring is AB-FND-04.
 * Read projections below are the same service — not a second runtime.
 */
export type ApplicationBaselineService = {
  createDraftVersion(
    command: CreateDraftVersionCommand,
  ): Promise<ApplicationBaselineVersion>;
  getVersion(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<ApplicationBaselineVersion>;
  listVersions(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly ApplicationBaselineVersion[]>;
  getCurrentVersion(
    tenantId: string,
    applicationId: string,
  ): Promise<ApplicationBaselineVersion | undefined>;
  setFacetAuthority(
    command: SetFacetAuthorityCommand,
  ): Promise<ApplicationBaselineVersion>;
  setFacetCondition(
    command: SetFacetConditionCommand,
  ): Promise<ApplicationBaselineVersion>;
  putIntentStatement(
    command: PutIntentStatementCommand,
  ): Promise<ApplicationBaselineVersion>;
  clearIntentStatement(
    command: ClearIntentStatementCommand,
  ): Promise<ApplicationBaselineVersion>;
  getIntent(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<IntentFacet>;
  bindQualityContextObject(
    command: BindQualityContextObjectCommand,
  ): Promise<ApplicationBaselineVersion>;
  unbindQualityContextObject(
    command: UnbindQualityContextObjectCommand,
  ): Promise<ApplicationBaselineVersion>;
  getQualityContext(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<QualityContextFacet>;
  bindSourceContextRepository(
    command: BindSourceContextRepositoryCommand,
  ): Promise<ApplicationBaselineVersion>;
  unbindSourceContextRepository(
    command: UnbindSourceContextRepositoryCommand,
  ): Promise<ApplicationBaselineVersion>;
  getSourceContext(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<SourceContextFacet>;
  bindEnvironmentContext(
    command: BindEnvironmentContextCommand,
  ): Promise<ApplicationBaselineVersion>;
  unbindEnvironmentContext(
    command: UnbindEnvironmentContextCommand,
  ): Promise<ApplicationBaselineVersion>;
  getEnvironments(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<EnvironmentsFacet>;
  createItem(command: CreateDocumentationItemCommand): Promise<DocumentationItem>;
  listItems(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationItem[]>;
  addItemToSet(
    tenantId: string,
    documentationSetId: DocumentationSet["id"],
    itemId: DocumentationItem["id"],
    actorId: string,
  ): Promise<DocumentationSet>;
  getSetForVersion(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<DocumentationSet>;
  recordConflict(command: RecordConflictCommand): Promise<DocumentationConflict>;
  listConflicts(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationConflict[]>;
  recordObservation(
    command: RecordObservationCommand,
  ): Promise<DocumentationObservation>;
  getObservation(
    tenantId: string,
    applicationId: string,
    observationId: DocumentationObservationId,
  ): Promise<DocumentationObservation>;
  listObservations(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationObservation[]>;
  understandDocumentationItem(
    command: UnderstandDocumentationItemCommand,
  ): Promise<DocumentationExtraction>;
  getExtraction(
    tenantId: string,
    applicationId: string,
    extractionId: DocumentationExtractionId,
  ): Promise<DocumentationExtraction>;
  listExtractions(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationExtraction[]>;
  assessDocumentation(
    command: AssessDocumentationCommand,
  ): Promise<DocumentationAssessmentResult>;
  getDocumentationAssessment(
    tenantId: string,
    applicationId: string,
    baselineVersionId?: ApplicationBaselineVersionId,
  ): Promise<DocumentationAssessmentResult>;
  recordHumanAcceptance(
    command: RecordHumanAcceptanceCommand,
  ): Promise<RecordHumanAcceptanceResult>;
  recordHumanAcceptanceOfIntent(
    command: RecordHumanAcceptanceOfIntentCommand,
  ): Promise<RecordHumanAcceptanceOfIntentResult>;
  recordHumanAcceptanceOfDocumentation(
    command: RecordHumanAcceptanceOfDocumentationCommand,
  ): Promise<RecordHumanAcceptanceOfDocumentationResult>;
  recordHumanAcceptanceOfQualityContext(
    command: RecordHumanAcceptanceOfQualityContextCommand,
  ): Promise<RecordHumanAcceptanceOfQualityContextResult>;
  supersedeAcceptedVersion(
    command: SupersedeAcceptedVersionCommand,
  ): Promise<ApplicationBaselineVersion>;
  readAcceptedSnapshot(
    tenantId: string,
    applicationId: string,
    baselineVersionId: ApplicationBaselineVersionId,
  ): Promise<{
    readonly version: ApplicationBaselineVersion;
    readonly documentationSet?: DocumentationSet;
  }>;
};
