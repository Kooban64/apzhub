# APZHUB V3 — Full commercial SaaS reconciliation

| Field              | Value                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status             | **ANALYSIS COMPANION** — not visual authority. Delivery standard: [APZHUB-V3-DESIGN-AND-DELIVERY-STANDARD.md](./APZHUB-V3-DESIGN-AND-DELIVERY-STANDARD.md) |
| Date               | 2026-08-22                                                                                                                                                 |
| Mode               | No implementation. No schemas, migrations, routes, components, or seed data.                                                                               |
| Out of scope       | APZQEP UI redesign; reopening APZQEP Phases 1–7; reopening APZ Quality Execution Toolchain v1; visual mocks; implementation inventory                      |
| Live host measured | `https://apzhub.apzportal.apzor.com` → `127.0.0.1:3300`                                                                                                    |

This document reconciles the repository against a commercial multi-product SaaS suite. **Existing backend/domain work is treated as valuable.** **Current frontend is not V3 visual authority.**

---

## 0. How to read this report

Classification used throughout:

| Tag                  | Meaning                                                  |
| -------------------- | -------------------------------------------------------- |
| **REUSE**            | Keep technically; do not invent a replacement            |
| **EXTEND**           | Keep the spine; close gaps or retire dual SoRs           |
| **REPLACE FRONTEND** | Keep APIs/data/contracts; discard current visual chrome  |
| **NEW**              | Absent today; requires Owner authorisation before design |
| **DEFER**            | Explicitly parked, frozen, or not required for V3 start  |

State of implementation:

| Tag             | Meaning                                                   |
| --------------- | --------------------------------------------------------- |
| **Implemented** | Real code on a hot path                                   |
| **Partial**     | Real code with dual SoR, stubs, or incomplete enforcement |
| **Absent**      | Not found                                                 |
| **Obsolete**    | Present but must not remain authority                     |

---

## 1. Current architecture relevant to V3

### 1.1 What APZHUB is today

APZHUB is a **single Next.js App Router application** (`apps/web`) plus platform packages (`packages/*`), product domains (`packages/qep-*`, `apps/web/lib/apzpen`, APZPRD module packages), and adapters to **external engines** (Plane, Kimai, Zammad, n8n, Metabase, GitHub/GitLab, PayFast).

Layering that V3 must preserve (Constitution 003 / 008 / 009):

```text
Client → API Gateway (Route Handlers) → Auth → Authz → Platform Service → Connector/Adapter → Engine
```

- **BetterAuth** = authentication only.
- **APZHUB** owns permissions, roles, provisioning, audit.
- Modules do not call engines. Backend models do not reach the UI.
- Engines must not define customer-facing IA or naming.

### 1.2 What customers buy vs what is built

Existing Owner strategy (`docs/strategy/APZOR-COMMERCIAL-PILLARS.md`, **IN FORCE**) says:

> Customers buy **APZQEP · APZPEN · APZPRD**. APZHUB is the internal operating platform.

This V3 instruction names **APZHUB as the Suite**, with products APZPRD / APZQEP / APZPEN, public domains `apzhub.com` / `apzprd.com` / `apzqep.com` / `apzpen.com`, and authenticated SaaS `app.apzhub.com`.

Those two framings are **not the same commercial identity**. They are compatible only if Owner locks: _suite brand vs sellable SKUs vs engineering IDs_. See **Owner decision D1**.

### 1.3 Live topology (measured)

| Host                                                                     | Backend                                              | What it is                                           |
| ------------------------------------------------------------------------ | ---------------------------------------------------- | ---------------------------------------------------- |
| `https://apzhub.apzportal.apzor.com`                                     | `127.0.0.1:3300` (`@apzhub/web`)                     | **Live APZHUB** (HTML title `APZHUB`)                |
| `https://apzportal.apzor.com`                                            | `127.0.0.1:8080` (legacy `apz-stack`)                | **Legacy portal** (HTML title `APZ Portal`) — not V3 |
| `apzqa.*` / `apzqep.*` / `apzpentest.*`                                  | App rewrite exists; **nginx vhosts not provisioned** | Would fall through wildcard to legacy `:8080`        |
| `apzhub.com`, `apzprd.com`, `apzqep.com`, `apzpen.com`, `app.apzhub.com` | **Not wired**                                        | Intent only                                          |

Auth is **single-origin**. Cookies are `SameSite=lax` path `/` with **no parent-domain sharing**. Extra hosts need `BETTER_AUTH_TRUSTED_ORIGINS`.

### 1.4 Dual chrome (honest)

Authenticated experience is **not one shell**:

- **DesktopShell** — Activity Bar + Sidebar workbench (`apps/web/components/workbench-page.tsx`)
- **OperatorShell** — console / org / ops / finance / compliance
- **Organisation Admin** / **Platform Admin** — separate left-nav chrome

Phase G recorded dual chrome and **deferred visual unify**. V3 must not pretend there is already one commercial SaaS shell.

---

## 2. Target customer journey — reconciliation

Desired:

```text
Landing → Product Discovery → Marketplace → Pricing/Plan → Signup/Login
  → Organisation → Product Entitlement → Product Onboarding
  → Daily Product Experience → Organisation Administration → Product Expansion
```

