/**
 * Deterministic literal map for structured extraction artefacts.
 * Used only to detect identical paths with different JSON-stable values.
 */
export function flattenLiterals(
  value: unknown,
  path = "$",
  acc: Map<string, string> = new Map(),
): Map<string, string> {
  if (value === null || typeof value !== "object") {
    acc.set(path, JSON.stringify(value));
    return acc;
  }
  if (Array.isArray(value)) {
    acc.set(path, JSON.stringify(value));
    return acc;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  if (keys.length === 0) {
    acc.set(path, "{}");
    return acc;
  }
  for (const key of keys) {
    flattenLiterals(record[key], `${path}.${key}`, acc);
  }
  return acc;
}

export function differingLiteralPaths(
  left: unknown,
  right: unknown,
): readonly string[] {
  const a = flattenLiterals(left);
  const b = flattenLiterals(right);
  const shared = [...a.keys()].filter((key) => b.has(key));
  return shared.filter((key) => a.get(key) !== b.get(key)).sort();
}
