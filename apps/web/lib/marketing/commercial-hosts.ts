/**
 * Explicit commercial and infrastructure hostnames.
 * Wildcard DNS must never imply application trust.
 */

export const COMMERCIAL_PUBLIC_ORIGIN = "https://apzhub.com";
export const COMMERCIAL_SAAS_ORIGIN = "https://app.apzhub.com";

export const STAGING_HOSTS = ["apzhub.apzportal.apzor.com"] as const;

export const COMMERCIAL_HUB_PUBLIC_HOSTS = ["apzhub.com"] as const;

export const COMMERCIAL_SAAS_HOSTS = ["app.apzhub.com"] as const;

export const COMMERCIAL_AUTH_HOSTS = ["auth.apzhub.com"] as const;

export const PILLAR_PUBLIC_HOSTS = ["apzprd.com", "apzqep.com", "apzpen.com"] as const;

export const PILLAR_APP_HOSTS = [
  "app.apzprd.com",
  "app.apzqep.com",
  "app.apzpen.com",
] as const;

const LEGACY_BRAND_HOSTS = [
  "apzqa.apzportal.apzor.com",
  "apzqep.apzportal.apzor.com",
  "apzpentest.apzportal.apzor.com",
] as const;

const LOOPBACK_HOSTS = ["localhost", "127.0.0.1"] as const;

// Auth, pillar public, and pillar app hosts are nginx-only. They must not be
// trusted Next.js application origins even if a request reaches the app.
const APPROVED_APPLICATION_HOSTS: ReadonlySet<string> = new Set([
  ...LOOPBACK_HOSTS,
  ...STAGING_HOSTS,
  ...LEGACY_BRAND_HOSTS,
  ...COMMERCIAL_HUB_PUBLIC_HOSTS,
  ...COMMERCIAL_SAAS_HOSTS,
]);

export function normalizeRequestHost(hostHeader: string | null | undefined): string {
  return (hostHeader ?? "").split(":")[0]?.toLowerCase() ?? "";
}

export function isApprovedApplicationHost(
  hostHeader: string | null | undefined,
): boolean {
  return APPROVED_APPLICATION_HOSTS.has(normalizeRequestHost(hostHeader));
}

export function isCommercialHubPublicHost(
  hostHeader: string | null | undefined,
): boolean {
  return (COMMERCIAL_HUB_PUBLIC_HOSTS as readonly string[]).includes(
    normalizeRequestHost(hostHeader),
  );
}

export function isCommercialSaasHost(hostHeader: string | null | undefined): boolean {
  return (COMMERCIAL_SAAS_HOSTS as readonly string[]).includes(
    normalizeRequestHost(hostHeader),
  );
}

export function isStagingHubHost(hostHeader: string | null | undefined): boolean {
  return (STAGING_HOSTS as readonly string[]).includes(
    normalizeRequestHost(hostHeader),
  );
}