| Step                        | What exists                                                                | State                                                                           | Classification                           |
| --------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------- |
| Landing                     | `(marketing)/page.tsx` on hub host                                         | Implemented                                                                     | **REPLACE FRONTEND**                     |
| Product discovery           | `/products`, `/solutions`, `/qa`, `/pentest`, `/productivity`              | Implemented                                                                     | **REPLACE FRONTEND**                     |
| Marketplace                 | `/marketplace`, `/marketplace/[packageId]`                                 | Implemented; **TTFB ~15.4s** measured 2026-08-22                                | **EXTEND** APIs; **REPLACE FRONTEND**    |
| Pricing / plan              | `/pricing`; catalogue + control plane                                      | Partial; **`/pricing` timed out 30s** on live host this run                     | **EXTEND**; **REPLACE FRONTEND**         |
| Signup / login              | `/register`, `/login`; BetterAuth                                          | Signup **flag-gated** (`ALLOW_DEV_REGISTRATION` or `ALLOW_SELF_SERVE_REGISTER`) | **REUSE** auth; **REPLACE FRONTEND**     |
| Organisation                | `platform_tenant` + onboarding `/onboarding/organisation`                  | Implemented                                                                     | **REUSE**                                |
| Product entitlement         | Org subscription ∩ user grant ∩ catalogue                                  | Partial (file + Postgres dual SoR)                                              | **EXTEND**                               |
| Product onboarding          | Commerce onboarding + invite; **no NEW/EXISTING Application orchestrator** | Partial                                                                         | **NEW** UX/orchestration; **REUSE** SoRs |
| Daily product experience    | Path + entitlement workbenches (QEP / PEN / PRD modules)                   | Implemented; dense workbench UI                                                 | **REPLACE FRONTEND**; **REUSE** domains  |
| Organisation administration | Org Admin + Platform Admin                                                 | Read-heavy; writes partial; audit providers empty                               | **EXTEND**; **REPLACE FRONTEND**         |
| Product expansion           | Subscribe/cancel packages via org console                                  | Partial; **no upgrade/downgrade product API**                                   | **NEW** or **DEFER**                     |
| Checkout `/build`           | Marketplace continues to `/build?…`                                        | **Absent** — no `app/**/build/**/page.tsx`                                      | **NEW** or wire existing checkout        |
| Standalone single-product   | Soft/hard product gates; rail hides unentitled products                    | Partial                                                                         | **EXTEND** (host + IA)                   |
| Multi-product one org       | Tenant membership + product switcher/rail + entitlements                   | Implemented structurally                                                        | **REUSE**; **REPLACE FRONTEND**          |

UX-STREAM-001 (**FROZEN**) specified Discover → marketplace → PayFast → provision → invite → workspace and said finish public commerce **before** authenticated product UX. Streams 2–4 (QEP/PEN/PRD UX) were later **CERTIFIED**. V3 therefore inherits **two frozen tracks** plus a **new suite identity**. Owner must sequence them (decision **D2**).

---

## 3. What is genuinely reusable

Keep as V3 spine (do not invent replacements):

| Area                                              | Evidence                                                                                                        |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| BetterAuth sole AuthN                             | `packages/auth`; Owner decision IN FORCE                                                                        |
| Tenant membership + active tenant                 | `platform_tenant`, `platform_user_tenant`, `/api/v1/me/tenants`, `/api/v1/me/active-tenant`                     |
| Product-scoped RBAC                               | `packages/platform-authorization`; assignments unique per `(user, role, tenant, product_key, …)`                |
| Effective PermissionService                       | Session bridge; server authoritative                                                                            |
| Catalogue (products / packages / suites)          | `apps/web/lib/commercial/catalogue.ts`                                                                          |
| `requireProductAccess` + SoftProductGate          | Real gates; SPR-APZPRD delivered                                                                                |
| APZQEP domain SoRs Phases 1–7                     | Application, requirements, TM, execution, experience, assurance, AI proposals — **FROZEN**                      |
| APZPEN engagement / RoE / findings / cert ledger  | Separate security SoR                                                                                           |
| Shared Source Workspace                           | CERTIFIED; `source.read` / `source.write`                                                                       |
| QEP Application registry                          | `qep_application*` — quality container                                                                          |
| Plane-backed Projects + `platform_entity_mapping` | Engine SoR; platform metadata only                                                                              |
| Workbench Framework / Action / Knowledge engines  | UI-agnostic packages                                                                                            |
| Entitlement → rail/sidebar composers              | `compose-workbench-rail.ts`, `compose-qep-sidebars.ts`, `compose-pen-sidebars.ts`, `compose-apzprd-sidebars.ts` |
| Theme **mechanism**                               | CSS variables, `.dark`, `next-themes`                                                                           |
| Event manifests for billing/entitlement           | `events/platform/billing/*`, `events/platform/entitlement/*`                                                    |
| PayFast adapter + ITN verification                | Do not store raw cards                                                                                          |
| Zero Trust / tenant binding rules                 | Docs 007, 011, 013; session tenant, not client-supplied tenant                                                  |

