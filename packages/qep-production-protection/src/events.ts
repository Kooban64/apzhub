export const PRODUCTION_PROTECTION_EVENT_KEYS = {
  granted: "qep.production_authorisation.granted",
  consumed: "qep.production_authorisation.consumed",
  revoked: "qep.production_authorisation.revoked",
  denied: "qep.production_authorisation.denied",
  expired: "qep.production_authorisation.expired",
} as const;

export type ProductionProtectionEventKey =
  (typeof PRODUCTION_PROTECTION_EVENT_KEYS)[keyof typeof PRODUCTION_PROTECTION_EVENT_KEYS];

export const PRODUCTION_PROTECTION_EVENT_MANIFEST_IDS = [
  "qep-production-authorisation-granted",
  "qep-production-authorisation-consumed",
  "qep-production-authorisation-revoked",
  "qep-production-authorisation-denied",
  "qep-production-authorisation-expired",
] as const;
