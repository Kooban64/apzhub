/**
 * Safe post-authentication destinations. Relative paths only — never open redirects.
 */

export const AUTH_DEFAULT_DESTINATION = "/workspace/home";
const MAX_CALLBACK_LENGTH = 512;

function looksUnsafe(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return true;
  if (trimmed.startsWith("//")) return true;
  if (trimmed.includes("\\") || trimmed.includes("\0")) return true;
  if (trimmed.includes("://")) return true;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("/\\") || lower.includes("javascript:")) return true;
  if (/[\r\n\t]/.test(trimmed)) return true;
  return false;
}

/**
 * Returns a same-origin relative path, or `fallback`.
 * `/` and `/login*` resolve to the default authenticated destination.
 */
export function sanitizeAuthCallbackUrl(
  raw: string | null | undefined,
  fallback: string = AUTH_DEFAULT_DESTINATION,
): string {
  if (!raw || raw.length > MAX_CALLBACK_LENGTH) return fallback;

  let candidate = raw.trim();
  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    return fallback;
  }

  if (looksUnsafe(candidate)) return fallback;
  if (candidate.split("/").includes("..")) return fallback;

  const pathOnly = candidate.split("?")[0] ?? candidate;
  if (pathOnly === "/" || pathOnly === "/login" || pathOnly.startsWith("/login/")) {
    return fallback;
  }

  return candidate;
}

export function isInviteCallbackPath(path: string): boolean {
  const safe = sanitizeAuthCallbackUrl(path, "");
  return /^\/invite\/[^/]+$/.test(safe.split("?")[0] ?? "");
}

export function verificationPagePath(nextPath: string, status?: "verified"): string {
  const next = sanitizeAuthCallbackUrl(nextPath);
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  params.set("next", next);
  return `/verify?${params.toString()}`;
}
