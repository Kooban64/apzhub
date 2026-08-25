import type { ExternalReferenceLocator, IntegrityPin } from "../locators";
import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";

const ALLOWED_URI_SCHEMES = new Set(["https:", "http:"]);

const CREDENTIAL_QUERY_KEYS = new Set([
  "password",
  "passwd",
  "pwd",
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "api_key",
  "apikey",
  "api-key",
  "secret",
  "client_secret",
  "authorization",
  "auth",
  "credential",
  "credentials",
  "session",
  "sessionid",
  "jwt",
  "bearer",
]);

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata.goog",
  "0.0.0.0",
  "::",
  "::1",
]);

export const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

export type ExternalReferencePinClass =
  "locator_only" | "revision_pinned" | "hash_pinned" | "revision_and_hash_pinned";

export type ParsedExternalReference = {
  readonly locator: ExternalReferenceLocator;
  readonly pinClass: ExternalReferencePinClass;
  readonly mutable: boolean;
  readonly displayName?: string;
};

export type RegisterExternalReferenceInput = {
  readonly system: string;
  readonly reference: string;
  readonly displayName?: string;
  readonly revision?: string;
  readonly integrity?: { readonly algorithm?: string; readonly hex?: string };
};

export function externalReferencePinClass(
  locator: ExternalReferenceLocator,
): ExternalReferencePinClass {
  const hasRevision = Boolean(locator.revision);
  const hasHash = Boolean(locator.integrity?.hex);
  if (hasRevision && hasHash) {
    return "revision_and_hash_pinned";
  }
  if (hasHash) {
    return "hash_pinned";
  }
  if (hasRevision) {
    return "revision_pinned";
  }
  return "locator_only";
}

export function externalReferenceIsMutable(
  pinClass: ExternalReferencePinClass,
): boolean {
  return pinClass === "locator_only";
}

export function redactExternalReferenceForAudit(reference: string): string {
  const trimmed = reference.trim();
  if (!trimmed) {
    return "[redacted-locator]";
  }
  try {
    const url = new URL(trimmed);
    return `${url.protocol}//${url.hostname}/[redacted]`;
  } catch {
    return "[redacted-locator]";
  }
}

export function parseExternalReference(
  input: RegisterExternalReferenceInput,
): ParsedExternalReference {
  const system = canonicalizeSystem(input.system);
  const reference = canonicalizeReference(input.reference);
  const revision = optionalToken(input.revision, 128);
  const integrity = optionalIntegrity(input.integrity);
  const displayName = optionalToken(input.displayName, 256);

  const locator: ExternalReferenceLocator = {
    kind: "external_reference",
    system,
    reference,
    ...(revision ? { revision } : {}),
    ...(integrity ? { integrity } : {}),
  };
  const pinClass = externalReferencePinClass(locator);
  return {
    locator,
    pinClass,
    mutable: externalReferenceIsMutable(pinClass),
    ...(displayName ? { displayName } : {}),
  };
}

function canonicalizeSystem(value: string): string {
  const system = value.trim().toLowerCase();
  if (!/^[a-z][a-z0-9._-]{0,63}$/.test(system)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalInvalidLocator);
  }
  return system;
}

function optionalToken(value: string | undefined, max: number): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalInvalidLocator);
  }
  if (trimmed.length > max) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalInvalidLocator);
  }
  // Intentional C0/DEL rejection for external locators (security).
  // eslint-disable-next-line no-control-regex -- reject control characters in locators
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  return trimmed;
}

function optionalIntegrity(
  integrity: { readonly algorithm?: string; readonly hex?: string } | undefined,
): IntegrityPin | undefined {
  if (!integrity) {
    return undefined;
  }
  const algorithm = integrity.algorithm?.trim().toLowerCase();
  const hex = integrity.hex?.trim().toLowerCase();
  if (!algorithm && !hex) {
    return undefined;
  }
  if (algorithm !== "sha256" || !hex || !SHA256_HEX_PATTERN.test(hex)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalHashInvalid);
  }
  return { algorithm: "sha256", hex };
}

function canonicalizeReference(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 512) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalInvalidLocator);
  }
  // Intentional C0/DEL rejection for external locators (security).
  // eslint-disable-next-line no-control-regex -- reject control characters in locators
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  if (looksLikeUri(trimmed)) {
    return canonicalizeUri(trimmed);
  }
  return canonicalizeOpaqueKey(trimmed);
}

function looksLikeUri(value: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value);
}

function canonicalizeOpaqueKey(value: string): string {
  rejectCredentialMarkers(value);
  if (value.includes("://") || value.startsWith("/") || value.startsWith("\\\\")) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  return value;
}

function canonicalizeUri(value: string): string {
  rejectCredentialMarkers(value);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalInvalidLocator);
  }
  if (!ALLOWED_URI_SCHEMES.has(url.protocol)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  if (url.username || url.password) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalCredentials);
  }
  rejectCredentialQuery(url);
  rejectBlockedHost(url.hostname);
  url.hash = "";
  url.username = "";
  url.password = "";
  return url.toString();
}

function rejectCredentialMarkers(value: string): void {
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^/?#]*@/.test(value)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalCredentials);
  }
  const lowered = value.toLowerCase();
  for (const key of CREDENTIAL_QUERY_KEYS) {
    if (
      lowered.includes(`?${key}=`) ||
      lowered.includes(`&${key}=`) ||
      lowered.includes(`;${key}=`)
    ) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalCredentials);
    }
  }
}

function rejectCredentialQuery(url: URL): void {
  for (const [key] of url.searchParams) {
    if (CREDENTIAL_QUERY_KEYS.has(key.toLowerCase())) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalCredentials);
    }
  }
}

function rejectBlockedHost(hostname: string): void {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    BLOCKED_HOSTS.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".localdomain")
  ) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  const ipv4 = parseIpv4(host);
  if (ipv4 !== undefined && isBlockedIpv4(ipv4)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
  if (isBlockedIpv6(host)) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.externalUnsafeLocator);
  }
}

function parseIpv4(host: string): number | undefined {
  const parts = host.split(".");
  if (parts.length !== 4) {
    return undefined;
  }
  const octets = parts.map((part) => {
    if (!/^\d{1,3}$/.test(part)) {
      return undefined;
    }
    const value = Number(part);
    return value <= 255 ? value : undefined;
  });
  if (octets.some((octet) => octet === undefined)) {
    return undefined;
  }
  return (
    (((octets[0] as number) << 24) |
      ((octets[1] as number) << 16) |
      ((octets[2] as number) << 8) |
      (octets[3] as number)) >>>
    0
  );
}

function isBlockedIpv4(address: number): boolean {
  const octet1 = (address >>> 24) & 0xff;
  const octet2 = (address >>> 16) & 0xff;
  if (octet1 === 127 || octet1 === 0) {
    return true;
  }
  if (octet1 === 169 && octet2 === 254) {
    return true;
  }
  return false;
}

function isBlockedIpv6(host: string): boolean {
  if (!host.includes(":")) {
    return false;
  }
  const compact = host.replace(/^0+/, "0");
  return (
    host === "::1" ||
    host === "::" ||
    compact === "0:0:0:0:0:0:0:1" ||
    host.startsWith("fe80:") ||
    host.startsWith("::ffff:127.") ||
    host.startsWith("::ffff:0.") ||
    host.startsWith("::ffff:169.254.")
  );
}
