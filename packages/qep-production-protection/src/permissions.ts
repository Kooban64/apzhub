export const PRODUCTION_PROTECTION_PERMISSIONS = [
  "qep.production.read",
  "qep.production.authorise",
] as const;

export type ProductionProtectionPermission =
  (typeof PRODUCTION_PROTECTION_PERMISSIONS)[number];

export const PRODUCTION_PROTECTION_PERMISSION_OPERATIONS = {
  read: "qep.production.read",
  authorise: "qep.production.authorise",
} as const;

export type ProductionProtectionPermissionOperation =
  keyof typeof PRODUCTION_PROTECTION_PERMISSION_OPERATIONS;

export function requiredPermissionFor(
  operation: ProductionProtectionPermissionOperation,
): ProductionProtectionPermission {
  return PRODUCTION_PROTECTION_PERMISSION_OPERATIONS[operation];
}