---

## 4. What is frontend-only and replaceable

Current UI is **not** V3 visual authority. Replace look without discarding contracts:

| Surface                                               | Classification                                                                               |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Marketing landing / marketplace / pricing chrome      | **REPLACE FRONTEND**                                                                         |
| Auth layout (brand panel + form)                      | **REPLACE FRONTEND**                                                                         |
| Dense VS Code–like DesktopShell chrome                | **REPLACE FRONTEND**; keep region **behaviour**                                              |
| Operator / Org Admin / Platform Admin left-nav chrome | **REPLACE FRONTEND**; unify **DEFER** until Owner                                            |
| Product dashboards (KPI-card surfaces)                | **REPLACE FRONTEND**                                                                         |
| QEP navy sidebar / current QEP screens                | **DEFER** as QEP-internal authority; do **not** reopen Phases 1–7 to restyle under V3        |
| Token **values** (IBM Plex, `#1d4ed8`, slate)         | **REPLACE FRONTEND**; keep token **plumbing**                                                |
| `@apzhub/ui` Button/Input/Card                        | **EXTEND** / restyle                                                                         |
| Header ProductSwitcher                                | Logic **REUSE**; currently **not wired** in live `workbench-page.tsx` (rail is the switcher) | **EXTEND** |

Safest technical retention: engines, entitlement composition, session/authz, token plumbing, inspector-on-selection, command palette → Action Framework.

---

## 5. Organisation / IAM / RBAC truth

### 5.1 Access model vs code

Desired: **Organisation → Product → Module → Role → Resource Scope**

Today:

| Desired                            | Current reality                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Organisation                       | `platform_tenant` (commercial `organisationId` often aliases `tenant_id`)                                        |
| Product (APZPRD / APZQEP / APZPEN) | Commercial **suite/pillar/package** — **not** AuthZ `product_key`                                                |
| Module                             | AuthZ **`productKey`**: `projects`, `time`, `support`, `workflow`, `knowledge`, `analytics`, `qep`, `pentest`, … |
| Role                               | AuthZ product-scoped role assignment                                                                             |
| Resource scope                     | Permission-key prefixes (`projects.project:`, `qep.application:`, `source.repo:`, …)                             |

A user **can already** hold different roles in different products in AuthZ (separate assignments). Example structurally supported today: Projects Member + Time Employee + Support Agent + QEP Engineer + PEN Analyst.

The **labels** in the V3 example (Project Manager, Time User, Support Supervisor, QEP Tester, PEN Viewer) are **not** the seeded role catalogue. That is catalogue **EXTEND**, not a new IAM system.

**Do not invent a replacement IAM system.** Reuse `@apzhub/platform-authorization` + tenant membership + commercial entitlement intersection.

### 5.2 Dual SoRs (must not remain)

| Ledger                        | Path                                                               | Problem                                                         |
| ----------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Postgres subscriptions/grants | `platform_product_org_subscription`, `platform_product_user_grant` | Stream 6 durable SoR                                            |
| File product-access           | `apps/web/.data/product-access/`                                   | **`hasProductAccess` / `requireProductAccess` still read file** |
| File org members / invites    | `.data/iam-org-members/`                                           | Commerce invite path                                            |
| Identity `platform_iam_*`     | Nested org/tenant metadata                                         | Parallel “organisation” naming                                  |
| Professional tools            | Separate ledger                                                    | Intentional; must not infer from products                       |

### 5.3 Tiers

| Tier                                            | Mechanism                                           |
| ----------------------------------------------- | --------------------------------------------------- |
| Superadmin                                      | Explicit platform tier (`*`); audited; not a bypass |
| Platform Admin / finance / support / compliance | Platform console                                    |
| Org Admin                                       | Tenant-scoped                                       |
| Staff functions                                 | Metadata; **must not** replace product roles        |
| Product roles                                   | Authoritative per `product_key`                     |
| Resource scopes                                 | Permission keys; enforcement **uneven**             |

### 5.4 Invitation systems (two)

1. Commerce invite token (`/invite/[token]`) — file org-member
2. Identity invitations API — env-gated (`APZHUB_IDENTITY_ENABLED`) → 503 if off

### 5.5 Audit

APE-Audit facade exists. Org Admin audit builds with **`providers: []`**. Cross-product audit feed is **absent** as a live SoR.

### 5.6 IAM classification

| Capability                              | State                     | Classification                           |
| --------------------------------------- | ------------------------- | ---------------------------------------- |
| Tenant / Organisation SoR               | Implemented               | **REUSE**                                |
| BetterAuth                              | Implemented               | **REUSE**                                |
| Product-scoped RBAC                     | Implemented               | **REUSE / EXTEND** catalogue             |
| Per-product roles                       | Implemented               | **REUSE**                                |
| Resource scopes                         | Partial enforcement       | **EXTEND**                               |
| Teams → inherited product roles         | Schema > UI               | **EXTEND**                               |
| File ledgers as authority               | Partial / obsolete-as-SoR | **EXTEND** (retire file)                 |
| Nested IAM organisation as customer SoR | Partial                   | **DEFER** or redefine as department-only |
| ABAC / delegation                       | Absent                    | **DEFER**                                |
| Audit providers wired                   | Absent                    | **NEW** providers / **EXTEND** facade    |

