/**
 * Authenticated entry: Home is a launcher, not an obligatory extra click.
 * Authority: docs/v3/APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md §3
 */

import { PRODUCTIVITY_PRODUCTS } from "@/lib/workbench/compose-workbench-rail";

const PILLAR_DESTINATIONS = [
  { key: "qep", href: "/workspace/qep" },
  { key: "pentest", href: "/workspace/pen" },
] as const;

export type HubDestination = {
  readonly key: string;
  readonly href: string;
};

export function listHubDestinations(
  productKeys: readonly string[],
): readonly HubDestination[] {
  const entitled = new Set(productKeys);
  const work = PRODUCTIVITY_PRODUCTS.filter((product) => entitled.has(product.key)).map(
    (product) => ({ key: product.key, href: product.href }),
  );
  const pillars = PILLAR_DESTINATIONS.filter((pillar) => entitled.has(pillar.key));
  return [...work, ...pillars];
}

/**
 * One destination → enter that Product.
 * Several → APZHUB Home.
 * None → Home (honest empty state).
 */
export function resolveHubLandingPath(productKeys: readonly string[]): string {
  const destinations = listHubDestinations(productKeys);
  if (destinations.length === 1) {
    return destinations[0]?.href ?? "/workspace/home";
  }
  return "/workspace/home";
}
