# APZHUB V3 — Commercial Experience Reconciliation

| Field           | Value                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status          | **ACCEPTED**                                                                                                                                                                                     |
| Date            | 2026-08-22                                                                                                                                                                                       |
| Direction       | [APZHUB-V3-COMMERCIAL-EXPERIENCE-DIRECTION.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-DIRECTION.md) — **LOCKED**                                                                                      |
| Owner decisions | [APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md) — **LOCKED C1–C8**                                                                    |
| Companion       | [APZHUB-V3-FULL-SAAS-RECONCILIATION.md](./APZHUB-V3-FULL-SAAS-RECONCILIATION.md) — earlier analysis; commercial domains in that document are **stale** (activation is now **ACCEPTED · CLOSED**) |
| Correction      | 2026-08-22 — `/build` **exists** (`apps/web/app/(marketing)/build/page.tsx`). An earlier pass wrongly treated it as a missing page.                                                              |
| Mode            | Inspection only. **No implementation.** No auth redesign. No new subscription architecture.                                                                                                      |
| Surface 01      | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                                                                              |
| Surface 02      | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                                                                              |
| Surface 03      | Holding-page recon — [APZHUB-V3-SURFACE-03-RECONCILIATION.md](./APZHUB-V3-SURFACE-03-RECONCILIATION.md) · **NOT AUTHORISED**                                                                     |

```text
DO NOT IMPLEMENT.
DO NOT START SURFACE 02.
DO NOT GENERATE A LARGE BACKLOG.
DO NOT MISTAKE AN UNATTRACTIVE UI FOR A BACKEND GAP.
```

---

## How to read this report

| Tag            | Meaning                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------- |
| **REUSE**      | Keep the domain/backend. Do not invent a replacement.                                       |
| **EXTEND**     | Keep the spine. Close a real drift (dual SoR, broken link, terminology). Not a new product. |
| **REPLACE UI** | Keep APIs, data and contracts. Current visual is not V3 family.                             |
| **GAP**        | Capability is missing or a public path is broken. Not “the screen looks old”.               |

Engines (Plane, Kimai, Zammad, n8n, Metabase, etc.) remain **internal**. They must not appear in customer IA.

---

## 1. Current customer journeys vs locked V3 journeys

### 1.1 What the repository actually does today

**Public discover (partially V3):**

```text
https://apzhub.com/          Surface 01 — V3, frozen
https://apzhub.com/products  Legacy index (wrong labels, Documents listed)
/products/apzprd|apzqep|apzpen   Pre-V3 holding pages
/solutions/*                 Marketplace-oriented, not Pillar marketing
/qa · /pentest · /productivity   Brand-host rewrites (legacy marketing)
```

**Choose / buy (Stream 1 commerce — real, pre-V3 UI):**

```text
/marketplace                 Catalogue packages (self-serve)
     Explore → /build?packages=…   package picker (exists)
     Continue → /register?cart…    flag-gated; if closed, buyer cannot self-serve
/pricing                     Plan cards → /pricing/checkout
/pricing/checkout            Quote + PayFast (requires session)
/onboarding/organisation     Create tenant + first Org Admin, then checkoutHref
/checkout/processing
/checkout/success            Provisioning status → /onboarding/welcome
/onboarding/welcome          Enter /workspace/home or invite team
/onboarding/team             Invite by email (personaRoleId = role-employee)
```

Typical **working** new-buyer path (if the person can register or already has an account):

```text
Login or flag-gated Register
    → Create Organisation (/onboarding/organisation)   ← first admin assigned here
    → Checkout (/pricing/checkout) + PayFast ITN
    → Success / provisioning
    → Welcome
    → /workspace/home
```

Locked V3 order is **Marketplace → Subscribe → Create Organisation → First Admin**. The repository more often **creates the Organisation and First Admin before payment**. That is an existing Stream 1 fact, not a missing product.

**Invited user (real, pre-V3 UI):**

```text
/invite/[token]
    → GET /api/v1/commerce/invites/:token
    → if unauthenticated: /login?callbackUrl=/invite/{token}
    → POST accept → switch active tenant → /workspace/home
```

