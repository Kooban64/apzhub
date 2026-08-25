import type {
  ApplicationBaselineVersion,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  DocumentationSet,
} from "../models";
import type {
  ApplicationBaselineVersionId,
  DocumentationConflictId,
  DocumentationExtractionId,
  DocumentationItemId,
  DocumentationObservationId,
  DocumentationSetId,
} from "../identifiers";

/**
 * Persistence contract for AB-FND-02. CRUD and isolation only.
 * Runtime accept / AuthZ / audit remain AB-FND-03.
 */
export type ApplicationBaselineRepository = {
  getVersion(
    tenantId: string,
    versionId: ApplicationBaselineVersionId | string,
  ): Promise<ApplicationBaselineVersion | undefined>;
  listVersions(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly ApplicationBaselineVersion[]>;
  getCurrentVersion(
    tenantId: string,
    applicationId: string,
  ): Promise<ApplicationBaselineVersion | undefined>;
  saveVersion(version: ApplicationBaselineVersion): Promise<void>;

  getItem(
    tenantId: string,
    itemId: DocumentationItemId | string,
  ): Promise<DocumentationItem | undefined>;
  listItems(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationItem[]>;
  saveItem(item: DocumentationItem): Promise<void>;

  getSet(
    tenantId: string,
    setId: DocumentationSetId | string,
  ): Promise<DocumentationSet | undefined>;
  getSetForVersion(
    tenantId: string,
    versionId: ApplicationBaselineVersionId | string,
  ): Promise<DocumentationSet | undefined>;
  saveSet(set: DocumentationSet): Promise<void>;

  getConflict(
    tenantId: string,
    conflictId: DocumentationConflictId | string,
  ): Promise<DocumentationConflict | undefined>;
  listConflicts(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationConflict[]>;
  saveConflict(conflict: DocumentationConflict): Promise<void>;

  getObservation(
    tenantId: string,
    observationId: DocumentationObservationId | string,
  ): Promise<DocumentationObservation | undefined>;
  listObservations(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationObservation[]>;
  saveObservation(observation: DocumentationObservation): Promise<void>;

  getExtraction(
    tenantId: string,
    extractionId: DocumentationExtractionId | string,
  ): Promise<DocumentationExtraction | undefined>;
  listExtractions(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly DocumentationExtraction[]>;
  saveExtraction(extraction: DocumentationExtraction): Promise<void>;
};
