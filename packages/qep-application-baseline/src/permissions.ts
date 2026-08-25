/**
 * Application Baseline permission catalogue (AB-FND-01).
 * Enforcement and role grants are AB-FND-03. Do not treat these as UI keys.
 * Do not reuse `qep.portfolio.operate` or `document.admin` as accept.
 */

export const APPLICATION_BASELINE_PERMISSIONS = [
  "qep.baseline.read",
  "qep.baseline.draft",
  "qep.baseline.accept",
] as const;

export type ApplicationBaselinePermission =
  (typeof APPLICATION_BASELINE_PERMISSIONS)[number];

export const APPLICATION_BASELINE_PERMISSION_OPERATIONS = {
  read: "qep.baseline.read",
  draft: "qep.baseline.draft",
  accept: "qep.baseline.accept",
} as const;

export type ApplicationBaselinePermissionOperation =
  keyof typeof APPLICATION_BASELINE_PERMISSION_OPERATIONS;

export function isApplicationBaselinePermission(
  value: string,
): value is ApplicationBaselinePermission {
  return (APPLICATION_BASELINE_PERMISSIONS as readonly string[]).includes(value);
}

export function requiredPermissionFor(
  operation: ApplicationBaselinePermissionOperation,
): ApplicationBaselinePermission {
  return APPLICATION_BASELINE_PERMISSION_OPERATIONS[operation];
}