Invite URLs are built from `APP_URL` / `NEXT_PUBLIC_APP_URL` (currently **staging origin**). Product grants are **optional** on invite (`productKeys` filtered to org subscriptions). The simple onboarding team form does **not** pass product keys or product roles.

**Existing customer:** `/login` → BetterAuth email/password → workbench (`/workspace/home`).

### 1.2 Journey comparison

| Locked V3 step                           | Repository truth                                                                                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing                                  | **Exists.** V3 Surface 01. **REUSE.**                                                                                                                                                                                     |
| Product Discovery                        | **Exists as a route.** Wrong IA/copy/chrome. **REPLACE UI.**                                                                                                                                                              |
| Pillar landings                          | **Exist as holding pages.** Pre-V3; CTAs to `/build` and `/pricing`. **REPLACE UI.**                                                                                                                                      |
| Marketplace / Plans                      | **Exists.** Catalogue + `/pricing`. Terminology still qa/pentest/productivity. **REPLACE UI.**                                                                                                                            |
| Plan configuration                       | **Exists** at `/build` (package + seats + quote) and `/pricing/checkout` (PayFast). Continue from `/build` goes to `/register` with cart. **REPLACE UI** (two pre-V3 screens, one job).                                   |
| Checkout / subscription                  | **Exists.** PayFast adapter + ITN. Entitlements apply **after verified payment**. Billing ledger is **file-backed**. **REUSE** payment/entitlement logic; **REPLACE UI**; storage **EXTEND** later if Owner hardens SaaS. |
| Organisation + first admin               | **Exists.** `onboardCommerceOrganisation` creates `platform_tenant`, membership, `DEFAULT_ORG_ADMIN_ROLE_ID` + `role-tenant-member`, sets `active_tenant_id`. **REUSE.**                                                  |
| Success / provisioning / getting started | **Exists.** `/checkout/success`, provision status API, `/onboarding/welcome`. Copy still says “Welcome to APZ”. **REPLACE UI.**                                                                                           |
| Sign in / forgot / reset                 | **Exist.** BetterAuth. SMTP required for reset mail. **REUSE** AuthN; **REPLACE UI.**                                                                                                                                     |
| Email verification                       | **Page exists** (`/verify`). BetterAuth `requireEmailVerification: false`. Continue without verifying. **REPLACE UI**; production requirement is an **Owner decision**, not a missing screen.                             |
| Invitation acceptance                    | **Exists.** File org-member ledger. **REPLACE UI**; SoR **EXTEND**.                                                                                                                                                       |
| Authenticated Hub                        | **Exists** as DesktopShell workbench, not a V3 commercial home. Dual chrome (workbench vs operator vs org-admin vs platform-admin). **REPLACE UI** for the entry surface; do not rebuild product domains.                 |

---

## 2. Access chain — proved in code

Desired:

```text
Subscription
  → Organisation
  → Organisation Admin
  → Entitlements
  → User invitation
  → Product access
  → Product-specific RBAC
  → Audit
```

