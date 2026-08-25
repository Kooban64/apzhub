import type { ArchiveLimits } from "./archive-limits";

export type ArchivePathFailure =
  | "path_traversal"
  | "absolute_path"
  | "link_escape"
  | "invalid_path"
  | "excessive_nesting";

export type ArchivePathAssessment =
  | { readonly ok: true; readonly path: string }
  | { readonly ok: false; readonly code: ArchivePathFailure };

function isWindowsDrive(path: string): boolean {
  return /^[a-zA-Z]:(\/|$)/.test(path);
}

/**
 * Archive member paths are never written to disk. Unsafe names are still
 * rejected so they cannot become selectable Documentation members.
 */
export function assessArchiveMemberPath(
  raw: string,
  limits: Pick<ArchiveLimits, "maxPathDepth">,
): ArchivePathAssessment {
  if (!raw || raw.includes("\0")) {
    return { ok: false, code: "invalid_path" };
  }
  const replaced = raw.replace(/\\/g, "/");
  if (
    replaced.startsWith("/") ||
    replaced.startsWith("//") ||
    isWindowsDrive(replaced)
  ) {
    return { ok: false, code: "absolute_path" };
  }
  if (replaced.includes("://") || replaced.startsWith("~")) {
    return { ok: false, code: "absolute_path" };
  }
  const segments = replaced.split("/").filter((part) => part.length > 0);
  if (segments.length === 0) {
    return { ok: false, code: "invalid_path" };
  }
  if (segments.length > limits.maxPathDepth) {
    return { ok: false, code: "excessive_nesting" };
  }
  for (const segment of segments) {
    if (segment === ".." || segment === ".") {
      return { ok: false, code: "path_traversal" };
    }
  }
  return { ok: true, path: segments.join("/") };
}

export function isArchiveFilename(filename: string): boolean {
  const lower = filename.replace(/\\/g, "/").toLowerCase();
  return (
    lower.endsWith(".zip") ||
    lower.endsWith(".tar") ||
    lower.endsWith(".tar.gz") ||
    lower.endsWith(".tgz")
  );
}
