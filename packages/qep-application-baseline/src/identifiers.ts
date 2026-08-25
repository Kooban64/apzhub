/**
 * Application Baseline identity prefixes. Requirement Baseline (`rbl_`) is a
 * different aggregate and must never be accepted as an Application Baseline id.
 * Application identity remains owned by `qep-applications` (`qapp-…`).
 */

declare const brand: unique symbol;

type Brand<T, TBrand extends string> = T & { readonly [brand]: TBrand };

export type ApplicationBaselineVersionId = Brand<
  string,
  "ApplicationBaselineVersionId"
>;
export type DocumentationSetId = Brand<string, "DocumentationSetId">;
export type DocumentationItemId = Brand<string, "DocumentationItemId">;
export type DocumentationConflictId = Brand<string, "DocumentationConflictId">;
export type DocumentationObservationId = Brand<string, "DocumentationObservationId">;
export type DocumentationExtractionId = Brand<string, "DocumentationExtractionId">;

export const APPLICATION_BASELINE_VERSION_ID_PREFIX = "abl_" as const;
export const DOCUMENTATION_SET_ID_PREFIX = "ads_" as const;
export const DOCUMENTATION_ITEM_ID_PREFIX = "adi_" as const;
export const DOCUMENTATION_CONFLICT_ID_PREFIX = "adc_" as const;
export const DOCUMENTATION_OBSERVATION_ID_PREFIX = "ado_" as const;
export const DOCUMENTATION_EXTRACTION_ID_PREFIX = "ade_" as const;

export const REQUIREMENT_BASELINE_ID_PREFIX = "rbl_" as const;
export const APPLICATION_IDENTITY_ID_PREFIX = "qapp-" as const;

const SUFFIX = /[A-Za-z0-9][A-Za-z0-9_-]*$/;

function matchesPrefixedId(value: string, prefix: string): boolean {
  return value.startsWith(prefix) && SUFFIX.test(value.slice(prefix.length));
}

export function isApplicationBaselineVersionId(
  value: string,
): value is ApplicationBaselineVersionId {
  return matchesPrefixedId(value, APPLICATION_BASELINE_VERSION_ID_PREFIX);
}

export function isDocumentationSetId(value: string): value is DocumentationSetId {
  return matchesPrefixedId(value, DOCUMENTATION_SET_ID_PREFIX);
}

export function isDocumentationItemId(value: string): value is DocumentationItemId {
  return matchesPrefixedId(value, DOCUMENTATION_ITEM_ID_PREFIX);
}

export function isDocumentationConflictId(
  value: string,
): value is DocumentationConflictId {
  return matchesPrefixedId(value, DOCUMENTATION_CONFLICT_ID_PREFIX);
}

export function isDocumentationObservationId(
  value: string,
): value is DocumentationObservationId {
  return matchesPrefixedId(value, DOCUMENTATION_OBSERVATION_ID_PREFIX);
}

export function isDocumentationExtractionId(
  value: string,
): value is DocumentationExtractionId {
  return matchesPrefixedId(value, DOCUMENTATION_EXTRACTION_ID_PREFIX);
}

export function isRequirementBaselineId(value: string): boolean {
  return matchesPrefixedId(value, REQUIREMENT_BASELINE_ID_PREFIX);
}

export function asApplicationBaselineVersionId(
  value: string,
): ApplicationBaselineVersionId {
  if (isRequirementBaselineId(value)) {
    throw new Error("application_baseline.id.not_requirement_baseline");
  }
  if (!isApplicationBaselineVersionId(value)) {
    throw new Error("application_baseline.version_id_invalid");
  }
  return value;
}

export function asDocumentationSetId(value: string): DocumentationSetId {
  if (!isDocumentationSetId(value)) {
    throw new Error("application_baseline.documentation_set_id_invalid");
  }
  return value;
}

export function asDocumentationItemId(value: string): DocumentationItemId {
  if (!isDocumentationItemId(value)) {
    throw new Error("application_baseline.documentation_item_id_invalid");
  }
  return value;
}

export function asDocumentationConflictId(value: string): DocumentationConflictId {
  if (!isDocumentationConflictId(value)) {
    throw new Error("application_baseline.documentation_conflict_id_invalid");
  }
  return value;
}

export function asDocumentationObservationId(
  value: string,
): DocumentationObservationId {
  if (!isDocumentationObservationId(value)) {
    throw new Error("application_baseline.documentation_observation_id_invalid");
  }
  return value;
}

export function asDocumentationExtractionId(value: string): DocumentationExtractionId {
  if (!isDocumentationExtractionId(value)) {
    throw new Error("application_baseline.documentation_extraction_id_invalid");
  }
  return value;
}