| Layer                                  | What exists                                                                                                                                                                                                                                                                                                                                                        | Classification                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| **Organisation**                       | `platform_tenant` + `platform_user_tenant`. Commerce onboarding creates both. Session carries `active_tenant_id`.                                                                                                                                                                                                                                                  | **REUSE**                                                                                                      |
| **Organisation Admin**                 | First buyer gets `DEFAULT_ORG_ADMIN_ROLE_ID` (tenant-scoped, not a product role).                                                                                                                                                                                                                                                                                  | **REUSE**                                                                                                      |
| **Subscription / org entitlement**     | Org product subscriptions: Postgres `platform_product_org_subscription` **and** file `.data/product-access/`. Paid path: PayFast ITN → `startPlanProductSubscriptions` / package activation. Self-serve **plans** Individual/Business entitle **`qep` only**. Multi-product sell is **packages**. Custom plan is not self-serve.                                   | **REUSE** model; **EXTEND** to one SoR; catalogue vs V3 taxonomy **EXTEND** (labels), not a new billing system |
| **User product access**                | `platform_product_user_grant` (Postgres) + file grants. Access intended as **org subscribed ∩ user granted ∩ product available**.                                                                                                                                                                                                                                  | **REUSE** model                                                                                                |
| **Runtime gate vs admin read (drift)** | `hasProductAccess` / `requireProductAccess` still read the **file** ledger. Organisation Admin / Platform Admin often read **Postgres-first** (`product-access-durable.ts`). Entitlement can disagree between UI admin and API gates.                                                                                                                              | **EXTEND** (unify hot path onto durable SoR) — **not** a new entitlement product                               |
| **Invitation**                         | Commerce: `/invite/[token]` + file `iam-org-members`. Optional `productKeys` on `/api/v1/iam/members`. Onboarding team UI invites as `role-employee` only. Parallel Identity invitations API is **env-gated** (`APZHUB_IDENTITY_ENABLED`) and is **not** the Stream 1 customer path.                                                                               | **REUSE** commerce invite; **EXTEND** SoR; do not run two customer invite products                             |
| **Product-specific RBAC**              | `@apzhub/platform-authorization`: assignments unique per `(user, role, tenant, product_key, …)`. Roles are per AuthZ `product_key` (`projects`, `time`, `support`, `qep`, `pentest`, …). Stream 6 **forbids** a generic APZPRD role — that matches the Owner access principle. Platform Admin `iam-write-service` can set `productKeys` + `productRoles` together. | **REUSE**                                                                                                      |
| **Flattening risk**                    | Commerce invite `personaRoleId` (e.g. `role-employee`) is an **org membership persona**, not product RBAC. Safe if treated as bootstrap only. Unsafe if V3 UI implies one global role is enough.                                                                                                                                                                   | **EXTEND** UX copy/API usage; **do not** invent a global role catalogue                                        |
| **Seat / licence cap**                 | Pricing can multiply by seats. Runtime **does not enforce** seats. Admin shows licences not configured.                                                                                                                                                                                                                                                            | **GAP** only if Owner requires enforcement before Marketplace V3. Otherwise **DEFER**                          |
| **Audit**                              | APE-Audit facade exists. Org Admin and platform audit handlers use **`providers: []`**. Domain tables remain SoRs; unified customer-facing audit feed is not live.                                                                                                                                                                                                 | **EXTEND** facade / **GAP** for a customer-visible commercial audit trail                                      |

**Verdict:** The layered model the Owner locked **already exists**. V3 must not flatten it. The work is UI family + closing dual-SoR drift — not a new IAM or subscription architecture.

A person **can** already hold different product roles in different products. Seeded role _names_ may not match the Owner’s example labels (Project Manager / Time User / …). That is catalogue naming **EXTEND**, not a new RBAC system.

---

## 3. Sixteen surfaces

### 01 Public APZHUB Landing — `/`

|                |                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Route          | `apps/web/app/(marketing)/page.tsx` + `components/marketing/v3-landing/*`                                     |
| Live           | `https://apzhub.com`                                                                                          |
| Classification | **REUSE**                                                                                                     |
| Notes          | **IMPLEMENTED · ACCEPTED · FROZEN.** Visual 01 is design-system authority for the family. Do not rebuild `/`. |

### 02 Product Discovery — `/products`

|                |                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route          | `apps/web/app/(marketing)/products/page.tsx`                                                                                                                                                             |
| Backend        | `listPublicSuites()` static catalogue — **no** live entitlements                                                                                                                                         |
| Classification | **REPLACE UI**                                                                                                                                                                                           |
| Notes          | Isolated Surface 02 progression is **STOPPED**. Page is safe to replace later. Legacy chrome; no `h1`; lists Documents. See prior [Surface 02 reconciliation](./APZHUB-V3-SURFACE-02-RECONCILIATION.md). |

### 03 / 04 / 05 Pillar landings — `/products/apzprd` · `/products/apzqep` · `/products/apzpen`

