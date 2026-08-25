import {
  asApplicationBaselineVersionId,
  asDocumentationConflictId,
  asDocumentationItemId,
  asDocumentationSetId,
} from "../identifiers";
import { assertAllFacetsPresent, missingBaselineFacets } from "../defaults";
import {
  assertConflictNotMerged,
  assertDistinctConditionAndAuthority,
  assertLocatorDoesNotLiveFollow,
  assertMembershipMutationAllowed,
  assertProvenanceNotErased,
  assertSetHistoryPinned,
} from "../guards";
import type {
  ApplicationBaselineVersion,
  BaselineFacets,
  DocumentationConflict,
  DocumentationItem,
  DocumentationSet,
  DocumentationSetMember,
} from "../models";
import { locatorKind } from "../locators";

export function assertTenantApplicationMatch(
  existing: { readonly tenantId: string; readonly applicationId: string },
  next: { readonly tenantId: string; readonly applicationId: string },
): void {
  if (existing.tenantId !== next.tenantId) {
    throw new Error("application_baseline.tenant.isolated");
  }
  if (existing.applicationId !== next.applicationId) {
    throw new Error("application_baseline.application.isolated");
  }
}

export function assertCurrentRequiresAccepted(
  version: Pick<ApplicationBaselineVersion, "status" | "current">,
): void {
  if (version.current && version.status !== "accepted") {
    throw new Error("application_baseline.current.requires_accepted");
  }
}

export function assertFacetIndependence(facets: BaselineFacets): void {
  assertAllFacetsPresent(facets);
  for (const facet of Object.values(facets)) {
    if (facet.condition) {
      assertDistinctConditionAndAuthority(facet.condition, facet.authority);
    }
  }
}

export function assertVersionPersistable(version: ApplicationBaselineVersion): void {
  asApplicationBaselineVersionId(version.id);
  assertCurrentRequiresAccepted(version);
  assertFacetIndependence(version.facets);
  if (version.documentationSetId) {
    asDocumentationSetId(version.documentationSetId);
  }
}

export function assertFrozenVersionWrite(
  existing: ApplicationBaselineVersion,
  next: ApplicationBaselineVersion,
): void {
  assertTenantApplicationMatch(existing, next);
  if (existing.id !== next.id) {
    throw new Error("application_baseline.identity.immutable");
  }
  if (existing.status !== "accepted" && existing.status !== "superseded") {
    return;
  }
  if (next.status === "draft") {
    throw new Error("application_baseline.version.frozen");
  }
  if (existing.status === "superseded" && next.status !== existing.status) {
    throw new Error("application_baseline.version.frozen");
  }
  if (existing.documentationSetId !== next.documentationSetId) {
    throw new Error("application_baseline.version.frozen");
  }
  if (existing.createdAt !== next.createdAt || existing.createdBy !== next.createdBy) {
    throw new Error("application_baseline.version.frozen");
  }
  if (
    existing.acceptedAt !== next.acceptedAt ||
    existing.acceptedBy !== next.acceptedBy
  ) {
    throw new Error("application_baseline.version.frozen");
  }
  if (JSON.stringify(existing.facets) !== JSON.stringify(next.facets)) {
    throw new Error("application_baseline.version.frozen");
  }
}

export function assertFacetProvenancePreserved(
  existing: ApplicationBaselineVersion | undefined,
  next: ApplicationBaselineVersion,
): void {
  if (!existing) return;
  const keys = Object.keys(missingBaselineFacets()) as Array<keyof BaselineFacets>;
  for (const key of keys) {
    assertProvenanceNotErased(
      existing.facets[key].provenance,
      next.facets[key].provenance,
    );
  }
}

export function assertItemPersistable(item: DocumentationItem): void {
  asDocumentationItemId(item.id);
  assertLocatorDoesNotLiveFollow(item.locator);
  if (item.locator.kind !== locatorKind(item.locator)) {
    throw new Error("application_baseline.locator.kind_mismatch");
  }
  if (item.condition) {
    assertDistinctConditionAndAuthority(item.condition, item.authority);
  }
  if (item.supersedesItemId) {
    asDocumentationItemId(item.supersedesItemId);
  }
}

export function assertSetPersistable(set: DocumentationSet): void {
  asDocumentationSetId(set.id);
  asApplicationBaselineVersionId(set.baselineVersionId);
  assertSetHistoryPinned(set);
  for (const member of set.members) {
    asDocumentationItemId(member.itemId);
    assertLocatorDoesNotLiveFollow(member.pin.locator);
  }
}

export function membersEquivalent(
  left: readonly DocumentationSetMember[],
  right: readonly DocumentationSetMember[],
): boolean {
  if (left.length !== right.length) return false;
  const sorted = (members: readonly DocumentationSetMember[]) =>
    [...members].sort((a, b) => a.itemId.localeCompare(b.itemId));
  return JSON.stringify(sorted(left)) === JSON.stringify(sorted(right));
}

export function assertSetMutationAllowed(
  version: ApplicationBaselineVersion,
  existing: DocumentationSet | undefined,
  next: DocumentationSet,
): void {
  assertTenantApplicationMatch(version, next);
  if (version.id !== next.baselineVersionId) {
    throw new Error("application_baseline.set.version_mismatch");
  }
  if (version.status !== "accepted" && version.status !== "superseded") {
    return;
  }
  if (!existing) {
    assertMembershipMutationAllowed(version.status);
  }
  if (existing && !membersEquivalent(existing.members, next.members)) {
    assertMembershipMutationAllowed(version.status);
  }
}

export function assertConflictPersistable(conflict: DocumentationConflict): void {
  asDocumentationConflictId(conflict.id);
  asDocumentationItemId(conflict.itemIdA);
  asDocumentationItemId(conflict.itemIdB);
  assertConflictNotMerged(conflict);
}