---

## 6. Commercial entitlement / billing truth

### 6.1 What is real

- Catalogue: plans, packages, suites, products, modules — `catalogue.ts`
- Trials: 14 days on Individual/Business; one trial/org; convert **expires** due trials, does **not** auto-convert to paid
- Billing orchestration: invoices, payments, credits, refunds, dunning, statement — **file ledger** under `.data/commercial-billing/`
- PayFast adapter + ITN
- Org subscribe/cancel packages; home-context entitlement snapshot
- Capability entitlements (`entitlements.ts`) — in-memory + paid-invoice rehydrate; **parallel** to product-key model
- Marketing marketplace + pricing UI

### 6.2 What is not real (honesty)

| Item                                                     | Truth                                                                                                     |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Seat / licence enforcement                               | **Absent**. Admin shows licences **Not configured**. Pricing can multiply by seats; runtime does not cap. |
| Plan upgrade / downgrade                                 | **Absent**. Only subscribe/cancel/provision.                                                              |
| Partner marketplace                                      | **Deferred**                                                                                              |
| `services/{billing,catalogue,entitlements}/service.yaml` | **Manifests only** — no `/services/{id}/` trees                                                           |
| Postgres invoices / price book                           | **Absent** as SaaS SoR                                                                                    |
| Individual/Business **plans**                            | Entitle **`qep` only** in `PLAN_CATALOGUE`                                                                |
| Most APZPRD module packages                              | Catalogue **`coming_soon`**; Projects package + QEP/PEN packages **`available`**                          |
| Law client billing                                       | **Separate practice domain** — do not merge with SaaS                                                     |

### 6.3 Product access gates vs admin reads

**Critical drift:** sync gates still use the **file** product-access ledger; Platform Admin often reads **Postgres-first**. Entitlement drift is possible.

### 6.4 Commercial classification

| Area                        | State                          | Classification                                              |
| --------------------------- | ------------------------------ | ----------------------------------------------------------- |
| Catalogue                   | Implemented                    | **REUSE / EXTEND**                                          |
| Product gates               | Implemented                    | **REUSE**                                                   |
| Postgres subscription/grant | Partial (not on all hot paths) | **EXTEND** → single SoR                                     |
| Billing/PayFast logic       | Partial (file)                 | **EXTEND**; storage **REPLACE** later if Owner hardens SaaS |
| Seat/licence quotas         | Absent                         | **NEW**                                                     |
| Upgrade/downgrade           | Absent                         | **NEW** or **DEFER**                                        |
| Partner marketplace         | Deferred                       | **DEFER**                                                   |
| Law practice billing        | Separate                       | **Do not merge**                                            |

---

## 7. Domain / routing truth

| Intent                                                                 | Repo / edge                                                |
| ---------------------------------------------------------------------- | ---------------------------------------------------------- |
| Public `apzhub.com` / `apzprd.com` / `apzqep.com` / `apzpen.com`       | **Not present** in `sites.ts`, nginx, Caddy, env templates |
| Authenticated `app.apzhub.com`                                         | **Not present** — no SaaS-vs-marketing host split          |
| Coexistence `apzhub.apzportal.apzor.com`                               | **Live**                                                   |
| Brand rewrite `apzqa.` / `apzqep.` → `/qa`, `apzpentest.` → `/pentest` | **App code ready**; **edge not live**                      |
| APZPRD brand host                                                      | **None** — `/productivity` only                            |
| Product switching                                                      | **Path + entitlement on one host**, not host-per-product   |
| Middleware                                                             | Auth gate + marketing rewrite + public allowlist           |
| Signup                                                                 | Not unconditionally open                                   |
| `/build`                                                               | Linked from marketplace; **page missing**                  |

SPR-COMM-001 explicitly **deferred marketing host cutover**. No Owner decision file exists for the commercial domain set under `docs/decisions/`.

Classification: commercial domain topology = **NEW** (edge + auth origins + cookie policy) after Owner lock. App rewrite = **REUSE** if coexistence brand hosts are brought up. Host-per-product SaaS = **NEW** decision vs path-based products.

---

## 8. Current Suite / Product / Module inconsistencies

| Inconsistency                                                        | Evidence                                                                                                                                                                      |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Suite vs SKU vs AuthZ key**                                        | APZPRD is a commercial suite; AuthZ `product_key` is already the **module** (`projects`, `time`, …). There is **no** generic APZPRD role (Stream 6 **forbids** it — correct). |
| **Sell APZHUB vs sell pillars**                                      | Commercial pillars IN FORCE vs this V3 “Suite: APZHUB” instruction.                                                                                                           |
| **Plans vs packages**                                                | Self-serve plans = QEP-only; multi-product sell is **packages**.                                                                                                              |
| **Productivity suite `coming_soon`** while some packages `available` | Catalogue status mismatch.                                                                                                                                                    |
| **Documents / Law / Monitoring**                                     | Present as product keys; not in the V3 product list.                                                                                                                          |
| **QEP vs PEN naming**                                                | AuthZ `pentest`; marketing `apzpentest.`; V3 domain `apzpen.com`.                                                                                                             |
| **Application vs Project vs Engagement**                             | Three different “application” meanings (see §9).                                                                                                                              |
| **Two “organisation” models**                                        | `platform_tenant` vs `platform_iam_organization`.                                                                                                                             |
| **Engine names in ops vs customer IA**                               | Constitution forbids customer-facing engine names; coexistence host still runs Plane/Kimai/Zammad as LTS engines.                                                             |

