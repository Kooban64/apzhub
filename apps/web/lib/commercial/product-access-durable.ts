/**
 * Durable product assignment SoR (Stream 6) — Postgres first, file ledger bridge.
 * Product-specific roles remain in AuthZ; this store is org subscribe + user grant only.
 */

import { and, eq } from "drizzle-orm";

import {
  getDb,
  platformProductOrgSubscription,
  platformProductUserGrant,
} from "@apzhub/config/db";
import { getProduct, type PlanId, type ProductKey } from "@/lib/commercial/catalogue";
import {
  listAllOrgProductSubscriptions as listFileAllOrgSubscriptions,
  listAllUserProductGrants as listFileAllUserGrants,
  listAllUserProductGrantsForOrg,
  listOrgProductSubscriptions as listFileOrgSubscriptions,
  listUserProductGrants as listFileUserGrants,
  getOrganisationTrialClaim,
  type OrgProductSubscription,
  type UserProductGrant,
} from "@/lib/commercial/product-access";

const LIVE_SUB_STATUSES = new Set(["active", "trial", "past_due"]);

function pgAvailable(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Postgres is the durable Product Access SoR when DATABASE_URL is set.
 * Vitest keeps the file ledger unless APZHUB_PRODUCT_ACCESS_TEST_PG=true
 * so existing file-seeded unit tests remain isolated.
 */
export function postgresProductAccessSoREnabled(): boolean {
  if (!pgAvailable()) return false;
  if (process.env.VITEST === "true" || process.env.NODE_ENV === "test") {
    return process.env.APZHUB_PRODUCT_ACCESS_TEST_PG === "true";
  }
  return true;
}

/**
 * Successful Postgres query is authoritative even when empty.
 * `null` means the query failed — caller may fall back to file (mid-migrate).
 */
export function durableRowsOrFallback<T>(
  postgresRows: readonly T[] | null,
  fileRows: readonly T[],
): readonly T[] {
  if (postgresRows === null) return fileRows;
  return postgresRows;
}

function mapOrgSub(r: {
  readonly id: string;
  readonly organisationId: string;
  readonly productKey: string;
  readonly planId: string | null;
  readonly status: string;
  readonly metadata: Record<string, unknown> | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}): OrgProductSubscription {
  const trialEndsAt =
    typeof r.metadata?.trialEndsAt === "string" ? r.metadata.trialEndsAt : undefined;
  return {
    subscriptionId: r.id,
    organisationId: r.organisationId,
    productKey: r.productKey as ProductKey,
    planId: (r.planId ?? "plan.business") as PlanId,
    status: r.status as OrgProductSubscription["status"],
    trialEndsAt,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

function mapGrant(r: {
  readonly id: string;
  readonly organisationId: string;
  readonly userId: string;
  readonly productKey: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}): UserProductGrant {
  return {
    grantId: r.id,
    organisationId: r.organisationId,
    userId: r.userId,
    productKey: r.productKey as ProductKey,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export async function listOrgProductSubscriptionsDurable(
  organisationId: string,
): Promise<readonly OrgProductSubscription[]> {
  if (!postgresProductAccessSoREnabled()) {
    return listFileOrgSubscriptions(organisationId);
  }
  try {
    const rows = await getDb()
      .select()
      .from(platformProductOrgSubscription)
      .where(eq(platformProductOrgSubscription.organisationId, organisationId));
    return rows.filter((r) => LIVE_SUB_STATUSES.has(r.status)).map(mapOrgSub);
  } catch {
    // Table may not exist yet mid-migrate — fall through.
  }
  return listFileOrgSubscriptions(organisationId);
}

export async function listUserProductGrantsDurable(input: {
  readonly organisationId: string;
  readonly userId: string;
}): Promise<readonly UserProductGrant[]> {
  if (!postgresProductAccessSoREnabled()) {
    return listFileUserGrants(input);
  }
  try {
    const rows = await getDb()
      .select()
      .from(platformProductUserGrant)
      .where(
        and(
          eq(platformProductUserGrant.organisationId, input.organisationId),
          eq(platformProductUserGrant.userId, input.userId),
          eq(platformProductUserGrant.status, "active"),
        ),
      );
    return rows.map(mapGrant);
  } catch {
    // fall through
  }
  return listFileUserGrants(input);
}

export async function listAllUserProductGrantsForOrgDurable(
  organisationId: string,
): Promise<readonly UserProductGrant[]> {
  if (!postgresProductAccessSoREnabled()) {
    return listAllUserProductGrantsForOrg(organisationId);
  }
  try {
    const rows = await getDb()
      .select()
      .from(platformProductUserGrant)
      .where(
        and(
          eq(platformProductUserGrant.organisationId, organisationId),
          eq(platformProductUserGrant.status, "active"),
        ),
      );
    return rows.map(mapGrant);
  } catch {
    // fall through
  }
  return listAllUserProductGrantsForOrg(organisationId);
}

/** Platform-wide org subscriptions (Postgres SoR when available). */
export async function listAllOrgProductSubscriptionsDurable(): Promise<
  readonly OrgProductSubscription[]
> {
  if (!postgresProductAccessSoREnabled()) {
    return listFileAllOrgSubscriptions();
  }
  try {
    const rows = await getDb().select().from(platformProductOrgSubscription);
    return rows.filter((r) => LIVE_SUB_STATUSES.has(r.status)).map(mapOrgSub);
  } catch {
    // fall through
  }
  return listFileAllOrgSubscriptions();
}

/** Platform-wide user product grants (active). */
export async function listAllUserProductGrantsDurable(): Promise<
  readonly UserProductGrant[]
> {
  if (!postgresProductAccessSoREnabled()) {
    return listFileAllUserGrants();
  }
  try {
    const rows = await getDb()
      .select()
      .from(platformProductUserGrant)
      .where(eq(platformProductUserGrant.status, "active"));
    return rows.map(mapGrant);
  } catch {
    // fall through
  }
  return listFileAllUserGrants();
}

/**
 * One-way bridge: upsert file rows that Postgres does not yet hold.
 * Does not skip remaining file products merely because the org already has some PG rows.
 * Does not resurrect a revoked Postgres grant from leftover file data.
 */
export async function bridgeProductAccessFileToPostgres(
  organisationId: string,
): Promise<{ readonly subscriptions: number; readonly grants: number }> {
  if (!pgAvailable()) return { subscriptions: 0, grants: 0 };
  const db = getDb();
  let subscriptions = 0;
  let grants = 0;
  try {
    const existingSubs = await db
      .select()
      .from(platformProductOrgSubscription)
      .where(eq(platformProductOrgSubscription.organisationId, organisationId));
    const existingSubKeys = new Set(existingSubs.map((row) => row.productKey));
    const trialClaim = getOrganisationTrialClaim(organisationId);

    for (const s of listFileOrgSubscriptions(organisationId)) {
      if (existingSubKeys.has(s.productKey)) continue;
      const now = new Date();
      const metadata: Record<string, unknown> = { source: "c5_file_bridge" };
      if (s.trialEndsAt) metadata.trialEndsAt = s.trialEndsAt;
      if (trialClaim) {
        metadata.trialClaimedAt = trialClaim.claimedAt;
        metadata.trialEndsAt = s.trialEndsAt ?? trialClaim.trialEndsAt;
      }
      await db
        .insert(platformProductOrgSubscription)
        .values({
          id: s.subscriptionId || `pos_${organisationId}_${s.productKey}`,
          organisationId,
          productKey: s.productKey,
          planId: s.planId,
          status: s.status,
          metadata,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing();
      subscriptions += 1;
    }

    const existingGrants = await db
      .select()
      .from(platformProductUserGrant)
      .where(eq(platformProductUserGrant.organisationId, organisationId));
    const existingGrantKeys = new Set(
      existingGrants.map((row) => `${row.userId}:${row.productKey}`),
    );
    for (const g of listAllUserProductGrantsForOrg(organisationId)) {
      if (existingGrantKeys.has(`${g.userId}:${g.productKey}`)) continue;
      const now = new Date();
      await db
        .insert(platformProductUserGrant)
        .values({
          id: g.grantId || `pug_${organisationId}_${g.userId}_${g.productKey}`,
          organisationId,
          userId: g.userId,
          productKey: g.productKey,
          status: "active",
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing();
      grants += 1;
    }
  } catch {
    return { subscriptions: 0, grants: 0 };
  }
  return { subscriptions, grants };
}

/**
 * Ensure org is subscribed to products (Platform Admin / billing write).
 * Dual-writes file ledger for transitional compatibility.
 * Postgres upserts status so trial → paid conversion cannot leave a stale row.
 */
export async function ensureOrgProductSubscriptionsDurable(input: {
  readonly organisationId: string;
  readonly productKeys: readonly ProductKey[];
  readonly planId?: PlanId;
  readonly status?: OrgProductSubscription["status"];
  readonly trialEndsAt?: string;
}): Promise<void> {
  const { upsertOrgProductSubscription } =
    await import("@/lib/commercial/product-access");
  const planId = input.planId ?? ("plan.business" as PlanId);
  const status = input.status ?? "active";
  for (const productKey of input.productKeys) {
    try {
      upsertOrgProductSubscription({
        organisationId: input.organisationId,
        productKey,
        planId,
        status,
        trialEndsAt: input.trialEndsAt,
      });
    } catch {
      /* skip unknown products in file layer */
    }
  }

  if (!pgAvailable()) return;
  const db = getDb();
  const now = new Date();
  for (const productKey of input.productKeys) {
    const metadata: Record<string, unknown> = {
      source: "product_access_durable_write",
    };
    if (input.trialEndsAt) metadata.trialEndsAt = input.trialEndsAt;
    await db
      .insert(platformProductOrgSubscription)
      .values({
        id: `pos_${input.organisationId}_${productKey}`,
        organisationId: input.organisationId,
        productKey,
        planId,
        status,
        metadata,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          platformProductOrgSubscription.organisationId,
          platformProductOrgSubscription.productKey,
        ],
        set: {
          planId,
          status,
          metadata,
          updatedAt: now,
        },
      });
  }
}

/**
 * Replace user product grants in Postgres (SoR) + dual-write file for compatibility.
 * Upserts on (organisation, user, product) so existing UUID grant rows are
 * reactivated rather than left revoked after a unique-key conflict.
 */
export async function setUserProductGrantsDurable(input: {
  readonly organisationId: string;
  readonly userId: string;
  readonly productKeys: readonly ProductKey[];
}): Promise<readonly UserProductGrant[]> {
  const { setUserProductGrants } = await import("@/lib/commercial/product-access");
  // Transitional dual-write to file
  const fileGrants = setUserProductGrants(input);

  if (!pgAvailable()) return fileGrants;

  const db = getDb();
  const now = new Date();
  try {
    const existing = await db
      .select()
      .from(platformProductUserGrant)
      .where(
        and(
          eq(platformProductUserGrant.organisationId, input.organisationId),
          eq(platformProductUserGrant.userId, input.userId),
        ),
      );
    const keep = new Set(input.productKeys);
    for (const row of existing) {
      if (keep.has(row.productKey as ProductKey)) continue;
      await db
        .update(platformProductUserGrant)
        .set({ status: "revoked", updatedAt: now })
        .where(eq(platformProductUserGrant.id, row.id));
    }

    const created: UserProductGrant[] = [];
    for (const productKey of input.productKeys) {
      const current = existing.find((row) => row.productKey === productKey);
      const id =
        current?.id ?? `pug_${input.organisationId}_${input.userId}_${productKey}`;
      await db
        .insert(platformProductUserGrant)
        .values({
          id,
          organisationId: input.organisationId,
          userId: input.userId,
          productKey,
          status: "active",
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [
            platformProductUserGrant.organisationId,
            platformProductUserGrant.userId,
            platformProductUserGrant.productKey,
          ],
          set: {
            status: "active",
            updatedAt: now,
          },
        });
      created.push({
        grantId: id,
        organisationId: input.organisationId,
        userId: input.userId,
        productKey,
        createdAt: current?.createdAt.toISOString() ?? now.toISOString(),
        updatedAt: now.toISOString(),
      });
    }
    return created;
  } catch {
    return fileGrants;
  }
}

export async function resolveEffectiveProductKeysDurable(input: {
  readonly organisationId: string;
  readonly userId: string;
}): Promise<readonly ProductKey[]> {
  const orgKeys = new Set(
    (await listOrgProductSubscriptionsDurable(input.organisationId)).map(
      (s) => s.productKey,
    ),
  );
  const userKeys = (await listUserProductGrantsDurable(input)).map((g) => g.productKey);
  return userKeys.filter((key) => {
    if (!orgKeys.has(key)) return false;
    const product = getProduct(key);
    if (!product) return false;
    return product.status === "available" || product.status === "coming_soon";
  });
}

export async function hasProductAccessDurable(input: {
  readonly organisationId: string;
  readonly userId: string;
  readonly productKey: ProductKey;
}): Promise<boolean> {
  const keys = await resolveEffectiveProductKeysDurable(input);
  return keys.includes(input.productKey);
}

export async function tenantHasProductSubscriptionsDurable(
  organisationId: string,
): Promise<boolean> {
  const subs = await listOrgProductSubscriptionsDurable(organisationId);
  return subs.length > 0;
}