|                |                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route          | `apps/web/app/(marketing)/products/[productId]/page.tsx`                                                                                                                                                                                                                                                                                                                              |
| Classification | **REPLACE UI**                                                                                                                                                                                                                                                                                                                                                                        |
| Notes          | Holding destinations exist. Copy uses Productivity / Quality Engineering / Security Testing. APZPRD lists **Documents**. Primary CTA `Start with …` → `/build?package=…` (real picker). Secondary → `/pricing`. Do not send V3 CTAs to `/solutions/*` (marketplace). Pillar apex domains `apzprd.com` / `apzqep.com` / `apzpen.com` are **controlled placeholders**, not these pages. |

### 06 Marketplace / Plans — `/marketplace` · `/pricing`

|                |                                                                                                                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routes         | `(marketing)/marketplace/page.tsx`, `(marketing)/pricing/`                                                                                                                                      |
| API            | `GET /api/v1/billing/catalogue` (public)                                                                                                                                                        |
| Classification | **REPLACE UI**; catalogue **REUSE / EXTEND** (names)                                                                                                                                            |
| Notes          | Real packages and plans. Filters still say Productivity / Quality / Security. Engine names are not the primary labels here. `/pricing` historically slow on staging — performance, not absence. |

### 07 Product / Plan Configuration

|                |                                                                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package picker | `/build` — `apps/web/app/(marketing)/build/page.tsx` (`data-testid="build-workspace"`). Selects self-serve packages, seats, live quote. Continue → `registerPath(cart)` (`/register?…`). |
| Payment UI     | `/pricing/checkout` — cart, quote, PayFast fields (session required).                                                                                                                    |
| Classification | **REPLACE UI**                                                                                                                                                                           |
| Notes          | Not a missing page. Two pre-V3 screens overlap Surface 07 vs 09. Do not invent a third configurator. `/build` continue depends on self-serve register being open (see C2).               |

### 08 Organisation Signup + First Organisation Admin

|                |                                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI             | `/onboarding/organisation` → `OrganisationOnboardingForm`                                                                                                                                                                                                                       |
| API            | `POST /api/v1/commerce/onboarding/organisation`                                                                                                                                                                                                                                 |
| Domain         | `onboardCommerceOrganisation` in `apps/web/lib/commercial/commerce-onboarding.ts`                                                                                                                                                                                               |
| Classification | **REUSE** domain; **REPLACE UI**                                                                                                                                                                                                                                                |
| Notes          | Requires an authenticated user. Self-serve **account** creation is **flag-gated** (`ALLOW_SELF_SERVE_REGISTER` / `ALLOW_DEV_REGISTRATION`). Closed environments show “use an organisation invite”. First admin is assigned in this step **before** payment in the current flow. |

### 09 Checkout / Subscription

|                |                                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI             | `/pricing/checkout`                                                                                                                                                                                                      |
| API            | `POST /api/v1/commerce/quote`, `POST /api/v1/commerce/checkout/create`                                                                                                                                                   |
| Domain         | `billing-service.ts` + `payfast-adapter.ts`; ITN verification; entitlements after paid/ITN                                                                                                                               |
| Classification | **REUSE** payment/entitlement; **REPLACE UI**; file billing ledger **EXTEND** if Owner later requires Postgres invoices                                                                                                  |
| Notes          | Checkout create requires `billing.manage` or `catalogue.read`. Empty/unset price-book fields can block a quote (`billing.pricing_unavailable`). That is catalogue/price-book operations, not a missing checkout product. |

### 10 Subscription Success / Provisioning / Getting Started

|                |                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| UI             | `/checkout/success`, `/checkout/processing`, `/onboarding/welcome`                                            |
| API            | `GET /api/v1/commerce/provisioning/status`                                                                    |
| Classification | **REPLACE UI**                                                                                                |
| Notes          | Real provision snapshot. Welcome still brands “APZ” and uses workbench language. Partial-success path exists. |

### 11 Sign In — `/login`

