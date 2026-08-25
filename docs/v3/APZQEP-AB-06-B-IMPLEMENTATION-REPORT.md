# AB-06-B — Production Authorisation + plan-start consult

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status       | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                               |
| Date         | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                   |
| Slice        | **AB-06-B — Production Authorisation + plan-start consult ONLY**                                                                                                                                                                                                                                                                                                                             |
| Authority    | Owner decision 2026-08-24 — AB-06-B **CLOSED · ACCEPTED · FROZEN**. Accept the implementation as reported. Do not reopen for UI, Release, Environment acceptance, CI, APZPEN, QXT, or general deployment controls. Successor: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **DESIGN / RECONCILIATION ONLY**. |
| Domain       | [APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md](./APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. P1–P12 **ACCEPTED · FROZEN**.                                                                                                                                                                                                           |
| Parent recon | [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. E1–E12 remain frozen.                                                                                                                                                                                         |
| AB-06-A      | [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Identity only. Unchanged.                                                                                                                                                                                                                                             |
| Service      | `qep-production-protection` — SoR prefix `qppa_`. Not Baseline. Not QXT. Not APZPEN.                                                                                                                                                                                                                                                                                                         |
| QXT          | **CLOSED · ACCEPTED · FROZEN · UNCHANGED**                                                                                                                                                                                                                                                                                                                                                   |
| Wave 5       | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                              |

This slice gives QUALITY a truthful way to refuse Production-affecting plan start unless a human authorised that activity against that Production Application environment **now**.

**Human grant → bounded-use `open` authorisation → plan-start consult immediately before `orchestrator.startPlan` → consume on allow → QXT unchanged**

It does not manufacture readiness. It does not accept Environments. It does not wrap direct APZPEN. It does not become a deployment or test-management platform. Successful execution is still not quality acceptance.

---

```text
AB-06-B:
CLOSED · ACCEPTED · FROZEN

P1–P12:
ACCEPTED · FROZEN

Owner Decisions 1–13:
ACCEPTED

QXT:
CLOSED · ACCEPTED · FROZEN
UNCHANGED

APZPEN:
REMAINS THE SECURITY RAIL
RESIDUAL: DIRECT PEN / CI WITHOUT ENV BIND / F9–F15

ENVIRONMENTS ACCEPT / SOURCE ACCEPT / AB-07-B:
NOT AUTHORISED FROM THIS SLICE

QEP-UX-07 IMPLEMENTATION:
NOT AUTHORISED FROM THIS SLICE
NEXT: CONSTRAINED RELEASE REASSESSMENT — DESIGN / RECONCILIATION ONLY

AB-04-B / AB-04-U / AB-03-R / AB-02.3-AI / AB-05:
NOT STARTED

WAVE 5:
NOT STARTED

DO NOT REOPEN THIS SLICE
```

---

## Frozen behaviour delivered

- New Platform Service `qep-production-protection` and SoR `qppa_`
- Grant / revoke / read API only. No customer UI
- Human-only `qep.production.authorise`. AI cannot grant. Superadmin is not a bypass
- `qep.execution.create` is not Production authorisation and is not seeded as `qep.production.authorise`
- Server-side Production-environment resolution from Application SoR `category === "production"` via strategy `environmentId` or execution-target `environmentId`
- Client-supplied category, `baseUrl`, and Baseline bind snapshots are not proof
- `test` / `custom` never become Production-affecting. Development and Staging proceed without a grant
- Bounded-use: one successful `quality_execution_plan_start` consult consumes the authorisation. Denied consult does not consume it
- Fan-out of Strategy Groups in that one `startPlan` shares the consumed grant(s). If any Production environment lacks an applicable grant, none are consumed and `startPlan` is not called
- Maximum unused lifetime: **4 hours**. Grantor may choose shorter. Server rejects `expiresAt` beyond grant time + 4 hours. Server-time authoritative
- Persistent Production unlock is prohibited
- Append-only grant / consult-deny / consume / revoke / expire provenance
- Consult from `handleStartPlanExecution` immediately before `orchestrator.startPlan`
- Fail-closed matrix from the frozen recon
- Tests proving Production cannot queue without applicable authorisation
- **QXT unchanged.** No Production policy in the orchestrator or adapters

Permanent distinctions preserved:

- **Production classification ≠ Production authorisation**
- **Production authorisation ≠ Baseline acceptance**
- **Production authorisation ≠ release readiness**
- **Production authorisation ≠ quality conclusion**
- **successful execution ≠ quality acceptance**

---

## Surface

HTTP (API-only):

```text
GET    /api/v1/qep/applications/{applicationId}/production-authorisations
POST   /api/v1/qep/applications/{applicationId}/production-authorisations
POST   /api/v1/qep/applications/{applicationId}/production-authorisations/{id}/revoke
GET    /api/v1/qep/applications/{applicationId}/production-authorisations/{id}
```

POST body: `{ "applicationEnvironmentId", "expiresAt"?, "note"? }`. Extra keys rejected. Activity is implied as `quality_execution_plan_start`. The client cannot supply `category`, `safetyClass`, or `baseUrl`.

Permissions:

- `qep.production.authorise` — grant/revoke, human only, **not** in default operator seed
- `qep.production.read` — read
- Consult uses existing `qep.execution.create` **plus** a matching `open` grant

Enforcement: `consultQualityExecutionPlanStart` inside `handleStartPlanExecution`, immediately before `getQualityExecutionOrchestrator().startPlan`.

---

## Residual risks (explicit, not expanded)

These remain out of slice, as frozen:

- Direct APZPEN dispatch remains on RoE / Engagement / `apzpen.test`
- CI without an Application environment binding
- F9–F15 SCM packs
- Humans and tools outside APZHUB with Production credentials

Their existence must not expand AB-06-B.

---

## Tests

32 tests in this slice:

- `packages/qep-production-protection` — grant, 4-hour cap, shorter expiry, AI refuse, staging refuse, other-Application refuse, consume-on-allow, deny-does-not-consume, missing grant refuse, empty Production list proceeds, two-env one-grant fail-closed, revoke, expiry at consult, `qep.execution.create` insufficient, FIFO consume, consumed not reopened, Production-affecting resolution
- `apps/web` HTTP + consult — grant/read/revoke, extra keys rejected, staging grant rejected, operator cannot grant, human actor from session, Production consult refuses without grant, Staging proceeds without grant, matching grant is consumed, consult sits immediately before `startPlan`, QXT orchestrator contains no Production policy

---

## Out of this slice

- QXT adapter / orchestrator edits
- APZPEN changes
- Baseline / Environments accept
- Customer UI
- Ready / Not Ready, quality score, release readiness
- CI-without-env closure, F9–F15, direct PEN wrap
- Consult before Test Execution instantiate
- Time-sweeper for expiry (consult already fail-closes on clock)
- QEP-UX-07, AB-07-B, AB-04-B, AB-04-U, Source accept, AB-03-R, AB-02.3-AI, AB-05, Wave 5

---

## Judging standard

AB-06-B is correctly implemented when APZQEP can answer:

**This human authorised this plan-start against this Production environment. Without that record, QUALITY did not queue. Classification was not the permission. QXT did not become the policy engine. APZPEN did not become QUALITY. The run’s quality result is still the run’s quality result.**

It has failed if Production probes still queue on `qep.execution.create` alone; if missing grant becomes Passed; if QXT was reopened to encode category; if Baseline bind or GO is treated as the grant; if APZPEN is replaced; if Staging is blocked as if it were Production; or if a UI warning is the only control.

---

**STOP.** Do not reopen AB-06-B. Successor: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **DESIGN / RECONCILIATION ONLY**. Do **not** implement QEP-UX-07 from this freeze. Do not start Environments accept, Source accept, AB-07-B, AB-04-B, AB-04-U, AB-03-R, AB-02.3-AI, AB-05, QXT, or Wave 5.

Programme:

**QE facts ✅ → Quality Context ✅ → Human authority ✅ → Source identity ✅ → Environment identity ✅ → Production protection ✅ → scoped Release ⏭**
