import type { BaselineFacets, FacetAuthority } from "./models";
import type { BaselineFacetId } from "./vocabulary";
import { BASELINE_FACET_IDS } from "./vocabulary";

function missingFacet<T extends BaselineFacetId>(
  facet: T,
): FacetAuthority & { facet: T } {
  return { facet, authority: "missing", provenance: [] };
}

export function missingBaselineFacets(): BaselineFacets {
  return {
    intent: missingFacet("intent"),
    documentation: missingFacet("documentation"),
    source_context: { ...missingFacet("source_context"), repositories: [] },
    environments: { ...missingFacet("environments"), environments: [] },
    quality_context: { ...missingFacet("quality_context"), objects: [] },
  };
}

export function assertAllFacetsPresent(facets: BaselineFacets): void {
  for (const facetId of BASELINE_FACET_IDS) {
    if (!facets[facetId]) {
      throw new Error("application_baseline.facets.incomplete");
    }
  }
}
