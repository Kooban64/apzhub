/**
 * Default exclusion policy — not a rigid closed filename blacklist.
 * Unusual but legitimate documentation remains ingestible via audited override.
 */

const EXCLUDED_DIRECTORY_NAMES = new Set([
  "node_modules",
  "vendor",
  ".git",
  "dist",
  "build",
  "coverage",
  ".next",
  "__pycache__",
  "__macosx",
  ".cache",
  "tmp",
  "temp",
  ".turbo",
  ".idea",
]);

const EXCLUDED_BASENAMES = new Set(["thumbs.db", ".ds_store", ".env"]);

function basename(filename: string): string {
  const normalised = filename.replace(/\\/g, "/");
  const parts = normalised.split("/").filter((part) => part.length > 0);
  return parts[parts.length - 1] ?? filename;
}

function pathSegments(filename: string): readonly string[] {
  return filename
    .replace(/\\/g, "/")
    .split("/")
    .filter((part) => part.length > 0);
}

export type DefaultExclusionMatch = {
  readonly excluded: boolean;
  readonly reason?: string;
};

export function matchDefaultExclusionPolicy(filename: string): DefaultExclusionMatch {
  const segments = pathSegments(filename);
  for (const segment of segments.slice(0, -1)) {
    if (EXCLUDED_DIRECTORY_NAMES.has(segment.toLowerCase())) {
      return {
        excluded: true,
        reason: `default_exclusion.directory:${segment}`,
      };
    }
  }

  const name = basename(filename);
  const lower = name.toLowerCase();
  if (EXCLUDED_BASENAMES.has(lower) || lower.startsWith(".env.")) {
    return { excluded: true, reason: `default_exclusion.basename:${name}` };
  }
  if (lower.endsWith(".pem") || lower.endsWith(".key") || lower === "id_rsa") {
    return { excluded: true, reason: `default_exclusion.secret_like:${name}` };
  }
  return { excluded: false };
}
