# APZQEP — Minimum Application Baseline Foundation

| Field                | Value                                                                                                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status               | **ACCEPTED · LOCKED** (plan). Foundation implementation **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                        |
| Implementation       | **AB-FND-01–04 CLOSED · ACCEPTED · FROZEN**. Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN** — [closure](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md). Live Postgres: [certification item](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md) |
| Date                 | 2026-08-23                                                                                                                                                                                                                                                               |
| Scope                | **AB-01 minimum authority infrastructure + AB-02.1 Documentation Item / Set**                                                                                                                                                                                            |
| Not in scope         | AB-02.2 ingest · AB-02.3 extraction · AB-03–07 · QEP-UX-02 · Overview UI                                                                                                                                                                                                 |
| AB-01                | [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                            |
| AB-02                | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                          |
| Application identity | `packages/qep-applications` + `services/qep/services/qep-application/service.yaml` — **do not replace**                                                                                                                                                                  |
| Requirement Baseline | `rbl_…` — **do not rename or reuse as this SoR**                                                                                                                                                                                                                         |
| QXT                  | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                           |
| Wave 5               | **NOT STARTED**                                                                                                                                                                                                                                                          |

This plan is **ACCEPTED · LOCKED** as the historical implementation sequence. Owner accepted decisions **1–6 as recommended** on 2026-08-23. AB-FND-01–04 are **CLOSED · ACCEPTED · FROZEN**. The Minimum Application Baseline Foundation is **COMPLETE · ACCEPTED · CLOSED · FROZEN**. This plan does not authorise AB-02.2 implementation, AB-02.3, AB-03, or UI.

---

```text
QEP-UX-01: ACCEPTED · FROZEN

QEP-AB-01 DOMAIN MODEL: ACCEPTED · FROZEN
QEP-AB-02 DOMAIN MODEL: ACCEPTED · FROZEN

MINIMUM BASELINE FOUNDATION PLAN:
ACCEPTED · LOCKED

qep-application-baseline:
AUTHORITATIVE PLATFORM SERVICE BOUNDARY · LOCKED

AB-FND-01:
CLOSED · ACCEPTED · FROZEN

AB-FND-02:
CLOSED · ACCEPTED · FROZEN

AB-FND-03:
CLOSED · ACCEPTED · FROZEN

AB-FND-04:
CLOSED · ACCEPTED · FROZEN

MINIMUM APPLICATION BASELINE FOUNDATION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.2 DOMAIN DESIGN:
ACCEPTED · FROZEN

AB-02.2-A:
CLOSED · ACCEPTED · FROZEN

AB-02.2-B:
CLOSED · ACCEPTED · FROZEN

AB-02.2-C:
CLOSED · ACCEPTED · FROZEN

AB-02.2-D:
CLOSED · ACCEPTED · FROZEN

AB-02.2 GOVERNED DOCUMENT ACQUISITION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.3 DOMAIN MODEL:
ACCEPTED · FROZEN

AB-02.3 IMPLEMENTATION:
NOT STARTED

AB-03–07: NOT STARTED
QEP-UX-02–09: NOT STARTED

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED
```

---

## 1. Architectural fit (how this sits in APZHUB)

Frozen chain:

```text
Application (identity SoR — EXISTS)
    → Application Baseline version (MISSING)
        → Documentation Set (MISSING)
            → Documentation Items (MISSING)
                → locators (platform_document | external_reference | source_discovered)
```

| Layer                | Today                                                         | Foundation treatment                                                                                                   |
| -------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Presentation         | APZQEP workspace chrome (UX-01 frozen). No Baseline UI        | **No Overview. No ingest UI. No AB-07 review UI.** Optional later: read APIs only                                      |
| Module               | `qep-portfolio` / Applications destinations                   | Do **not** hardcode a new heading. Do not steal Documents workbench                                                    |
| Platform Service     | `qep-application` = **identity** (`@apzhub/qep-applications`) | **New** service `qep-application-baseline` — authority aggregate. Do not stuff Baseline into Application identity rows |
| Integration          | Documents ContentService / SCM                                | **Do not call ingest or clone.** Locators may _name_ `platform_document` ids that already exist                        |
| Persistence          | Postgres `qep_application*` (0147/0148)                       | **New** `qep_application_baseline*` tables + RLS. Do not add Baseline columns onto `qep_application`                   |
| Documents            | `@apzhub/document-contracts` metadata + versions + SHA-256    | **Reuse by reference.** Do not duplicate blob/version/checksum machinery                                               |
| Evidence             | `qep-evidence`                                                | **Out.** Proof SoR. Reuse hash/provenance _patterns_ only                                                              |
| Requirement Baseline | `qep_requirement_baseline`, id `rbl_`                         | **Different object.** Learn lock/pin/integrity patterns; do not merge                                                  |

**027 / 009:** `service.yaml` before code. Modules present; services own validation, AuthZ, audit, events. No UI business logic. No module → Documents storage provider.

**011:** one SoR per datum. Application identity stays in `qep-applications`. Baseline authority is a **new** SoR. Document _bytes_ stay in Platform Documents when captured later (AB-02.2). Baseline stores **pins and meaning**, not bodies.

**029:** events past-tense, envelope with correlation/causation ids, at-least-once + idempotent subscribers.

---

## 2. Together or separate?

**Implement AB-01 minimum and AB-02.1 together, in one Platform Service, as sequenced foundation slices.**

Reason from the frozen models: a Documentation Set is defined as the collection **relied upon by an Application Baseline version**. Shipping Baseline without Set (or Set without Baseline version identity) creates two incomplete SoRs and a circular dependency.

Do **not** implement them as two independently releasable products. Do **not** open AB-02.2 to “finish” the pair.

Internal sequence (derived from how Application identity actually shipped: contracts → drizzle+RLS → service → HTTP):

| Slice         | Name                                                            | Outcome                        |
| ------------- | --------------------------------------------------------------- | ------------------------------ |
| **AB-FND-01** | Contracts + domain types + `service.yaml`                       | **CLOSED · ACCEPTED · FROZEN** |
| **AB-FND-02** | Persistence + RLS + repositories                                | **CLOSED · ACCEPTED · FROZEN** |
| **AB-FND-03** | Platform Service operations + AuthZ + audit events + invariants | **CLOSED · ACCEPTED · FROZEN** |
| **AB-FND-04** | HTTP/API wiring + certification evidence (**no UI**)            | **CLOSED · ACCEPTED · FROZEN** |

---

## 3. Implementation inventory (the sixteen questions)

### 3.1 Platform Service ownership

**New** Platform Service:

- id: `qep-application-baseline`
- path: `services/qep/services/qep-application-baseline/service.yaml`
- contract/implementation package: `@apzhub/qep-application-baseline` under `packages/qep-application-baseline/`
- runtime compose: same pattern as `apps/web/lib/qep/application-runtime.ts` (gateway → package service → postgres/memory)

**Do not** extend `qep-application` identity service with authority semantics. `description` on `QepApplication` remains unaccepted free text (AB-01).

**Do not** create a Documents-side “QEP documentation product.”

### 3.2 Contracts / types required

In `@apzhub/qep-application-baseline` (new). Do not overload `@apzhub/qep-applications` or `@apzhub/document-contracts` enums.

| Type                    | Notes                                                                                                                                                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Facet id                | `intent \| documentation \| source_context \| environments \| quality_context`                                                                                                                                              |
| Authority state         | `missing \| known \| provisional \| accepted`                                                                                                                                                                               |
| Condition               | `complete \| partial \| fragmented \| outdated \| conflicting \| absent` — **independent** of authority                                                                                                                     |
| Provenance              | `USER-PROVIDED \| IMPORTED \| OBSERVED \| INFERRED \| AI-PROPOSED \| HUMAN-ACCEPTED`                                                                                                                                        |
| Baseline version status | `draft \| current \| accepted \| superseded` — domain meanings from AB-01 §7. `reused` is a **relationship/event**, not a fourth row status (AB-07)                                                                         |
| Locator (discriminated) | `platform_document` (`documentId` + pinned `versionId` + hash if known); `external_reference` (system, key/URI, revision, integrity/context); `source_discovered` (scm repository id, path, commit/revision, hash if known) |
| Documentation kind      | extensible string catalogue (seed list from AB-02 F9; not a closed DB enum that requires migration per kind)                                                                                                                |
| Item authority          | item-level association state, distinct from Set facet and from condition                                                                                                                                                    |
| Conflict record         | two Item ids + assessment + provenance — **not** a merged AI document                                                                                                                                                       |
| Pin                     | locator + revision identity + integrity algorithm/hex where known + pinnedAt                                                                                                                                                |

Id prefixes (avoid `rbl_`): propose `abl_` (baseline version), `ads_` (documentation set), `adi_` (documentation item). Confirm at AB-FND-01; do not collide with Application ids.

### 3.3 Persistence / schema required (conceptual — SQL in AB-FND-02)

Do **not** decide final column lists here beyond what the frozen model requires.

| Table (proposed)                   | SoR role                                                                                                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qep_application_baseline_version` | One version of Baseline for one Application. Status, current flag, created/accepted/superseded timestamps, actor ids. Tenant + application FK                          |
| `qep_application_baseline_facet`   | Five rows (or equivalent) per version: facet, authority state, provenance, optional intent text ref, optional env/repo/quality object **references** (ids, not copies) |
| `qep_documentation_set`            | One Set per Baseline version. Set-level condition (nullable). Authority of Documentation facet lives on the facet row; Set is membership                               |
| `qep_documentation_item`           | Meaning layer. Application id, kind, claims, provenance, item authority, source/origin, locator jsonb, pin fields                                                      |
| `qep_documentation_set_member`     | **Pinned** membership: set id, item id, frozen locator+revision+hash snapshot. This is the historical reproducibility row                                              |
| `qep_documentation_item_relation`  | current/supersedes between items in the **live catalogue** (does not rewrite frozen membership snapshots)                                                              |
| `qep_documentation_conflict`       | Visible conflict between two items; provenance; not a resolution SoR                                                                                                   |
| `qep_application_baseline_audit`   | Append-only command audit (or reuse platform audit port — decide in AB-FND-03; do not skip)                                                                            |

**Not tables:** blob store; copied document bodies; completeness scores; health traffic-lights; Requirement Baseline.

Environment/source/quality facets **reference** existing `qep_application_environment`, `qep_application_repository`, and quality-engine ids. They do not duplicate those engines.

### 3.4 Migrations required

Follow existing pair pattern (`0147` SoR + `0148` RLS). Next numbers after current `0160_*`.

- `NNNN_apz_qep_application_baseline_sor.sql`
- `NNNN+1_apz_qep_application_baseline_rls.sql`

Tenant RLS on every new table (same as Application/Documents). `tenant_id` from request context, not client body (013).

Export from `packages/config/src/db/` into `schema.ts` as a **new** schema module — do not append Baseline columns to `qep-applications-schema.ts`.

### 3.5 Service operations required (minimum)

| Operation                                                                       | Allowed now                                                                                        | Forbidden now                                      |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `createDraftVersion(applicationId)`                                             | Yes — empty/missing facets                                                                         | Auto-accept                                        |
| `getVersion` / `listVersions`                                                   | Yes                                                                                                | Rewrite history                                    |
| `supersedeDraft` (replace draft contents)                                       | Yes while status is `draft`                                                                        | Mutate `accepted` membership pins                  |
| `setFacetAuthority`                                                             | `missing \| known \| provisional` only via this op                                                 | Setting `accepted` except via human accept command |
| `setFacetCondition`                                                             | Documentation (and later others) condition **separately**                                          | Mapping condition → authority                      |
| `putIntentStatement`                                                            | Store text as known/provisional; never silently from `QepApplication.description`                  | AI accept                                          |
| `associateEnvironmentRefs` / `associateRepositoryRefs` / `associateQualityRefs` | References only                                                                                    | Copying engine rows; production policy (AB-06)     |
| `createItem` / `updateItemMeaning`                                              | Locator types recorded, content not fetched                                                        | Ingest bytes (AB-02.2); SCM fetch (AB-04)          |
| `addItemToSet` / `removeItemFromDraftSet`                                       | Draft only                                                                                         | Editing pins on accepted versions                  |
| `recordConflict`                                                                | Yes                                                                                                | Silent merge                                       |
| `recordHumanAcceptance`                                                         | Yes — **domain command**, human actor required, provenance preserved                               | UI ceremony (AB-07); AI caller                     |
| `supersedeAcceptedVersion`                                                      | Yes — create successor draft from pins; mark previous `superseded`; keep old Set members immutable | Reuse onboarding UX (AB-07)                        |
| `readAcceptedSnapshot`                                                          | Yes — reconstruct what a version relied upon                                                       | Live-follow Documents `currentVersionId`           |

No long-running extract/ingest jobs (012).

### 3.6 Permissions / AuthZ required

Do **not** use `document.admin` or `qep.portfolio.operate` as Baseline accept.

Propose (catalogue in AB-FND-01, enforced AB-FND-03):

| Permission            | Use                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------ |
| `qep.baseline.read`   | Get/list versions, Sets, Items, snapshots                                            |
| `qep.baseline.draft`  | Create draft, associate items/refs, set known/provisional, record condition/conflict |
| `qep.baseline.accept` | `recordHumanAcceptance` only. Human. Audited. Superadmin is not a bypass (007/013)   |

Map operations in `packages/platform-authorization` the same way as other QEP ops (`qep.applications.get`, etc.). Fail closed. Tenant isolation tests mandatory.

AI identities must not hold `qep.baseline.accept`. Domain guard: reject `accepted` if actor is AI or provenance would be `AI-PROPOSED` without a distinct human accept event (same class as `qep-ai` `guards.ts` certification forbid).

### 3.7 Audit events required

New `events/qep/…/event.yaml` (029) — past tense, payload reserved if needed, **publish from the service**:

| Event                                     | When                                              |
| ----------------------------------------- | ------------------------------------------------- |
| `qep.application_baseline.draft_created`  | Draft version created                             |
| `qep.application_baseline.facet_recorded` | Facet authority or condition changed (not accept) |
| `qep.documentation_item.associated`       | Item created/associated                           |
| `qep.documentation_set.membership_pinned` | Member added to a Set (draft)                     |
| `qep.documentation_conflict.recorded`     | Conflict recorded                                 |
| `qep.application_baseline.human_accepted` | Human accept command                              |
| `qep.application_baseline.superseded`     | Previous accepted version superseded              |

Correlate with request correlation id (010). Do not put document bodies or secrets in payloads.

### 3.8 Application relationships

- Every Baseline version `application_id` → `qep_application.id` (same tenant).
- Deleting/archiving an Application: **fail closed** or retain Baseline history (prefer retain; do not cascade-destroy accepted snapshots). Exact archive rule in AB-FND-03 tests.
- Do not store Baseline on the Application row.

### 3.9 Baseline version / supersession representation

Enough SoR for history **now**:

- At most one `current` accepted version per Application.
- `draft` is not current authority.
- `accepted` version’s Set membership rows are **immutable**.
- `superseded` versions remain readable.
- Creating a successor copies **pins** into a new draft Set (references, not bodies). That is SoR supersession, not AB-07 reuse UX.

`reused` (returning release) is **not** implemented as a wizard. The successor-draft-from-pins operation is the hook AB-07 will later wrap.

### 3.10 Documentation Item / Set relationships

```text
Baseline version 1 — 1 Documentation Set
Set 1 — * pinned members
Member → Item + frozen locator snapshot
Item → Application (live meaning)
Item relations (supersedes) do not mutate frozen members
```

Accepted snapshot query: members of the Set at that version, using **member snapshot** columns, not live Item locator.

### 3.11 Locator representation and historical pinning

Store locator as a typed discriminated structure (jsonb + generated kind column for indexes).

Pin on membership: clone of locator + `integrity_algorithm` / `integrity_hex` when known + `pinned_at`.

`platform_document`: pin `documentId` + `versionId`. Do **not** trust Documents `currentVersionId` (known PARTIAL in AB-02 recon).

`external_reference` / `source_discovered`: representable **without** fetching. Empty integrity is allowed; snapshot-vs-reference capture is **AB-02.2 / AB-04**, not this foundation.

### 3.12 Provenance representation

Column per facet, item, conflict, and accept event. Vocabulary frozen. HUMAN-ACCEPTED is an **additional** record, not an overwrite of USER-PROVIDED / IMPORTED / OBSERVED / INFERRED / AI-PROPOSED.

Do not migrate Evidence or Definition enums.

### 3.13 Condition versus authority representation

**Separate columns.** No check constraint that maps `partial` → `provisional`.

Tests must include: Set **accepted** + condition **partial**; Set **provisional** + condition **complete**.

Archive/exclude incompleteness is condition only (AB-02 §7 freeze correction).

### 3.14 Conflict representation

First-class `qep_documentation_conflict`. Both items remain. AI must not collapse them. Acceptance of a Set **may** include unresolved conflicts; they remain visible (scoped authority).

### 3.15 What Platform Documents can be reused

| Reuse                                     | How                                                                                                                                                                                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `documentId` / `DocumentVersion` identity | `platform_document` locator                                                                                                                                                                                                                    |
| SHA-256 checksum on a version             | Copy **hex** into pin when the caller already has it from Documents metadata APIs — **no** ContentService store in this foundation                                                                                                             |
| Tenant + permission model                 | Parallel, not shared accept                                                                                                                                                                                                                    |
| HTTP `GET /api/v1/documents/:id`          | Optional read to _validate_ an id exists when associating (if cheap and authorised). If Documents is unavailable, store the locator anyway and mark item **provisional** / provenance OBSERVED — do not block Baseline SoR on Documents uptime |
| `relateDocument`                          | Optional later; QEP membership is the authority. Do not require Documents relationship for a valid Item                                                                                                                                        |
| ContentService.storeContent               | **AB-02.2**, not now                                                                                                                                                                                                                           |
| Consumer enum `qep` / `application`       | Optional EXTEND in Documents later; not a foundation blocker                                                                                                                                                                                   |

### 3.16 Tests and certification evidence required

| Layer        | Evidence                                                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain/unit  | Facet states; condition ≠ authority; AI cannot accept; pins immutable after accept; locator kinds without fetch; conflict not merged; Application description not auto-intent; `rbl_` object remains distinct |
| Persistence  | RLS tenant isolation; FK to application; accepted membership update rejected                                                                                                                                  |
| AuthZ        | read vs draft vs accept; missing permission fail-closed                                                                                                                                                       |
| API contract | envelope, correlation id, typed errors, no backend leakage (010)                                                                                                                                              |
| Events       | published on accept/supersede/associate (or recorded if bus publish still deferred — then audit row is mandatory)                                                                                             |
| Playwright   | **None required** for Overview/ingest. Optional API-level Playwright only if that is the existing QEP certification style for SoR slices — prefer HTTP contract tests over UI                                 |
| Docs         | This plan + service.yaml + event.yaml + schema comments. No Visual 01 body                                                                                                                                    |

Do **not** require a DMS test estate or QXT.

---

## 4. AB-07 boundary (explicit)

| Now (foundation SoR)                                    | Not now (AB-07 ceremony)                              |
| ------------------------------------------------------- | ----------------------------------------------------- |
| Version rows: draft / accepted / superseded / current   | Review workspace, diff UI, approval inbox             |
| Immutable membership pins                               | “Reuse on returning release” product journey          |
| `recordHumanAcceptance` command + `qep.baseline.accept` | Notifications, attention, Overview “accepted” theatre |
| Successor draft cloned from pins                        | Wizard that skips onboarding                          |
| Tests that a human actor can accept                     | Playwright click-through accept                       |

If a later implementer adds a screen that _is_ the accept journey, that is AB-07 scope creep — reject it from these slices.

---

## 5. Critical invariants (must be tests, not comments)

- Condition ≠ authority
- Discovery ≠ acceptance (`source_discovered` locator does not set `accepted`)
- Ingest ≠ acceptance (no ingest here; still: createItem ≠ accepted)
- AI proposal ≠ acceptance
- Acceptance ≠ completeness
- Human authority does not erase provenance
- No AI process may set `accepted`
- No completeness % or health scores
- Accepted Set history does not live-follow later Document edits
- Requirement Baseline (`rbl_`) is a different aggregate

---

## 6. Named slices

### AB-FND-01 — Contracts + SoR types + manifest

**IN:** Frozen AB-01/AB-02; package scaffold `@apzhub/qep-application-baseline`; `service.yaml`; TypeScript types; permission catalogue entries; event.yaml stubs; id prefix decision; locator union; no Postgres.

**OUT:** Runtime writes; HTTP; UI; Documents consumer enum change; ingest.

**Dependencies:** AB-01/AB-02 frozen. `qep-applications` types for Application id only.

**Tests:** type/guard unit tests (locator exhaustiveness; condition not assignable to authority).

**Evidence:** package + `service.yaml` + event stubs + this plan unchanged.

### AB-FND-02 — Persistence + RLS + repositories

**IN:** Drizzle schema module; SQL + RLS migrations; in-memory + postgres repositories; pin immutability at SQL/repo layer where practical.

**OUT:** Business accept policy (can persist rows for tests); HTTP; UI.

**Dependencies:** AB-FND-01. Existing drizzle numbering / RLS patterns (`0148` Application RLS).

**Tests:** repository tests; tenant RLS; cannot update membership of accepted set.

**Evidence:** migrations applied in test; schema exported from `packages/config`.

### AB-FND-03 — Platform Service + AuthZ + audit + invariants

**IN:** Application Baseline service; all §3.5 operations; permission maps; audit; event publish-or-record; AI accept guard; description-not-intent; scoped-authority helpers (overall position bit = accepted version **and** intent accepted — no Overview).

**OUT:** UI; ingest; AB-07 screens; QXT; production dispatch.

**Dependencies:** AB-FND-02. `qep-ai` guards **extended** only if an accept path could be called from AI — otherwise a Baseline-local forbid is enough; do not weaken existing certification forbids.

**Tests:** full invariant suite; AuthZ matrix; accept requires `qep.baseline.accept` + human actor.

**Evidence:** unit/application tests green; permission catalogue live.

### AB-FND-04 — HTTP/API integration + certification

**IN:** `/api/v1/qep/applications/{id}/baselines…` (child of Application, not a seventh IA heading). Request pipeline: auth, authz, validation, audit, correlation id, envelope. Read snapshot endpoint for historical reproducibility.

**OUT:** Overview cards; ingest upload; Documents binary; Playwright IA changes; command palette.

**Dependencies:** AB-FND-03. Existing `qep-applications` HTTP style (`apps/web/lib/api/v1/handlers/qep-applications.ts`).

**Tests:** API contract tests; AuthZ on routes; no `data-presentation` chrome change.

**Evidence:** handler tests + short certification note that foundation is SoR-only.

Each slice independently: **AUTHORISE → IMPLEMENT → TEST → OWNER REVIEW → FREEZE**. Authorising this **plan** is not authority for AB-FND-01 code.

---

## 7. Explicit non-goals

- Any implementation from this document
- AB-02.2 ingest, archives, MIME pipeline, ContentService writes
- AB-02.3 extraction/classification jobs
- AB-03 AI reconstruction
- AB-04 source acquisition
- AB-05 analysis
- AB-06 production safeguards
- AB-07 review UX
- QEP-UX-02 / Visual 01 body
- Completeness scores
- Second DMS
- Renaming Requirement Baseline
- QXT; Wave 5

---

## 8. Owner decisions — ACCEPTED (2026-08-23)

1. **One service** `qep-application-baseline` owning both AB-01 aggregate and AB-02.1 objects — **ACCEPTED**.
2. **Four slices** AB-FND-01…04 as the implementation sequence — **ACCEPTED**. Each slice: IMPLEMENT → TEST → REPORT → OWNER REVIEW → ACCEPT/FREEZE. Do not auto-continue.
3. **`recordHumanAcceptance` as a domain command without UI** is in foundation (SoR + invariant tests); AB-07 still owns ceremony — **ACCEPTED**.
4. HTTP as Application-child APIs, **no** new customer heading — **ACCEPTED**.
5. Validate `platform_document` existence when Documents is available; do not fail closed on Documents outage; pins do not live-follow newer versions — **ACCEPTED**.
6. Authorise **AB-FND-01 only** next, not 01–04 as a block — **ACCEPTED**. AB-FND-01 is now **CLOSED · ACCEPTED · FROZEN**: [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md). Owner later authorised **AB-FND-02 only**: [APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md).

---

## FOUNDATION CLOSED — NEXT IS AB-02.2 DESIGN ONLY

Owner closed the foundation on 2026-08-23. Closure: [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md). Live Postgres remains a production-readiness evidence item: [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md). Do not reopen AB-FND-01–04. Do not implement AB-02.2 from this plan. Design: [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md).

```text
QEP-UX-01: ACCEPTED · FROZEN

QEP-AB-01 DOMAIN MODEL: ACCEPTED · FROZEN
QEP-AB-02 DOMAIN MODEL: ACCEPTED · FROZEN

MINIMUM BASELINE FOUNDATION PLAN:
ACCEPTED · LOCKED

qep-application-baseline:
AUTHORITATIVE PLATFORM SERVICE BOUNDARY · LOCKED

AB-FND-01:
CLOSED · ACCEPTED · FROZEN

AB-FND-02:
CLOSED · ACCEPTED · FROZEN

AB-FND-03:
CLOSED · ACCEPTED · FROZEN

AB-FND-04:
CLOSED · ACCEPTED · FROZEN

MINIMUM APPLICATION BASELINE FOUNDATION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.2 DOMAIN DESIGN:
ACCEPTED · FROZEN

AB-02.2-A:
CLOSED · ACCEPTED · FROZEN

AB-02.2-B:
CLOSED · ACCEPTED · FROZEN

AB-02.2-C:
CLOSED · ACCEPTED · FROZEN

AB-02.2-D:
CLOSED · ACCEPTED · FROZEN

AB-02.2 GOVERNED DOCUMENT ACQUISITION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.3 DOMAIN MODEL:
ACCEPTED · FROZEN

AB-02.3 IMPLEMENTATION:
NOT STARTED

AB-03–07: NOT STARTED
QEP-UX-02–09: NOT STARTED

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED

STOP FOR OWNER REVIEW
```
