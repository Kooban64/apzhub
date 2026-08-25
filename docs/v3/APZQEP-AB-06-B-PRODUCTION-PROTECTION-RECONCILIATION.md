# APZQEP AB-06-B — Production Protection Reconciliation

| Field         | Value                                                                                                                                                                                                                                                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status        | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                      |
| Date          | 2026-08-24                                                                                                                                                                                                                                                                                                                          |
| Mode          | **FROZEN DESIGN.** Owner Decisions **1–13 ACCEPTED**. P1–P12 **ACCEPTED · FROZEN**. Implementation: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. This file does **not** authorise QXT changes, APZPEN changes, Environments accept, QEP-UX-07, or Wave 5. |
| Authority     | Owner decision 2026-08-24 — AB-06-B **CLOSED · ACCEPTED · FROZEN**. Do not reopen. Successor: Constrained Release reassessment — DESIGN / RECONCILIATION ONLY.                                                                                                                                                                      |
| Parent recon  | [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. E1–E12 remain **ACCEPTED · FROZEN**. This file designs the authorisation object E6–E8 required and did not specify. It does not reopen E1–E12.       |
| AB-06-A       | [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Identity only. A bound `PRODUCTION` environment does not authorise dispatch. Do not reopen.                                                                                                                  |
| AB-04-A       | [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Independent. Not required for AB-06-B.                                                                                                                                                                       |
| QXT           | [APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md](../platform/quality-execution/APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md) — **CLOSED · ACCEPTED · FROZEN**. Do not reopen QXT-001–026.                                                                                                                                           |
| Release recon | [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Implementation **NOT AUTHORISED**.                                                                                                                                             |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                                                                                                                                                     |

Owner accepted this reconciliation, including Decision 7 (bounded-use) and an additional Decision **13** (four-hour maximum unused lifetime). Implementation of AB-06-B only is authorised. QXT remains unchanged.

The operational question AB-06-B must later be able to answer:

**May this actor start this quality-execution plan against this Application’s Production environment, now?**

It is not: whether the environment is classified Production; whether a Baseline bound it; whether Staging passed; whether the Application is Ready; whether APZPEN RoE is approved; or whether a previous run succeeded.

---

```text
AB-06-A:
CLOSED · ACCEPTED · FROZEN

AB-06-B:
ACCEPTED · CLOSED · FROZEN (reconciliation)
CLOSED · ACCEPTED · FROZEN (implementation)
QXT MUST REMAIN UNCHANGED

E1–E12:
ACCEPTED · FROZEN (parent recon)

P1–P12:
ACCEPTED · FROZEN

Owner Decisions 1–13:
ACCEPTED

QXT:
CLOSED · ACCEPTED · FROZEN
DO NOT REOPEN QXT-001–026

APZPEN:
REMAINS THE SECURITY RAIL
DO NOT BECOME THE QEP PRODUCTION-AUTHORITY SYSTEM

ENVIRONMENTS ACCEPT / QEP-UX-07 / AB-07-B:
NOT AUTHORISED FROM THIS FILE

AB-04-B / AB-04-U / SOURCE ACCEPT:
NOT STARTED

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

WAVE 5:
NOT STARTED

DO NOT REOPEN THIS SLICE
NEXT: CONSTRAINED RELEASE REASSESSMENT — DESIGN / RECONCILIATION ONLY
```

---

## Frozen distinctions this file must not blur

- **recorded environment ≠ bound environment ≠ Production authorisation ≠ quality conclusion**
- **classification ≠ safety policy**
- **Production classification ≠ Production authorisation**
- **Production authorisation ≠ Baseline acceptance**
- **Production authorisation ≠ release readiness**
- **Production authorisation ≠ quality conclusion**
- **successful execution ≠ quality acceptance**
- **dispatch successful ≠ test passed** (QXT certified: status ≠ result)
- **APZPEN RoE ≠ QUALITY Production authorisation**
- **warning in UI ≠ enforcement**

AB-06-A remains identity. This file designs protection.

---

## 1. Programme checkpoint

The minimum chain is now:

**QE facts ✅ → Quality Context ✅ → Human authority ✅ → Source identity ✅ → Environment identity ✅ → Production protection ✅ → scoped Release ⏭**

AB-06-B is the operational Production-protection control. It is **not** another binding API. It must not grow into a deployment system, DevOps platform, penetration-testing controller, or release-management engine.

Implementation is **CLOSED · ACCEPTED · FROZEN**. Facet acceptance of Environments / Source remains **not** automatic. Constrained Release is reassessed separately: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md).

---

## 2. Finite repository inventory

### 2.1 What can actually act against an Application environment

| #     | Activity                     | Entry                                                                                                          | Contacts Application env SoR?                                                                                          | Hits live URL/host?                                                         | Production gate today                                                                      |
| ----- | ---------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **1** | **QXT plan start**           | `POST /api/v1/qep/test-plans/{planId}/start-execution` → `handleStartPlanExecution` → `orchestrator.startPlan` | **Yes.** Strategy `environmentId` looked up from `listEnvironments`. Category is **stripped** before the orchestrator. | **Yes**, for `managed_runner` Playwright / Newman / axe / k6 via `baseUrl`. | **None.**                                                                                  |
| **2** | QXT → APZPEN                 | Same plan start, `target = apzpen`                                                                             | Indirect: `penTarget` = target.config.target **or** env `baseUrl`                                                      | Yes, APZPEN tools against that string                                       | APZPEN RoE / Engagement / scope / `apzpen.test`. **Not** QUALITY Production authorisation. |
| **3** | QXT → CI                     | Same plan start, `target = ci_pipeline`                                                                        | Optional `environmentId` on the execution target; adapter does **not** call Application `baseUrl`                      | External CI may later hit Production **outside** APZHUB                     | None in APZHUB                                                                             |
| **4** | Direct APZPEN dispatch       | `POST /api/v1/apzpen/engagements/{id}/dispatch`                                                                | **No.** Scope identifiers, not `qappe-*`                                                                               | Yes, against engagement scope                                               | RoE / scope / `apzpen.test` only                                                           |
| **5** | APZPEN schedule tick         | `POST /api/v1/apzpen/schedule/tick`                                                                            | No                                                                                                                     | Yes, due engagements                                                        | `apzpen.manage`; default `dryRun: true`                                                    |
| **6** | Customer Test Execution      | `POST /api/v1/qep/executions`, plan start’s `instantiateTestExecution`                                         | Metadata `environmentId` only                                                                                          | **No** by itself                                                            | N/A                                                                                        |
| **7** | F9–F15 / SCM on-change packs | automation / verification / security dispatch                                                                  | **No** Application env                                                                                                 | Playwright in-process live is **refused**. F10/F11 are GHA/webhook.         | Flags / dry-run / record_only                                                              |
| **8** | Certification / GO / Assist  | certification decide                                                                                           | Snapshots, not dispatch                                                                                                | **No execution**                                                            | Human decide; never auto-certify                                                           |
| **9** | `remote_host`                | execution target CRUD                                                                                          | Optional bind                                                                                                          | **Never executed** (`REMOTE_HOST_NOT_EXECUTABLE`)                           | Already rejected                                                                           |

**The only production caller of `orchestrator.startPlan` is `handleStartPlanExecution`.** Tests call it directly. That is the unique QUALITY fan-out onto `qep_quality_execution_dispatch`.

### 2.2 Identities already present at that boundary

`handleStartPlanExecution` already has, before `startPlan`:

| Identity                   | Source                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `tenantId`                 | session                                                                                               |
| `actorId`                  | authenticated context                                                                                 |
| `permissions[]`            | `qep.execution.create` required today                                                                 |
| `applicationId`            | plan scope (`resolvePlanExecutionScope`)                                                              |
| `planId`                   | route                                                                                                 |
| `strategyGroups[]`         | plan SoR, including `environmentId`, `infrastructureTargetId`, `infrastructureTargetType`, capability |
| Application environments   | `listEnvironments` — **includes `category`**, then stripped                                           |
| Execution targets          | `listExecutionTargets` — `environmentId?`, `targetType`, `config`                                     |
| Customer `testExecutionId` | created **before** `startPlan`                                                                        |
| `correlationId`            | `qxt_{uuid}` generated immediately before `startPlan`                                                 |
| `idempotencyKey`           | request id / body                                                                                     |

Not present today: Production authorisation id, grant status, consult result. Category never enters `StartPlanInput.EnvironmentBinding`.

### 2.3 Existing SoRs that look adjacent — and why they do not own this record

| Candidate                                      | What it owns                                                     | Why it is not Production authorisation                                                          |
| ---------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `qep_application_environment`                  | Recorded env identity, `category`, optional `baseUrl`            | Classification. No grant/revoke. Category is set at create; no HTTP update.                     |
| `qep_application_execution_target`             | How to run (managed_runner / apzpen / ci_pipeline / remote_host) | Composition. Binding to an env is identity, not permission.                                     |
| Baseline Environments facet (AB-06-A)          | Which envs **this Baseline version** relied upon                 | Historical identity. **Not consulted by execution.** Independent of AB-06-B (E12).              |
| `qep_quality_execution_dispatch`               | Infrastructure run history                                       | Execution SoR. Must not become the grant. QXT frozen.                                           |
| QEP Test Execution                             | Customer historical execution                                    | Must not become a third Execution SoR or a Production key.                                      |
| `qep.baseline.accept` / Intent-B / AB-07-A     | Baseline facet authority                                         | Accepting Documentation or Intent is not permission to probe Production.                        |
| APZPEN Engagement / RoE / scope                | Security-testing preconditions                                   | E9: do not merge PEN into QUALITY. RoE `environment` is a free-text string, not `qappe-*`.      |
| Certification GO / quality gates               | Change/release conclusions                                       | Frozen QEP-UX-07: GO is not authority to ship and not dispatch permission.                      |
| Platform “Production Authorization” (ADR-0050) | Gateway product-access                                           | Wrong object. Not Application-environment dispatch.                                             |
| `qep.execution.create`                         | May start a plan                                                 | Insufficient. Today it already starts Production probes if the plan points at a production env. |

**Persistence decision:** a new SoR is genuinely required. Nothing listed truthfully owns “this human authorised this Production-affecting quality-execution plan start against this Application environment.” Inventing a column on Baseline, QXT, RoE, or certification would mix SoRs.

### 2.4 Honest residual paths this first design does **not** close

These can still reach a Production URL **without** an Application-environment Production grant. They stay out of the first AB-06-B slice so the control does not become APZPEN or a CI platform:

1. **Direct APZPEN dispatch** — security rail remains RoE / scope / `apzpen.test`.
2. **CI pipelines** whose execution target has **no** `environmentId` — APZHUB does not know the Application environment.
3. **F9–F15 SCM packs** — they do not resolve `qappe-*`.
4. Humans and tools **outside** APZHUB with Production credentials.

Recording these as residual is required honesty. Claiming them closed would be drift.

---

## 3. Proposed domain model

### 3.1 Object: Production Authorisation

A **Production Authorisation** is an explicit, human-granted, historically auditable permission for **one Production-affecting activity class** against **one already-recorded Production Application environment** of **one Application**.

It is not a Baseline facet. It is not a QXT dispatch. It is not an APZPEN RoE. It is not a release certificate.

Proposed id prefix: `qppa_` (QEP Production Protection Authorisation).

| Field                                                                                 | Rule                                                                    |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `id`                                                                                  | `qppa_{uuid}`                                                           |
| `tenantId`                                                                            | Isolated.                                                               |
| `applicationId`                                                                       | This Application.                                                       |
| `applicationEnvironmentId`                                                            | Existing `qappe-*` on **this** Application.                             |
| `activity`                                                                            | Closed enum. First slice: `quality_execution_plan_start` only.          |
| `grantedBy`                                                                           | Human `actorId`. AI cannot grant.                                       |
| `grantedAt`                                                                           | Server clock.                                                           |
| `expiresAt`                                                                           | **Required.** Unused grants die.                                        |
| `status`                                                                              | `open` \| `consumed` \| `revoked` \| `expired`                          |
| `categorySnapshot`                                                                    | Recorded category at grant (`production` only). Audit, not live-follow. |
| `consumedAt` / `consumedCorrelationId` / `consumedPlanId` / `consumedTestExecutionId` | Set when consult **allows** `startPlan`.                                |
| `revokedBy` / `revokedAt` / `revokeNote`                                              | Human revoke.                                                           |
| provenance                                                                            | Append-only grant / consult / consume / revoke / expire records.        |

The client cannot supply `category`, `safetyClass`, `baseUrl`, or “this is Production.” The service looks up the Application environment.

### 3.2 What it scopes — and what it must not

**In scope (first slice):**

- Application
- That Application’s Production environment (`category === "production"` at grant **and** at consult)
- Activity `quality_execution_plan_start`
- The **one** subsequent `startPlan` correlation that consumes it

**Out of scope (first slice):**

- Standing “Production always allowed”
- All environments of the Application
- Staging / development / test / custom (they are not Production-affecting)
- Direct APZPEN
- CI with no Application environment bind
- Baseline accept, Release, certification
- Deployment, migrate, restart, DNS, secret rotation

### 3.3 Owning service

**New Platform Service** `qep-production-protection`.

- Not `qep-application-baseline` (E12: protection is operational context, not Baseline bind).
- Not `@apzhub/quality-execution` (QXT frozen; consult **upstream** of the orchestrator).
- Not APZPEN.

`service.yaml` before code, per 027. Manifest-first. No implementation from this file.

---

## 4. Proposed invariants (P1–P12)

These are **ACCEPTED · FROZEN**.

| ID      | Law                                                                                                                                                                                                                                                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P1**  | **Production-affecting activity fails closed** unless an explicit Production Authorisation applicable to that activity and that Production environment exists **before** the quality-execution orchestrator is asked to dispatch.                                                                                       |
| **P2**  | **Classification is identity input, not the policy table.** `category === "production"` (or an execution target bound to such an environment) identifies Production-affecting work. It does not encode adapter rules. Do not write `if (category === "production") reject k6` inside QXT.                               |
| **P3**  | **Server-side environment proof.** Consult looks up `applicationEnvironmentId` on **this** Application from the Application SoR. Client-supplied category, Baseline bind snapshots, strategy display names, and `baseUrl` strings are not proof. If identity or category cannot be established, refuse.                 |
| **P4**  | **`test` and `custom` never become Production-affecting** via this gate (parent E4). Development and Staging remain unauthorised-for-Production and **unblocked** by this gate.                                                                                                                                         |
| **P5**  | **Human grant only.** `actorKind === "human"`. AI cannot grant, consult-as-grant, or impersonate. Superadmin is an explicit audited tier, not a bypass. `qep.execution.create` is **not** Production authorisation.                                                                                                     |
| **P6**  | **One activity class in the first slice:** `quality_execution_plan_start`. Closed enum. Do not silently extend to PEN, CI-without-env, deploy, or “anything dangerous.”                                                                                                                                                 |
| **P7**  | **Bounded-use, not persistent.** An `open` grant is consumed by **one** successful consult that allows `startPlan` for that Application + environment. Fan-out of Strategy Groups in that one `startPlan` shares the consumed grant. Unused grants expire. Revoke is immediate. A refused consult does **not** consume. |
| **P8**  | **Missing / unusable authorisation ≠ Passed.** Refusal happens **before** `queued`. No `qxtd_` row is created as pass. Quality Result must not become `pass` because protection was missing.                                                                                                                            |
| **P9**  | **QXT remains frozen.** The certified orchestrator, adapters, runner versions, and dispatch schema are not the policy engine. The gate sits in `handleStartPlanExecution` **before** `getQualityExecutionOrchestrator().startPlan`.                                                                                     |
| **P10** | **APZPEN remains the security rail.** Direct PEN dispatch, RoE, Engagement, and `target = apzpen` fail-closed preconditions are unchanged. This object does not replace them. This first slice does not wrap direct APZPEN.                                                                                             |
| **P11** | **Non-Production QUALITY workflows remain unaffected.** Plans whose resolved environments are only development / staging / test / custom, manual-only plans, unit_component with no Production env, customer TE without toolchain, and QXT callbacks, proceed without a Production Authorisation.                       |
| **P12** | **Authorisation is historically auditable and immutable after terminal state.** Grant, consult, consume, revoke, expire are append-only. `consumed` / `revoked` / `expired` records are not edited into `open`.                                                                                                         |

**Baseline accepted does not mean Production is authorised. Production authorised does not mean the run passed. The run passed does not mean the Application is accepted.**

---

## 5. Exact enforcement boundary

```text
Client
  → POST /api/v1/qep/test-plans/{planId}/start-execution
  → handleStartPlanExecution
       require qep.execution.create
       resolve plan scope + Application
       instantiate customer Test Execution(s)     ← not dispatch; unchanged
       if automated:
         listEnvironments + listExecutionTargets  ← category still present
         ★ AB-06-B consult (NEW) ★
            resolve Production-affecting environment ids (server)
            if none: call startPlan as today
            if any: require open, unexpired, unrevoked, matching grants
                    consume on allow
                    else refuse; do not call startPlan
         orchestrator.startPlan                   ← QXT unchanged
            … queued / adapters / APZPEN / CI …
```

**The star is the only new enforcement point in the first slice.**

Do **not** put the check in:

- `packages/quality-execution/src/orchestrator/orchestrator.ts`
- Playwright / Newman / axe / k6 / CI / APZPEN adapters
- Baseline bind
- Overview / Release UI

`startPlan` has no other production caller. Wiring only `handleStartPlanExecution` covers QUALITY fan-out without reopening QXT.

If **any** Strategy Group in that start is Production-affecting, the **entire** `startPlan` is refused unless every such Production environment has an applicable `open` grant. Do not queue Staging groups while silently dropping Production groups.

Customer Test Execution rows may already exist when the gate refuses (today they are created first). That is metadata, not infrastructure dispatch. Refusal must not mark them Passed. Optional later polish (do not require in first slice): consult **before** TE instantiate for automated Production-affecting plans. Not required for the safety property, because TE does not contact the environment.

---

## 6. How dispatch proves the environment is Production

At consult time, for each Strategy Group that will be orchestrated:

1. If `group.environmentId` is set: `getEnvironment(tenant, applicationId, environmentId)`. Missing / other Application → fail closed.
2. If `group.infrastructureTargetId` is set: load the execution target; if it has `environmentId`, resolve that environment the same way.
3. Read **`category` from the Application SoR**, not from the client, not from AB-06-A, not from a stripped `EnvironmentBinding`.
4. Production-affecting iff `category === "production"`.
5. Union those environment ids. Each needs a matching `open` grant for `quality_execution_plan_start`.

`baseUrl` is never used as Production proof (URLs move; staging can impersonate a name; secrets must not be identity).

If the live category at consult is no longer `production`, the activity is not Production-affecting under P2/P4. A leftover grant is not used as a weapon to block Staging, and cannot authorise a different environment.

Grant time also requires `category === "production"`. You cannot pre-authorise Staging “in case it becomes Production.” There is no HTTP category-update API today; consult still re-reads.

---

## 7. Authorisation lifecycle

```text
open ──consume──► consumed
  │
  ├──revoke──► revoked
  └──expiry──► expired
```

| Event             | Who                                                      | Effect                                                                                                         |
| ----------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Grant**         | Human + `qep.production.authorise`                       | Creates `open` for Application + Production env + `quality_execution_plan_start` + required `expiresAt`.       |
| **Consult allow** | Plan-start server path                                   | Transitions `open` → `consumed`. Binds `correlationId`, `planId`, `testExecutionId`. Then `startPlan` may run. |
| **Consult deny**  | Plan-start server path                                   | Grant unchanged. `startPlan` not called. Audit the denial.                                                     |
| **Revoke**        | Human + same permission                                  | `open` → `revoked`. Already `consumed` stays consumed (history).                                               |
| **Expire**        | Server clock at consult (and optionally a sweeper later) | `open` past `expiresAt` is not usable. Treat as expired.                                                       |

**Why bounded-use, not persistent, not per-adapter:**

- Persistent “Production unlocked” is a standing key. Convenience over safety.
- Per-Strategy-Group single-use would require either QXT changes or N grants per plan. Ceremony without a new safety property, because one `startPlan` is the real dispatch unit.
- Consuming on successful consult (the whole fan-out) matches the unique production `startPlan` call.

**Required expiry** stops unused grants becoming forgotten standing permission.

**Decision 13 (ACCEPTED · FROZEN):** maximum unused Production Authorisation lifetime is **4 hours**. The grantor may select a shorter expiry. The server must reject an `expiresAt` exceeding four hours from grant time. Expiry is server-time authoritative. Default when omitted: grant time + 4 hours. Persistent Production unlock is prohibited.

---

## 8. API / command boundary (proposed, not authorised)

Grant/revoke/read are APIs. Consult is **not** a customer POST body that says `authorised: true`.

```text
GET    /api/v1/qep/applications/{applicationId}/production-authorisations
POST   /api/v1/qep/applications/{applicationId}/production-authorisations
POST   /api/v1/qep/applications/{applicationId}/production-authorisations/{id}/revoke
GET    /api/v1/qep/applications/{applicationId}/production-authorisations/{id}
```

POST body: `{ "applicationEnvironmentId", "expiresAt"? }` and optionally a note. `activity` is implied as `quality_execution_plan_start` in the first slice (or an explicit closed enum of one value). Extra keys rejected. No category, URL, or safety class from the client.

Permissions:

- `qep.production.authorise` — grant/revoke (human only)
- `qep.production.read` — read
- Consult uses the existing plan-start actor + `qep.execution.create`, **plus** a matching `open` grant. Create-execution permission alone is never enough.

No customer UI in the first slice (same class as QC-A / AB-04-A / AB-06-A).

Internal port (conceptual):

```text
assertQualityExecutionPlanStartAllowed({
  tenantId, applicationId, actorId,
  planId, correlationId, testExecutionId,
  productionEnvironmentIds: readonly string[],
})
```

Fail closed with typed errors, for example:

- `production_protection.authorisation_required`
- `production_protection.environment_unproven`
- `production_protection.not_associated`
- `production_protection.expired`
- `production_protection.consumed`
- `production_protection.revoked`
- `production_protection.ai_cannot_grant`

HTTP mapping: 403/409 for required/unusable grant; 404 for unknown env — public messages must not leak backend detail. Refusal is **blocked**, not Passed.

Events: new keys on this service (`granted`, `consumed`, `revoked`, `denied`). Do not emit Baseline `human_accepted` or QXT `pass`.

---

## 9. Fail-closed matrix

| Situation                                                           | Result                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| No Production env referenced by the plan                            | Proceed. No grant required.                                                           |
| Production env referenced, no `open` grant                          | Refuse. Do not call `startPlan`.                                                      |
| Grant for a different Application or environment                    | Refuse.                                                                               |
| Grant expired / revoked / already consumed                          | Refuse.                                                                               |
| Environment missing, other Application, or category unreadable      | Refuse (`environment_unproven`).                                                      |
| Client sends `category: "staging"` on a production env              | Ignored / rejected. Server lookup wins.                                               |
| Baseline Environments facet `known` with PRODUCTION class, no grant | **Not sufficient.** AB-06-A ≠ authorisation.                                          |
| Baseline version `accepted`                                         | **Not sufficient.**                                                                   |
| Certification GO / gate ready                                       | **Not sufficient.**                                                                   |
| `qep.execution.create` only                                         | **Not sufficient.**                                                                   |
| AI actor attempts grant                                             | Refuse.                                                                               |
| Superadmin without grant                                            | Refuse. Not a bypass.                                                                 |
| Consult succeeds, later Playwright fails                            | Grant stays `consumed`. QXT quality result from the adapter. Not a protection defect. |
| Consult refuses after customer TE rows exist                        | TE is not toolchain success. No `queued` dispatch.                                    |
| `managed_runner` without `baseUrl`                                  | Existing QXT `environment_unavailable` **after** gate. Gate does not invent URLs.     |
| Direct APZPEN                                                       | Out of this slice. RoE rail unchanged.                                                |
| CI target with no `environmentId`                                   | Out of this slice. Residual risk.                                                     |
| QXT adapter / orchestrator modified to encode category              | **Forbidden.** Defect against P9 and parent E6.                                       |

---

## 10. Finite implementation inventory

Owner authorised **slice 1 only**. Do not expand it.

| Order | Slice                                                       | Smallest boundary                                                                                                                                                                                                                                                  | Must not include                                                                                                                                                           |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **AB-06-B — Production Authorisation + plan-start consult** | `service.yaml`; Production Authorisation SoR; grant/revoke/read API; human-only permission; consult port; wire **only** `handleStartPlanExecution` before `startPlan`; consume-on-allow; four-hour maximum unused lifetime; fail-closed matrix above; audit/events | QXT adapter/orchestrator edits; APZPEN changes; Baseline facet accept; UI; Ready/Not Ready; CI-without-env; direct PEN wrap; deploy engine; Environments accept; QEP-UX-07 |

One implementation slice is enough. Do not invent AB-06-B-1 theatre.

**Valuable later — not this inventory:**

- Consult before TE instantiate
- Customer grant UI
- Time-sweeper for `expired` (consult already fail-closes on clock)
- Optional later Owner decision to require this grant **in addition to** RoE when QXT `target = apzpen` and the PEN target is a Production Application env — still not “APZPEN becomes QUALITY”
- Residual CI / F9–F15 / direct PEN closures, each as their own recon

**Do not build:**

- Classification-as-policy inside QXT
- Persistent Production unlock
- Second scanner estate
- Release certification as the grant
- Traffic lights / Ready / Not Ready
- Deployment / DevOps / environment provisioning
- Environments named-facet accept “because protection exists”

---

## 11. What this document deliberately did not do

- Did not modify QXT, APZPEN, Baseline bind, or Release
- Did not start Environments accept, AB-07-B, AB-04-B, AB-04-U, Source accept, AB-03-R, AB-02.3-AI, AB-05, or Wave 5
- Did not treat unused AB numbers as a wizard
- Did not close residual PEN/CI/SCM paths by slogan
- Did not authorise a persistent Production unlock

---

## 12. Owner decisions requiring approval

| #      | Decision                                                                                                                                                | Recommendation                                                                                                                          | Position     |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **1**  | Accept this recon as the AB-06-B domain                                                                                                                 | Accept. Parent E1–E12 stay frozen.                                                                                                      | **ACCEPTED** |
| **2**  | P1–P12                                                                                                                                                  | Accept as proposed.                                                                                                                     | **ACCEPTED** |
| **3**  | New SoR `qep-production-protection` / `qppa_`                                                                                                           | Accept. Do not reuse Baseline, QXT, RoE, or GO.                                                                                         | **ACCEPTED** |
| **4**  | Enforcement only in `handleStartPlanExecution` before `startPlan`; QXT unmodified                                                                       | Accept.                                                                                                                                 | **ACCEPTED** |
| **5**  | Production-affecting = server-resolved Application env `category === "production"` via strategy `environmentId` **or** execution target `environmentId` | Accept. Do not trust `baseUrl` or client category.                                                                                      | **ACCEPTED** |
| **6**  | Human-only grant; new `qep.production.authorise`; `qep.execution.create` insufficient; superadmin is not bypass                                         | Accept. Pattern from Intent-B / AB-07-A, different object.                                                                              | **ACCEPTED** |
| **7**  | Lifecycle = **bounded-use**: one successful `startPlan` consult consumes the grant; required expiry; revoke; deny does not consume                      | Accept. Reject persistent unlock. Reject per-adapter single-use as first slice.                                                         | **ACCEPTED** |
| **8**  | Direct APZPEN stays on RoE in this slice                                                                                                                | Accept (E9). Residual risk recorded.                                                                                                    | **ACCEPTED** |
| **9**  | CI without Application environment bind, and F9–F15, stay out of this slice                                                                             | Accept. Residual risk recorded.                                                                                                         | **ACCEPTED** |
| **10** | First slice API-only; no customer UI                                                                                                                    | Accept. Same class as QC-A / AB-04-A / AB-06-A.                                                                                         | **ACCEPTED** |
| **11** | Do not start Environments accept, QEP-UX-07, AB-07-B, AB-04-B/U, Source accept, AB-03-R, AB-02.3-AI, AB-05, QXT, Wave 5 from this file                  | Accept. After AB-06-B, reassess the authority chain against Constrained Release. Do not automatically build another backend capability. | **ACCEPTED** |
| **12** | This recon did not self-authorise implementation                                                                                                        | Accepted as written. Owner subsequently authorised **AB-06-B ONLY — IMPLEMENT.**                                                        | **ACCEPTED** |
| **13** | Maximum unused Production Authorisation lifetime                                                                                                        | **4 hours.** Grantor may choose shorter. Server rejects `expiresAt` beyond grant time + 4 hours. Server-time authoritative.             | **ACCEPTED** |

Decision **7** is the one that should be reviewed most deliberately. It is the difference between a real operational control and a standing Production key.

---

## Judging standard

AB-06-B is correctly designed when a later implementation can answer:

**This human authorised this plan-start against this Production environment. Without that record, QUALITY did not queue. Classification was not the permission. QXT did not become the policy engine. APZPEN did not become QUALITY. The run’s quality result is still the run’s quality result.**

It has failed if Production probes still queue on `qep.execution.create` alone; if missing grant becomes Passed; if QXT is reopened to encode category; if Baseline bind or GO is treated as the grant; if APZPEN is replaced; if Staging is blocked as if it were Production; or if a UI warning is the only control.

---

## STOP

This reconciliation is **ACCEPTED · CLOSED · FROZEN**.

Implementation report: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

**QXT MUST REMAIN UNCHANGED.** Do not move Production policy into the orchestrator or adapters.

Do not reopen AB-06-B. Successor: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **DESIGN / RECONCILIATION ONLY**. Do **not** implement QEP-UX-07 from this freeze.

```text
AB-06-B PRODUCTION PROTECTION:
ACCEPTED · CLOSED · FROZEN (reconciliation)
CLOSED · ACCEPTED · FROZEN (implementation)

QXT MUST REMAIN UNCHANGED
DO NOT TURN APZPEN INTO QUALITY AUTHORITY
DO NOT REOPEN AB-06-A
DO NOT START ENVIRONMENTS ACCEPT OR QEP-UX-07 IMPLEMENTATION

NEXT: CONSTRAINED RELEASE REASSESSMENT — DESIGN / RECONCILIATION ONLY
```