|                |                                                                                                                                                                                                                                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AuthN          | BetterAuth email/password — `packages/auth/src/server.ts`                                                                                                                                                                                                                                                                    |
| Classification | **REUSE** AuthN; **REPLACE UI**                                                                                                                                                                                                                                                                                              |
| Notes          | Demo personas optional. Link to forgot-password. Register link only if flags on. `BETTER_AUTH_URL` / `APP_URL` remain **staging**. Commercial hosts are on `BETTER_AUTH_TRUSTED_ORIGINS` only. **Cutover deferred** to the authentication surface ([activation report](./APZHUB-V3-COMMERCIAL-DOMAIN-ACTIVATION-REPORT.md)). |

### 12 Forgot Password — `/forgot-password`

|                |                                                                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Classification | **REUSE** AuthN; **REPLACE UI**                                                                                                                                |
| Notes          | `sendResetPassword` uses `sendPlatformEmail`. **SMTP required** (`.secrets/smtp`). Reset `url` is generated against `BETTER_AUTH_URL` (staging until cutover). |

### 13 Reset Password — `/reset-password`

|                |                                                                                |
| -------------- | ------------------------------------------------------------------------------ |
| Classification | **REUSE** AuthN; **REPLACE UI**                                                |
| Notes          | Completes BetterAuth token. Same origin/cutover constraint as forgot-password. |

### 14 Invitation Acceptance — `/invite/[token]`

|                |                                                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Classification | **REUSE** journey; **REPLACE UI**; member ledger **EXTEND** (file → durable)                                            |
| Notes          | Unauthenticated users are sent to login with callback. Email must match invite. Does not by itself assign product RBAC. |

### 15 First Login / Welcome — `/onboarding/welcome`

|                |                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| Classification | **REPLACE UI**                                                                                         |
| Notes          | Exists. Not a separate AuthN product. Invited users currently skip this and land on `/workspace/home`. |

### 16 Authenticated APZHUB Home — `/workspace/home`

|                |                                                                                                                                                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Classification | **REPLACE UI** for the commercial entry surface; **REUSE** entitlement rail / product workbenches                                                                                                                                                                         |
| Notes          | `WorkbenchPage` + `compose-workbench-rail.ts` hide unentitled products. This is the real authenticated landing. It is a dense workbench, not the V3 Hub visual. Product domains (QEP/PEN/PRD) stay **REUSE**; do not reopen frozen QEP phases to restyle the suite entry. |

---

## 4. Supporting domains (not extra surfaces)

| Domain                       | Truth                                                                                                                                                                                                  | Classification                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| BetterAuth                   | Sole AuthN. Email/password. No OAuth providers configured to retarget.                                                                                                                                 | **REUSE**; production URL cutover **deferred**                                                 |
| Email verification           | Sender implemented; **not required**                                                                                                                                                                   | **REPLACE UI**; require-or-not = Owner decision                                                |
| Transactional URLs           | Reset and verify emails via BetterAuth + SMTP. Invite **URL is returned to the admin UI**; commerce invite is not a central SMTP send in `packages/auth`. Links use `APP_URL` (staging until cutover). | **REUSE** SMTP for auth mail; invite mail **EXTEND** if Owner wants it sent rather than copied |
| Commercial domains           | `apzhub.com` public; `app.apzhub.com` host live; pillar domains placeholders; wildcard DNS ≠ trust                                                                                                     | **REUSE** (activation **CLOSED**). Do not reopen infra.                                        |
| Organisation Admin           | `/organisation-admin/*` — products, teams, roles/access map                                                                                                                                            | **REUSE** domain; **REPLACE UI** later (Operate phase)                                         |
| Platform Admin IAM write     | Can grant products + product roles + scopes together                                                                                                                                                   | **REUSE**                                                                                      |
| Theme / tokens               | Surface 01 `.v3-landing` tokens exist; auth/marketing still mixed older chrome                                                                                                                         | **EXTEND** token use; do not new design system                                                 |
| Documents / Law / Monitoring | In catalogue and APZPRD holding page                                                                                                                                                                   | **Not** V3 Products on the locked taxonomy — do not promote on Surfaces 02–05                  |

---

## 5. What is not a gap