---

## 9. Application / project SoR map across products

| Authority                  | Store                                 | What “Application” means                                         | Classification                                  |
| -------------------------- | ------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------- |
| APZQEP Application         | `qep_application*`                    | Quality container; repos/envs/targets; legacy Unbound honest     | **REUSE** (frozen)                              |
| APZQEP quality domain      | Many `qep_*`                          | Bound to `qep_application.id` or Unbound                         | **REUSE**                                       |
| APZPEN                     | `apzpen_engagement` JSONB             | **`applicationName` string**, not FK to QEP Application          | **REUSE**; optional **EXTEND** with context ref |
| APZPEN assets              | Derived from engagement scope         | Not a first-class Applications registry                          | **REUSE**; catalogue **DEFER**                  |
| APZPRD Projects            | **Plane** + `platform_entity_mapping` | Delivery project ≠ QEP Application                               | **REUSE**                                       |
| Platform org               | `platform_tenant`                     | Isolation boundary                                               | **REUSE**                                       |
| Platform Application table | **None**                              | Doc 011 “Application Settings” ≠ product Application             | —                                               |
| Shared Source              | SCM + `source.*`                      | Shared repo UX; neither QEP nor PEN owns source infra            | **REUSE**                                       |
| QXT dispatch               | `qep_quality_execution_dispatch`      | Needs `application_id`; PEN target fail-closed to engagement/RoE | **REUSE** frozen                                |

**They do not share a common Application id.** Links are compositional (bridge summaries, QXT `engagementId` on a QEP target, optional same SCM repo).

### Can V3 have a shared org-level Application?

**Yes, only as a thin platform Application Context** (identity + attach points) that products **reference**. Hard boundaries:

- Do **not** promote `qep_application` to suite-wide Application SoR.
- Do **not** merge QEP quality SoRs with PEN engagement/findings.
- Do **not** treat Plane Project as Application.
- Do **not** treat source/code as authoritative business intent.
- Do **not** create a third execution SoR (QXT freeze).
- Competing name/description/env catalogues on two tables would violate Doc 011.

Classification of a thin shared Application Context: **NEW**, Owner-gated. Making `qep_application` the hub Application: **DEFER / REJECT**.

---

## 10. New / existing Application onboarding capability map

### NEW APPLICATION

| Need                         | Backend today                                 | Classification                    |
| ---------------------------- | --------------------------------------------- | --------------------------------- |
| Create identity              | `POST /api/v1/qep/applications`               | **REUSE** (QEP-scoped)            |
| Docs / business intent       | Requirements / stories / AC (human-authored)  | **REUSE**                         |
| Source / repo                | Application repository attach + Shared Source | **REUSE** attach; Source ≠ intent |
| Environments                 | `qep_application_environment`                 | **REUSE**                         |
| Progressive quality baseline | Phases 2–6 chain + Phase 7 proposals          | **REUSE**; journey UX **NEW**     |

There is **no** org-level “bootstrap this Application across products” orchestrator.

### EXISTING APPLICATION

| Input                    | Backend                                         | Rule                                              |
| ------------------------ | ----------------------------------------------- | ------------------------------------------------- |
| Existing QEP records     | Bound or Unbound via `legacy_ref`               | Honest Unbound; **never guess**                   |
| Repo / tests / envs      | SCM + Application children + TM SoR             | Signals only                                      |
| Source-derived behaviour | Phase 7 proposals; Source only if `source.read` | **Never** authoritative because it exists in code |
| Gaps                     | Deterministic analysis + AI Ask                 | Findings/proposals, not auto Defects              |

**Gap:** dedicated NEW vs EXISTING onboarding product journeys are **NEW** UX/orchestration over **REUSE** SoRs. Not a new quality SoR. Not a Phase 8.

### Phase 7 protections that already support this (do not reopen)

- Proposal → human Accept → destination AuthZ → existing SoR
- `source.read` exclusive for AI Source content; association ≠ Source access
- AI must not write Risk/Defect/Gate/Certification
- Composer today passes **repository association metadata**, not file bodies

Classification: onboarding intelligence that needs doc↔code diff = **NEW/DEFER** under new Owner auth, still subordinate to the same frozen rules.

---

## 11. Documentation / source / AI capability map

