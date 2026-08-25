/** Frozen AB-01 facets. */
export const BASELINE_FACET_IDS = [
  "intent",
  "documentation",
  "source_context",
  "environments",
  "quality_context",
] as const;
export type BaselineFacetId = (typeof BASELINE_FACET_IDS)[number];

/** Frozen AB-01 authority states. `accepted` is human-only. */
export const AUTHORITY_STATES = [
  "missing",
  "known",
  "provisional",
  "accepted",
] as const;
export type AuthorityState = (typeof AUTHORITY_STATES)[number];

/**
 * Frozen AB-02 condition vocabulary. Independent of authority.
 * Never map condition onto authority.
 */
export const CONDITION_STATES = [
  "complete",
  "partial",
  "fragmented",
  "outdated",
  "conflicting",
  "absent",
] as const;
export type ConditionState = (typeof CONDITION_STATES)[number];

/** Frozen AB-01 provenance vocabulary. Distinct from authority state. */
export const PROVENANCE_KINDS = [
  "USER-PROVIDED",
  "IMPORTED",
  "OBSERVED",
  "INFERRED",
  "AI-PROPOSED",
  "HUMAN-ACCEPTED",
] as const;
export type ProvenanceKind = (typeof PROVENANCE_KINDS)[number];

/**
 * Version row status. AB-01 domain meanings `current` and `version` are not
 * extra row statuses: a version is the object; `current` is a flag on an
 * accepted version. `reused` is a relationship (AB-07 ceremony), not a status.
 */
export const BASELINE_VERSION_STATUSES = ["draft", "accepted", "superseded"] as const;
export type BaselineVersionStatus = (typeof BASELINE_VERSION_STATUSES)[number];

export const BASELINE_REUSE_RELATIONSHIP = "reused" as const;

export const ACTOR_KINDS = ["human", "ai", "system"] as const;
export type ActorKind = (typeof ACTOR_KINDS)[number];

/** AB-01 safety classes. `test` / `custom` environment categories never become these. */
export const ENVIRONMENT_SAFETY_CLASSES = [
  "DEVELOPMENT",
  "STAGING",
  "PRODUCTION",
] as const;
export type EnvironmentSafetyClass = (typeof ENVIRONMENT_SAFETY_CLASSES)[number];

export const APPLICATION_ENVIRONMENT_CATEGORIES = [
  "development",
  "test",
  "staging",
  "production",
  "custom",
] as const;
export type ApplicationEnvironmentCategory =
  (typeof APPLICATION_ENVIRONMENT_CATEGORIES)[number];

/**
 * AB-02 F9 seed catalogue. Extensible: new kinds must not require model redesign.
 * Not a closed enum and not a mandatory checklist.
 */
export const DOCUMENTATION_KIND_CATALOGUE = [
  "product_description",
  "business_requirement",
  "functional_requirement",
  "non_functional_requirement",
  "architecture",
  "technical_design",
  "api_interface",
  "data_model",
  "deployment_environment",
  "operational",
  "security",
  "user_journey",
  "acceptance_criteria",
  "other",
] as const;
export type SeedDocumentationKind = (typeof DOCUMENTATION_KIND_CATALOGUE)[number];
export type DocumentationKind = string;

export const DOCUMENTATION_LOCATOR_KINDS = [
  "platform_document",
  "external_reference",
  "source_discovered",
] as const;
export type DocumentationLocatorKind = (typeof DOCUMENTATION_LOCATOR_KINDS)[number];

export function isAuthorityState(value: string): value is AuthorityState {
  return (AUTHORITY_STATES as readonly string[]).includes(value);
}

export function isConditionState(value: string): value is ConditionState {
  return (CONDITION_STATES as readonly string[]).includes(value);
}

export function isProvenanceKind(value: string): value is ProvenanceKind {
  return (PROVENANCE_KINDS as readonly string[]).includes(value);
}

export function isBaselineFacetId(value: string): value is BaselineFacetId {
  return (BASELINE_FACET_IDS as readonly string[]).includes(value);
}

export function isBaselineVersionStatus(value: string): value is BaselineVersionStatus {
  return (BASELINE_VERSION_STATUSES as readonly string[]).includes(value);
}

export function isApplicationEnvironmentCategory(
  value: string,
): value is ApplicationEnvironmentCategory {
  return (APPLICATION_ENVIRONMENT_CATEGORIES as readonly string[]).includes(value);
}

export function isEnvironmentSafetyClass(
  value: string,
): value is EnvironmentSafetyClass {
  return (ENVIRONMENT_SAFETY_CLASSES as readonly string[]).includes(value);
}

export function isDocumentationLocatorKind(
  value: string,
): value is DocumentationLocatorKind {
  return (DOCUMENTATION_LOCATOR_KINDS as readonly string[]).includes(value);
}

export function isSeedDocumentationKind(value: string): value is SeedDocumentationKind {
  return (DOCUMENTATION_KIND_CATALOGUE as readonly string[]).includes(value);
}

/** Extensible kind: any non-empty token. Seed list is guidance, not a gate. */
export function isDocumentationKind(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * Frozen observation scopes (AB-02.3 C2). Not condition labels.
 */
export const OBSERVATION_SCOPES = ["item", "kind_group", "set", "facet"] as const;
export type ObservationScope = (typeof OBSERVATION_SCOPES)[number];

/**
 * How the observation was caused. Distinct from provenance and from authority.
 */
export const OBSERVATION_CAUSES = [
  "deterministic_rule",
  "heuristic",
  "ai_proposal",
  "human",
] as const;
export type ObservationCause = (typeof OBSERVATION_CAUSES)[number];

/** Provenance kinds permitted on `ado_`. `HUMAN-ACCEPTED` and `IMPORTED` are forbidden. */
export const OBSERVATION_PROVENANCE_KINDS = [
  "USER-PROVIDED",
  "OBSERVED",
  "INFERRED",
  "AI-PROPOSED",
] as const;
export type ObservationProvenanceKind = (typeof OBSERVATION_PROVENANCE_KINDS)[number];

export function isObservationScope(value: string): value is ObservationScope {
  return (OBSERVATION_SCOPES as readonly string[]).includes(value);
}

export function isObservationCause(value: string): value is ObservationCause {
  return (OBSERVATION_CAUSES as readonly string[]).includes(value);
}

export function isObservationProvenanceKind(
  value: string,
): value is ObservationProvenanceKind {
  return (OBSERVATION_PROVENANCE_KINDS as readonly string[]).includes(value);
}
