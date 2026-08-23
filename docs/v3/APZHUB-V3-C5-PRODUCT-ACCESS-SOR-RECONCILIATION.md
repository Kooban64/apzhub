# APZHUB V3 — C5 Product Access SoR reconciliation

| Field        | Value                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| Status       | **IMPLEMENTED · WAVE 4 W4-02**                                                                                    |
| Date         | 2026-08-22                                                                                                        |
| Owner lock   | [APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md) **C5** |
| Scope        | How the file / Postgres split will be resolved                                                                    |
| Out of scope | Commercial screens, Hub UI, RBAC redesign, seat enforcement, BetterAuth, invite token SoR (C6)                    |

```text
BOUNDED DOMAIN-INTEGRITY WORK.
NOT PERMISSION REDESIGN.
AUTHORISED AS WAVE 4 W4-02.
PRESERVE:
  Organisation subscription
    → Organisation entitlements
    → User product access
    → Product-specific RBAC
```

---

## 1. Decision

**Postgres is the durable Product Access SoR.**

Tables already exist and are the intended Stream 6 destination:

| Ledger                                  | Table                               | Meaning                                                             |
| --------------------------------------- | ----------------------------------- | ------------------------------------------------------------------- |
| Organisation subscription / entitlement | `platform_product_org_subscription` | What the Organisation owns (`product_key`, `status`, `plan_id`)     |
| User product access                     | `platform_product_user_grant`       | Whether a person may see/use that product (`status` active/revoked) |

Product **roles** stay in `@apzhub/platform-authorization` (`platform_authorization_role_assignment` with `product_key`). C5 does **not** merge grants into roles.

The file ledger `apps/web/.data/product-access/ledger.json` (`product-access.ts`) is **transitional**. It must not remain the runtime authority after C5 is executed.

Effective access remains:

```text
org subscribed (active | trial | past_due)
  ∩ user grant (active)
  ∩ catalogue available | coming_soon (nav stubs)
```

Then **separately**: product-specific RBAC decides what the person can do inside a granted product.

---

## 2. Why the split disagrees today

Two modules, two read rules:

| Module                                              | Used by                                          | Authority today                                                                                                            |
| --------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/lib/commercial/product-access.ts`         | Sync file store                                  | PayFast/ITN, trials, Hub workbench, `requireProductAccess`, `resolveTenantEntitlements`, commerce invite grants, QEP ports |
| `apps/web/lib/commercial/product-access-durable.ts` | Postgres first, **file if PG returns zero rows** | Organisation Admin product/roles views, Platform Admin tenant/product/inspector, durable writes                            |

**Write split (the actual defect):**

| Writer                                                                                  | Destination                           |
| --------------------------------------------------------------------------------------- | ------------------------------------- |
| `billing-service.ts` — trial claim, `startPlanProductSubscriptions`, activate after ITN | **File only**                         |
| `provisioning.ts` — `applySubscriptionChanged`                                          | **File only**                         |
| `iam-lifecycle.ts` — commerce member `setUserProductGrants`                             | **File only**                         |
| `iam-write-service.ts` — Platform Admin assign products                                 | **Postgres + dual-write file**        |
| `provision-tenant-user.ts`                                                              | File, then durable if import succeeds |

So a buyer who pays (file) can be entitled in the Hub while Organisation Admin (Postgres, empty → or stale) shows nothing — or an admin who assigns in Platform Admin (Postgres) can see access that `requireProductAccess` (file) still denies.

**Empty-Postgres fallthrough is unsafe:** durable list helpers treat **zero PG rows** as “not migrated yet, use file”. After a real revoke-all in Postgres, a leftover file ledger would resurrect access. After a file-only subscribe, Org Admin can show an empty catalogue while the workbench is open.

`bridgeProductAccessFileToPostgres` copies file → PG **only when that org has no PG rows**. It is not on the Hub/API hot path. It is not a SoR.

**Trial consumption** (`organisationHasConsumedTrial` / `trialClaims`) exists **only on the file ledger**. Postgres subscription rows have `metadata` jsonb and `plan_id` / `status`, not a first-class `trial_ends_at` column. Unification must not drop one-trial-per-org.

---

## 3. How it will be resolved (when authorised)

Single adapter. All commercial access reads and writes go through it. File is not consulted for decisions once Postgres has been adopted for an environment (`DATABASE_URL` present).

### 3.1 Authoritative writes

Every mutation that today calls `upsertOrgProductSubscription`, `setUserProductGrants`, `startPlanProductSubscriptions`, `activateSubscription`, `expireSubscription`, `cancelSubscription`, or `claimOrganisationTrial` must persist to Postgres first:

- Org subscribe / status / plan → `platform_product_org_subscription`
- User grant / replace / revoke → `platform_product_user_grant` (`status` active | revoked)
- Trial claim → same org-subscription rows with `status = trial` plus trial metadata (`metadata.trialEndsAt`, `metadata.trialClaimedAt`, or equivalent). Do **not** keep a third trial file.

Optional **dual-write to file** only during a short transition so old tests/fixtures keep working. Dual-write is compatibility, not authority.

### 3.2 Authoritative reads

`hasProductAccess`, `resolveEffectiveProductKeys`, `evaluateProductAccess` / `requireProductAccess`, `resolveTenantEntitlements`, workbench hydration, commerce provision status, and Organisation Admin / Platform Admin lists must all call the **same** durable read.

Handlers are already async. The current sync file API is an accident of the ledger, not a domain rule. The adapter may be async.

**Empty Postgres means empty entitlement** — not “fall back to file”.

### 3.3 One-time bridge

Before flipping the hot path:

1. For each organisation with file rows and no (or incomplete) Postgres rows, copy subscriptions and grants into PG (`onConflictDoNothing` / upsert by unique `(organisationId, productKey)` and `(organisationId, userId, productKey)`).
2. Copy trial claims into subscription metadata / trial status.
3. Record a one-shot operational note (orgs migrated, rows copied). Do not keep a standing dual SoR.

Existing `bridgeProductAccessFileToPostgres` is the seed of this job; it must stop treating “PG already has any row” as “skip remaining file products”. Prefer upsert of the **union**, then file is ignored.

### 3.4 Call-site map (finite)

**Must switch reads to durable (today file):**

- `require-product-access.ts`
- `resolve-entitlements.ts` (Hub / `/api/v1/me/home-context`)
- `workbench-hydration.ts`
- `commerce-provision-status.ts`
- `qep/security-assurance-bridge-service.ts`, `qep/quality-execution-pen-port.ts`, `api/v1/handlers/qep-phase4-executions.ts`
- `iam/effective-access-inspector.ts` (must match Org Admin)
- `app/api/v1/org/console/route.ts`, `app/api/v1/compliance/overview/route.ts`

**Must switch writes to durable (today file-only):**

- `billing-service.ts` (ITN / trial / plan activation)
- `provisioning.ts`
- `api/v1/handlers/iam-lifecycle.ts` (commerce grants on invite)
- `demo/ensure-demo-personas.ts` (dev only)

**Already durable (keep, stop relying on file fallback):**

- `product-access-durable.ts`
- Organisation Admin `build-products` / `build-roles-access` / `build-home` / `build-provisioning`
- Platform Admin tenant/product/inspector + `iam-write-service.ts`

**Do not touch:**

- `platform_authorization_*` role assignments
- Catalogue / price book
- PayFast signature/ITN verification (only the entitlement persist after verified payment)
- Surface 01–16 UI

### 3.5 Proof when executed

Same `(organisationId, userId, productKey)` must yield the same allow/deny from:

1. `requireProductAccess` / Hub entitlement snapshot
2. Organisation Admin products / people assignment view
3. Platform Admin user inspector

A disagreement is a C5 defect.

---

## 4. What this is not

- Not a new IAM system
- Not flattening per-product roles into one global role
- Not seat/licence enforcement
- Not rebuilding workbenches
- Not migrating invite tokens (C6) or BetterAuth URLs (C8)

---

## 5. Stop

C5 resolution path is recorded.

Owner authorised C5 as Wave 4 W4-02. Postgres is the durable Product Access SoR. File is transitional compatibility only.

Do not reopen Waves 1–3. Do not redesign Products. Do not start Wave 5.