| Desired detector                                | Today                                                                                        | Classification                                   |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Documented behaviour absent from implementation | **Not implemented**                                                                          | **DEFER** / **NEW** (not Phase 7 reopen)         |
| Implemented behaviour absent from docs          | **Not implemented**                                                                          | **DEFER** / **NEW**                              |
| Stale / contradictory documentation             | **Not implemented**                                                                          | **DEFER** / **NEW**                              |
| Missing requirements / AC / test coverage       | **Partial** — QEP SoR gaps (`ac_without_verification`, `never_executed`, `missing_trace`, …) | **REUSE** facts                                  |
| Inventory of automated/manual tests             | QEP Test Case / execution SoR, **not** repo test discovery                                   | **REUSE** TM; repo scan **DEFER**                |
| Doc gaps requiring human input                  | Ask AI + analysis → proposals                                                                | **REUSE** path                                   |
| Knowledge as QEP/AI context SoR                 | **Forbidden** by Phase 7 lock                                                                | **DEFER**                                        |
| Embeddings / RAG / Finding SoR / Chat SoR       | Explicitly out                                                                               | **DEFER**                                        |
| Bounded Evidence extract for AI                 | Documented residual; **not implemented**                                                     | **DEFER** (do not reopen P7 to finish)           |
| `openDefects` in composer                       | Hard-coded `0`                                                                               | Honesty gap; **EXTEND** only with new Owner auth |

APZ Knowledge = organisational **memory**, not QEP documentation SoR.

---

## 12. APZQEP / APZPEN shared-context opportunities and boundaries

| Shared (desirable)                                        | Not shared (hard)                          |
| --------------------------------------------------------- | ------------------------------------------ |
| Organisation / tenant / identity                          | Engagement, RoE, findings, PEN cert ledger |
| Optional thin Application **context id**                  | QEP requirements / tests / evidence        |
| Shared Source Workspace overlays                          | `qep_application` tables as PEN SoR        |
| Bridge **read** summaries                                 | Merged quality/security SoR                |
| Same onboarding questions (what is the app? repos? envs?) | Same domain writes                         |
| QXT fail-closed PEN dispatch                              | Scanners flipping QEP certification GO     |

QEP asks whether software **behaves as intended**.  
PEN asks whether it is **securely designed/exposed/configured** and what security verification is required.

Parity path: same context onboarding UX → create/bind PEN engagement **and** (if entitled) QEP Application — **without** PEN reading QEP as its Application authority.

QXT v1 remains **CLOSED · ACCEPTED · FROZEN**. Newman `6-alpine` / APZPEN `version_unknown` remain accepted engineering debt. Do not reopen QXT-001–026.

---

## 13. Current frontend / design-system truth

| Item                         | Truth                                                                            |
| ---------------------------- | -------------------------------------------------------------------------------- |
| Visual authority for V3      | **None of the current UI**                                                       |
| QEP-internal presentation    | APZQEP redesign Phases 1–7 **FROZEN** — do not restyle by reopening phases       |
| Shared shell spec            | UX-STREAM-005 **FROZEN**; Phase G certified **behaviour**; visual unify deferred |
| Commercial workbench remodel | SPR-UX-001 **PARKED**                                                            |
| Tokens                       | CSS variables + light/dark; values are slate/blue IBM Plex — not V3 brand        |
| `@apzhub/ui`                 | Small primitive set; **not** a full shadcn kit; **no shared DataTable** export   |
| Responsive                   | Desktop panes vs mobile header + bottom slot (QEP breakpoint 1024)               |
| Product switching            | Entitlement rail; header ProductSwitcher **not mounted** on live workbench page  |
| Org switching                | `TenantSwitcher` — often truncated **tenant IDs**, not friendly names            |
| Dual shell                   | Desktop vs Operator vs admin consoles                                            |

V3 target (clean · calm · fast · spacious · obvious hierarchy · progressive disclosure) **conflicts** with current dense IDE chrome. Keep progressive **regions**; discard density as brand.

---

## 14. Performance findings and measured baseline

Measurements against `https://apzhub.apzportal.apzor.com` on 2026-08-22 (single curl, TLS, no browser cache). This is a **baseline**, not a lab profile.

| URL                                 | HTTP | TTFB                        | Total  | Size         |
| ----------------------------------- | ---- | --------------------------- | ------ | ------------ |
| `/` landing                         | 200  | **0.19s**                   | 0.19s  | 41.7 KB HTML |
| `/login`                            | 200  | **0.11s**                   | 0.11s  | 30.7 KB HTML |
| `/marketplace`                      | 200  | **15.41s**                  | 15.41s | 37.2 KB HTML |
| `/pricing`                          | —    | **timed out 30s** (0 bytes) | 30s    | 0            |
| `/api/health`                       | 200  | **0.50s**                   | 0.50s  | 2.2 KB       |
| `/workspace/home` (unauthenticated) | 307  | 0.45s                       | 0.45s  | redirect     |

**Authenticated workbench (prior operational session on this host, `next dev`):**

| Event                               | Observation                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| First `GET /api/auth/get-session`   | **~3.6–49s** on cold compile                                                                |
| First `GET /workspace/home`         | **~10.8s** (compile + application)                                                          |
| First `GET /api/v1/me/home-context` | **500 then ~1.1–1.4s**; subsequent **~0.35s** with `staleTime: 30_000`                      |
| Demo persona seed (historical)      | Re-hash / authz seed on hot path — **mitigated in process**, still a first-hit cost if cold |

