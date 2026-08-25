export const PRODUCTION_PROTECTION_ERROR_CODES = {
  authorisationRequired: "production_protection.authorisation_required",
  environmentUnproven: "production_protection.environment_unproven",
  notAssociated: "production_protection.not_associated",
  expired: "production_protection.expired",
  consumed: "production_protection.consumed",
  revoked: "production_protection.revoked",
  aiCannotGrant: "production_protection.ai_cannot_grant",
  expiresAtInvalid: "production_protection.expires_at_invalid",
  lifetimeExceeded: "production_protection.lifetime_exceeded",
  environmentNotProduction: "production_protection.environment_not_production",
  notFound: "production_protection.not_found",
  notOpen: "production_protection.not_open",
  permissionRequired: "production_protection.permission_required",
  tenantIsolated: "production_protection.tenant.isolated",
  actorMismatch: "production_protection.actor.mismatch",
  idInvalid: "production_protection.id_invalid",
  applicationNotFound: "production_protection.application_not_found",
  extraKeysRejected: "production_protection.extra_keys_rejected",
} as const;

export type ProductionProtectionErrorCode =
  (typeof PRODUCTION_PROTECTION_ERROR_CODES)[keyof typeof PRODUCTION_PROTECTION_ERROR_CODES];

export function productionProtectionError(code: ProductionProtectionErrorCode): Error {
  return new Error(code);
}
