export {
  PRODUCTION_PROTECTION_SERVICE_ID,
  QEP_PRODUCTION_PROTECTION_CONTRACTS_VERSION,
} from "./version";

export {
  PRODUCTION_AUTHORISATION_ID_PREFIX,
  PRODUCTION_AUTHORISATION_PROVENANCE_ID_PREFIX,
  asProductionAuthorisationId,
  isProductionAuthorisationId,
  isProductionAuthorisationProvenanceId,
  type ProductionAuthorisationId,
  type ProductionAuthorisationProvenanceId,
} from "./identifiers";

export {
  ACTOR_KINDS,
  APPLICATION_ENVIRONMENT_CATEGORIES,
  MAX_UNUSED_LIFETIME_MS,
  PRODUCTION_AUTHORISATION_ACTIVITIES,
  PRODUCTION_AUTHORISATION_PROVENANCE_KINDS,
  PRODUCTION_AUTHORISATION_STATUSES,
  isActorKind,
  isApplicationEnvironmentCategory,
  isProductionAuthorisationActivity,
  isProductionAuthorisationStatus,
  type ActorKind,
  type ApplicationEnvironmentCategory,
  type ProductionAuthorisationActivity,
  type ProductionAuthorisationProvenanceKind,
  type ProductionAuthorisationStatus,
} from "./vocabulary";

export {
  PRODUCTION_PROTECTION_PERMISSIONS,
  PRODUCTION_PROTECTION_PERMISSION_OPERATIONS,
  requiredPermissionFor,
  type ProductionProtectionPermission,
  type ProductionProtectionPermissionOperation,
} from "./permissions";

export {
  PRODUCTION_PROTECTION_EVENT_KEYS,
  PRODUCTION_PROTECTION_EVENT_MANIFEST_IDS,
  type ProductionProtectionEventKey,
} from "./events";

export {
  PRODUCTION_PROTECTION_ERROR_CODES,
  productionProtectionError,
  type ProductionProtectionErrorCode,
} from "./errors";

export type {
  AssertQualityExecutionPlanStartAllowedInput,
  ConsultAllowResult,
  GrantProductionAuthorisationCommand,
  PlanStartStrategyGroupRef,
  ProductionAuthorisation,
  ProductionAuthorisationProvenance,
  RevokeProductionAuthorisationCommand,
} from "./models";

export type {
  ApplicationIdentityLookup,
  ExecutionTargetLookup,
  ExecutionTargetLookupResult,
  ProductionEnvironmentLookup,
  ProductionEnvironmentLookupResult,
  ProductionProtectionActorContext,
  ProductionProtectionAuditRecord,
  ProductionProtectionAuditSink,
  ProductionProtectionClock,
  ProductionProtectionDomainEvent,
  ProductionProtectionEventPublisher,
  ProductionProtectionIdFactory,
  ProductionProtectionRepository,
} from "./application/ports";

export {
  createInMemoryExecutionTargetLookup,
  createInMemoryProductionEnvironmentLookup,
  createInMemoryProductionProtectionRepository,
} from "./application/in-memory-repository";
export { createProductionProtectionPersistence } from "./infrastructure/persistence";
export { createPostgresProductionProtectionRepository } from "./infrastructure/postgres/production-protection-repository";
export {
  createProductionProtectionService,
  type CreateProductionProtectionServiceInput,
  type ProductionProtectionService,
} from "./application/production-protection-service";
export { resolveProductionAffectingEnvironmentIds } from "./application/resolve-production-environments";
export { createProductionProtectionRuntime } from "./compose";
export {
  createInMemoryProductionProtectionAudit,
  createInMemoryProductionProtectionEvents,
  createProductionProtectionClock,
  createProductionProtectionIdFactory,
} from "./application/runtime-support";
export {
  assertHumanGrantor,
  hasProductionProtectionPermission,
} from "./application/authorization";