### Likely contributors (evidence-based, not speculation)

| Contributor                                           | Evidence                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Server rendering of catalogue-heavy public pages      | Marketplace **15s TTFB**; pricing timeout                                             |
| `next dev` compile on first authenticated routes      | Multi-second get-session / workspace                                                  |
| Shell composition + entitlement + source capabilities | Workbench fetches `home-context` and `source/capabilities` on mount                   |
| Authz seed / dual ledger reads                        | Historical home-context 500 + 6–12s before seed skip                                  |
| Runtime bootstrap                                     | `/api/health` now healthy (`platformReady`, registryCount 426) but still ~0.5s public |
| Dense always-mounted workbench chrome                 | Multiple shell families; inspector/rail/status                                        |
| Serial API after login                                | home-context, tenants, my-work, preferences, source capabilities observed in logs     |

Public HTML is **not** huge (~30–42 KB). The pain is **time-to-first-byte** and **authenticated composition**, not landing payload size.

Classification: measure and fix public catalogue SSR = **EXTEND** (performance, not a new product). Workbench perceived slowness = **EXTEND** (caching, single SoR, fewer serial gates) + **REPLACE FRONTEND** (less chrome). Do not treat “rewrite everything” as the first performance move.

---

## 15. Security / tenant-isolation constraints V3 must preserve

1. BetterAuth session + `active_tenant_id` / membership — **never** trust client-supplied tenant for isolation.
2. Membership validation before acting in a tenant.
3. AuthZ `tenant_mismatch` when assignment tenant ≠ context.
4. Product entitlement **and** permission — both gates (`SAAS-COMMERCIAL-MODEL`).
5. Adapter + request-context `tenant_id` filters on product data.
6. PostgreSQL RLS where already applied (Law, QEP Application, IAM metadata, Phase 7 AI, APZPEN); AuthZ tables today are **application-layer isolation** — future hardening, not a bypass.
7. Org Admin: session tenant only.
8. Superadmin is an explicit audited tier, not a silent bypass.
9. Secrets: credential **refs** only; never raw secrets in Application/env/target SoRs.
10. `source.read` exclusive for AI Source content; Application↔repo association does **not** grant Source.
11. Engines never SoR for identity/roles; mask engine branding from standard users.
12. Professional tools never inferred from product grants.
13. APZPEN fail-closed: missing RoE / PEN authority / engagement / scope must never become Passed or silent CI fallback.
14. QXT: no third customer Execution SoR; quality result ≠ infrastructure completed.

---

## 16. Genuine gaps

1. Commercial V3 domain set and `app.apzhub.com` split — **not wired**.
2. Dual entitlement SoR (file vs Postgres) on hot gates.
3. Dual organisation models and dual invitation systems.
4. Seat/licence enforcement absent.
5. No plan upgrade/downgrade product.
6. `/build` checkout continuation missing.
7. Signup not self-serve unless flags.
8. No org-level Application Context SoR (and must not steal `qep_application`).
9. No NEW/EXISTING Application onboarding orchestrator.
10. Doc↔code alignment detectors absent.
11. PEN `applicationName` string only.
12. Empty audit providers in Org Admin.
13. Role catalogue thinner than V3 labels.
14. Product → Module nesting not explicit in AuthZ (module **is** `product_key`).
15. Header product switcher unwired; org switcher shows IDs.
16. Public marketplace/pricing latency unacceptable on measured host.
17. Dense workbench UI vs V3 calm SaaS target.
18. Documents/Law/Monitoring vs three-product V3 list unresolved.
19. Strategy “do not sell APZHUB” vs V3 “Suite: APZHUB”.
20. Single-product standalone experience still shares Hub shell complexity (Home first, then product rail).

---

## 17. Genuine Owner decisions required before V3 design

