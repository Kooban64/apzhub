/**
 * Tenant entitlement resolution — offerings ∩ user grants → modules.
 * Authority: docs/strategy/commercial/SAAS-COMMERCIAL-MODEL.md (LOCKED).
 * Runtime SoR: Postgres via product-access-durable (Wave 4 / C5).
 */

import { moduleIdsForProductKeys, type ProductKey } from "@/lib/commercial/catalogue";
import {
  listOrgProductSubscriptions,
  resolveEffectiveProductKeys,
} from "@/lib/commercial/product-access";
import {
  listOrgProductSubscriptionsDurable,
  resolveEffectiveProductKeysDurable,
} from "@/lib/commercial/product-access-durable";

export type TenantEntitlementSnapshot = {
  readonly organisationId: string;
  readonly userId: string;
  /** Org subscribed product keys (active/trial/past_due). */
  readonly orgProductKeys: readonly ProductKey[];
  /** Effective for this user: org ∩ grant ∩ catalogue. */
  readonly productKeys: readonly ProductKey[];
  /** Module / Activity Bar ids opened by effective products. */
  readonly moduleIds: readonly string[];
};

/**
 * File-ledger snapshot for unit tests. Runtime uses resolveTenantEntitlementsDurable.
 */
export function resolveTenantEntitlements(input: {
  readonly organisationId: string;
  readonly userId: string;
}): TenantEntitlementSnapshot {
  const orgProductKeys = listOrgProductSubscriptions(input.organisationId).map(
    (s) => s.productKey,
  );
  const productKeys = resolveEffectiveProductKeys(input);
  return {
    organisationId: input.organisationId,
    userId: input.userId,
    orgProductKeys,
    productKeys,
    moduleIds: moduleIdsForProductKeys(productKeys),
  };
}

export async function resolveTenantEntitlementsDurable(input: {
  readonly organisationId: string;
  readonly userId: string;
}): Promise<TenantEntitlementSnapshot> {
  const orgProductKeys = (
    await listOrgProductSubscriptionsDurable(input.organisationId)
  ).map((s) => s.productKey);
  const productKeys = await resolveEffectiveProductKeysDurable(input);
  return {
    organisationId: input.organisationId,
    userId: input.userId,
    orgProductKeys,
    productKeys,
    moduleIds: moduleIdsForProductKeys(productKeys),
  };
}

/** True when the tenant has any commercial product subscription line. */
export function tenantHasProductSubscriptions(organisationId: string): boolean {
  return listOrgProductSubscriptions(organisationId).length > 0;
}

export function snapshotHasProductSubscriptions(
  snapshot: TenantEntitlementSnapshot | null | undefined,
): boolean {
  return Boolean(snapshot && snapshot.orgProductKeys.length > 0);
}
