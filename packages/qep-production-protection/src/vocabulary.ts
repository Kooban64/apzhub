export const ACTOR_KINDS = ["human", "ai"] as const;
export type ActorKind = (typeof ACTOR_KINDS)[number];

export const PRODUCTION_AUTHORISATION_ACTIVITIES = [
  "quality_execution_plan_start",
] as const;
export type ProductionAuthorisationActivity =
  (typeof PRODUCTION_AUTHORISATION_ACTIVITIES)[number];

export const PRODUCTION_AUTHORISATION_STATUSES = [
  "open",
  "consumed",
  "revoked",
  "expired",
] as const;
export type ProductionAuthorisationStatus =
  (typeof PRODUCTION_AUTHORISATION_STATUSES)[number];

export const PRODUCTION_AUTHORISATION_PROVENANCE_KINDS = [
  "granted",
  "consult_denied",
  "consumed",
  "revoked",
  "expired",
] as const;
export type ProductionAuthorisationProvenanceKind =
  (typeof PRODUCTION_AUTHORISATION_PROVENANCE_KINDS)[number];

export const APPLICATION_ENVIRONMENT_CATEGORIES = [
  "development",
  "test",
  "staging",
  "production",
  "custom",
] as const;
export type ApplicationEnvironmentCategory =
  (typeof APPLICATION_ENVIRONMENT_CATEGORIES)[number];

/** Decision 13: maximum unused grant lifetime. Grantor may choose shorter. */
export const MAX_UNUSED_LIFETIME_MS = 4 * 60 * 60 * 1000;

export function isActorKind(value: string): value is ActorKind {
  return (ACTOR_KINDS as readonly string[]).includes(value);
}

export function isProductionAuthorisationActivity(
  value: string,
): value is ProductionAuthorisationActivity {
  return (PRODUCTION_AUTHORISATION_ACTIVITIES as readonly string[]).includes(value);
}

export function isProductionAuthorisationStatus(
  value: string,
): value is ProductionAuthorisationStatus {
  return (PRODUCTION_AUTHORISATION_STATUSES as readonly string[]).includes(value);
}

export function isApplicationEnvironmentCategory(
  value: string,
): value is ApplicationEnvironmentCategory {
  return (APPLICATION_ENVIRONMENT_CATEGORIES as readonly string[]).includes(value);
}