| ID      | Decision                                                                                                                              | Why it blocks design                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **D1**  | Commercial identity: customers buy **pillars** (IN FORCE) vs **APZHUB Suite** with `apzhub.com` / `app.apzhub.com`.                   | Naming, IA, pricing pages, SEO, cookies. |
| **D2**  | Sequence: finish Stream 1 public commerce vs V3 shell vs frozen QEP/PEN/PRD UX.                                                       | Avoid fighting certified streams.        |
| **D3**  | Host model: one authenticated host + product switcher **or** host-per-product (`apzqep.com` vs `app.apzhub.com/qep`).                 | Routing, BetterAuth origins, cookies.    |
| **D4**  | Organisation = `platform_tenant` only? Nested IAM org = departments only?                                                             | Admin IA and APIs.                       |
| **D5**  | AuthZ hierarchy: keep **product_key = module**; APZPRD remains suite/package — **or** introduce Product→Module nesting.               | Role assignment UX.                      |
| **D6**  | Authoritative product set: keep Documents / Law / Monitoring in V3 or fold.                                                           | Catalogue and rail.                      |
| **D7**  | Thin platform Application Context: yes/no; 1:1 bind to `qep_application` later or never.                                              | Onboarding and PEN parity.               |
| **D8**  | Retire file product-access / org-member ledgers by date; hot path Postgres-only.                                                      | Entitlement truth.                       |
| **D9**  | Single invitation SoR (commerce vs Identity).                                                                                         | Signup/onboarding.                       |
| **D10** | Expand product-role catalogue to V3 names (without an APZPRD mega-role).                                                              | RBAC UX.                                 |
| **D11** | Who assigns product roles: Platform Admin only vs Org Admin.                                                                          | Admin surfaces.                          |
| **D12** | Seat/licence enforcement in V1 of V3 or later.                                                                                        | Pricing honesty.                         |
| **D13** | Upgrade/downgrade as a product or stay subscribe/cancel.                                                                              | Billing UX.                              |
| **D14** | Self-serve registration default-on for commercial domains.                                                                            | Journey.                                 |
| **D15** | Doc↔code AI: new Owner-authorised programme, still proposal-only — **or** DEFER.                                                      | Must not reopen Phase 7.                 |
| **D16** | Dual-shell visual unify now vs keep Operator/Admin separate.                                                                          | Design system scope.                     |
| **D17** | QEP/PEN daily UX: leave frozen screens behind a new shell **or** schedule a later presentation pass **without** reopening Phases 1–7. | “Replace frontend” vs freeze.            |
| **D18** | Audit SoR wired before GA.                                                                                                            | Trust / compliance.                      |
| **D19** | Resource-scope GA-blocking set for Projects / QEP / PEN / Source.                                                                     | Least privilege.                         |
| **D20** | Professional tools remain separate forever vs later Postgres entitlements.                                                            | Isolation rule.                          |

---

## 18. Classification summary (major capabilities)

| Capability                                       | Classification                                    |
| ------------------------------------------------ | ------------------------------------------------- |
| BetterAuth                                       | **REUSE**                                         |
| Tenant / Organisation membership                 | **REUSE**                                         |
| Product-scoped RBAC + PermissionService          | **REUSE / EXTEND** catalogue                      |
| Commercial catalogue                             | **REUSE / EXTEND**                                |
| Product access gates                             | **REUSE**; **EXTEND** to Postgres-only            |
| Billing/PayFast orchestration                    | **EXTEND** (logic); storage later                 |
| Seat/licence enforcement                         | **NEW**                                           |
| Plan upgrade/downgrade                           | **NEW** or **DEFER**                              |
| Partner marketplace                              | **DEFER**                                         |
| Commercial domain topology                       | **NEW** after D1/D3                               |
| Marketing multi-site rewrite                     | **REUSE** (app); edge **NEW**                     |
| Public marketing / pricing UI                    | **REPLACE FRONTEND**                              |
| Authenticated shell chrome                       | **REPLACE FRONTEND**; region behaviour **EXTEND** |
| Workbench Framework / Action / Knowledge engines | **REUSE**                                         |
| Entitlement → navigation composers               | **REUSE**                                         |
| Design token plumbing                            | **EXTEND**; values **REPLACE FRONTEND**           |
| Shared DataTable / form kit                      | **NEW**                                           |
| APZQEP Phases 1–7 domain + UI authority          | **REUSE** frozen; do not reopen                   |
| APZQEP Application registry                      | **REUSE**                                         |
| Phase 7 AI proposals / Source fail-closed        | **REUSE**                                         |
| Doc↔code detectors                               | **DEFER** / **NEW** (not P7)                      |
| Shared Source Workspace                          | **REUSE**                                         |
| APZPEN engagement/findings                       | **REUSE**                                         |
| PEN application context ref                      | **EXTEND** optional                               |
| QXT v1                                           | **REUSE** frozen; do not reopen                   |
| Plane Projects + entity mapping                  | **REUSE**                                         |
| Thin org Application Context                     | **NEW** (Owner D7)                                |
| NEW/EXISTING onboarding journeys                 | **NEW** UX; **REUSE** SoRs                        |
| File IAM/commercial ledgers as SoR               | **EXTEND** (retire)                               |
| Org Admin writes / teams                         | **EXTEND**                                        |
| Audit providers                                  | **NEW** / **EXTEND**                              |
| Standalone single-product host/IA                | **EXTEND** after D3                               |
| QEP/PEN/PRD daily visual remodel                 | **DEFER** unless D17 authorises presentation-only |

---

## 19. What this analysis deliberately did not do

- Did not implement or modify application code.
- Did not create schemas, migrations, routes, components, or seed data.
- Did not redesign APZQEP.
- Did not create visual mocks.
- Did not create an implementation inventory or sprint backlog.
- Did not reopen APZQEP Phases 1–7.
- Did not reopen APZ Quality Execution Toolchain v1.
- Did not treat current frontend as V3 design authority.

---

## 20. STOP FOR OWNER REVIEW

V3 can be a commercial multi-product SaaS **without throwing away the domain**. The reusable spine is IAM + entitlements + frozen QEP/PEN/PRD SoRs + Shared Source + catalogue. The replaceable surface is almost all current chrome. The blocking issues are **identity of the suite**, **host topology**, **dual commercial SoRs**, **Application context vs competing SoRs**, and **public-page latency**.

No V3 implementation should start until Owner records decisions **D1–D20** (or an explicit subset) in `docs/decisions/`.
