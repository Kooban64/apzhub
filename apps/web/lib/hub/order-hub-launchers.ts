/**
 * Deterministic Hub Home ordering.
 * No behavioural ranking or recommendation engine.
 */

export type HubLauncherOrderItem = {
  readonly key: string;
};

const PRODUCT_PATH_PREFIX: readonly {
  readonly key: string;
  readonly prefix: string;
}[] = [
  { key: "projects", prefix: "/workspace/projects" },
  { key: "support", prefix: "/workspace/support" },
  { key: "time", prefix: "/workspace/time" },
  { key: "workflow", prefix: "/workspace/workflow" },
  { key: "analytics", prefix: "/workspace/analytics" },
  { key: "knowledge", prefix: "/workspace/knowledge" },
  { key: "documents", prefix: "/workspace/documents" },
  { key: "qep", prefix: "/workspace/qep" },
  { key: "pentest", prefix: "/workspace/pen" },
];

export function productKeyFromPath(pathname: string): string | null {
  for (const row of PRODUCT_PATH_PREFIX) {
    if (pathname === row.prefix || pathname.startsWith(`${row.prefix}/`)) {
      return row.key;
    }
  }
  if (pathname.startsWith("/workspace/testing")) return "qep";
  if (pathname.startsWith("/apzpen") || pathname.startsWith("/workspace/pen")) {
    return "pentest";
  }
  return null;
}

/**
 * Catalogue/entitlement order, optionally preceded by unique recent Product keys
 * already present in the entitled set. Featured is min(5, count); remainder is compact.
 */
export function orderHubLaunchers<T extends HubLauncherOrderItem>(input: {
  readonly entitled: readonly T[];
  readonly recentPaths?: readonly string[] | null;
}): { readonly featured: readonly T[]; readonly rest: readonly T[] } {
  const byKey = new Map(input.entitled.map((item) => [item.key, item]));
  const recentKeys: string[] = [];
  for (const path of input.recentPaths ?? []) {
    const key = productKeyFromPath(path);
    if (!key || !byKey.has(key) || recentKeys.includes(key)) continue;
    recentKeys.push(key);
  }

  const ordered: T[] = [];
  for (const key of recentKeys) {
    const item = byKey.get(key);
    if (item) ordered.push(item);
  }
  for (const item of input.entitled) {
    if (!recentKeys.includes(item.key)) ordered.push(item);
  }

  const featuredCount = Math.min(5, ordered.length);
  return {
    featured: ordered.slice(0, featuredCount),
    rest: ordered.slice(featuredCount),
  };
}