- Ugly or dense UI on marketplace, checkout, auth, org-admin, or workbench.
- PayFast, quotes, ITN, tenant creation, first Org Admin, product-scoped RBAC, session tenant binding.
- QEP / PEN / PRD **product** capability (frozen/certified streams).
- Commercial DNS/TLS activation (closed).
- Missing purple/green Pillar brands (forbidden).
- A second Identity invitation product (`APZHUB_IDENTITY_ENABLED`) — do not promote it as the customer journey.
- Missing `/build` — the package-selection workspace **exists**.

---

## 6. Genuine gaps and Owner decisions only

### Genuine gaps (finite)

1. **Dual product-access SoR on the hot path:** API gates still file-backed; admin reads often Postgres-first. Can show “assigned” in admin while the workbench/API denies (or the reverse).
2. **Commerce member invites are file-backed;** invite links use staging `APP_URL`. Durable Postgres membership already exists for tenants; the customer invite token path has not fully moved. Invite URLs are shown in the onboarding UI; they are not automatically emailed through BetterAuth.
3. **Customer-visible audit of the commercial chain is not wired** (`providers: []` on the unified facade). Domain audit tables exist separately. A price-history commercial audit provider exists for Platform Admin; it is not a full subscription/invite/auth trail.
4. **Self-serve account creation is environment-flagged.** `/build` Continue goes to `/register` with the cart. A closed production register page is intentional today; a V3 “create account during subscribe” journey cannot assume `/register` is open.

### Not gaps unless Owner says they are

- Seat/licence runtime enforcement.
- Plan upgrade/downgrade API.
- Postgres invoice ledger (file billing works).
- Required email verification.
- Host-per-Pillar authenticated apps (`app.apzprd.com` etc. are redirect placeholders).
- Visual family board (next design step, after this review).

### Owner decisions required before the visual family is treated as implementation truth

| ID     | Decision                                                                                                                                                                               | Why it matters                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **C1** | Keep Stream 1 order (**account → organisation/first admin → pay**) or force locked V3 order (**pay → then organisation**)?                                                             | Visuals must not invent a checkout that contradicts `onboardCommerceOrganisation` and PayFast organisationId. |
| **C2** | Is production self-serve `/register` **on** for the new-customer journey, **invite-only**, or **open only after** a paid/checkout intent?                                              | Surface 08/11 cannot be designed honestly while flags disagree.                                               |
| **C3** | Keep `/build` (choose packages) distinct from `/pricing/checkout` (pay), or merge them into one V3 configuration/checkout surface?                                                     | Both pages exist. V3 should not add a third.                                                                  |
| **C4** | Must email verification be **required** before checkout, or remain optional as coded?                                                                                                  | Surface `/verify` is a page, not an enforced gate.                                                            |
| **C5** | Unify product-access hot path to Postgres **before** Marketplace/Hub visuals, or allow file/Postgres drift during UI replacement?                                                      | Avoids a beautiful admin that does not match `requireProductAccess`.                                          |
| **C6** | Which invite is the customer path: commerce `/invite/[token]` (Stream 1) or Identity invitations API?                                                                                  | Do not draw two invitation products.                                                                          |
| **C7** | Authenticated Hub (Surface 16): new V3 home **in front of** DesktopShell, or restyle the existing workbench home in place?                                                             | Product domains stay; only the entry surface is in the 16.                                                    |
| **C8** | BetterAuth production cutover (`BETTER_AUTH_URL` / `APP_URL` → `https://app.apzhub.com` or public+app pair) stays **deferred until authentication surfaces are implemented as a set**? | Reset, verify and invite emails must not be half-migrated. Recommended: **yes, keep deferred.**               |

No other architectural programme is implied.

---

## 7. Implications for the visual board (when Owner asks)

Design the family against **existing** contracts:

Landing (frozen) · Products · Pillar · Marketplace · Organisation signup · Sign in · Reset password · Authenticated Hub

Checkout, invitation, success and admin **inherit** those eight. Do not design a Marketplace → Subscription → Org Admin story that requires a new entitlement model.

Do **not** generate Surface 02 implementation from this document.

---

**STOP FOR OWNER REVIEW.**

Do not implement.

Do not start Surface 02.

Do not reopen Surface 01.

Do not reopen commercial-domain infrastructure.

Do not redesign BetterAuth or subscription architecture from this report.
