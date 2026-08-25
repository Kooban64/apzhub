# AB-06-A — Environment Identity Bind

| Field         | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Date          | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Slice         | **AB-06-A**                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Authority     | Owner decision 2026-08-24 — AB-06-A **CLOSED · ACCEPTED · FROZEN**. The implementation is accepted against the frozen AB-04 / AB-06 reconciliation and E1–E12. Do not reopen for Production policy, dispatch controls, environment acceptance, runtime state, credentials, readiness, UI, QXT, or APZPEN behaviour.                                                                                                                                                                    |
| Domain        | [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. E1–E12 **ACCEPTED · FROZEN**.                                                                                                                                                                                                                                                                           |
| QC-A analogue | [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Binding pattern copied; QC-A not reopened.                                                                                                                                                                                                                                                                                                                            |
| AB-04-A       | [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Unchanged.                                                                                                                                                                                                                                                                                                                                                      |
| AB-07-A       | [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Unchanged.                                                                                                                                                                                                                                                                                                                                                      |
| Intent-B      | [APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Unchanged.                                                                                                                                                                                                                                                                                                                                                  |
| Successor     | [APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md](./APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Implementation: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do **not** reopen AB-06-B from this freeze. Living checkpoint: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md). |
| Service       | `qep-application-baseline` — no Environments SoR, no AB-06 service, no Production-protection object                                                                                                                                                                                                                                                                                                                                                                                    |
| QXT           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

This slice gives a draft Application Baseline version a truthful way to record **which already-recorded Application environment identities it relied upon**.

**Recorded Application environment → explicit Baseline bind → category and derived safety class snapshotted at bind → Environments `known` → later human authority**

It does not harvest Application environments. It does not follow later environment edits. It does not authorise Production dispatch. It does not accept the facet. Binding is not a quality conclusion.

**Environments is the governed record of which environment identities an Application Baseline relied upon — not an operational inventory, live runtime view, Production authorisation, or quality conclusion.**

A bound `PRODUCTION` environment identifies Production context. It does not grant permission to execute against Production.

---

```text
AB-04 / AB-06 RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

E1–E12:
ACCEPTED · FROZEN

AB-04-A:
CLOSED · ACCEPTED · FROZEN

AB-06-A:
CLOSED · ACCEPTED · FROZEN

AB-06-B:
CLOSED · ACCEPTED · FROZEN
QXT UNCHANGED

ENVIRONMENTS ACCEPT:
NOT STARTED

AB-07-A:
CLOSED · ACCEPTED · FROZEN

AB-07-B:
NOT THE NEXT IMPLEMENTATION

QEP-UX-07 IMPLEMENTATION:
NOT AUTHORISED

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

DO NOT REOPEN THIS SLICE
```

---

## Frozen behaviour

- Environments remains a facet of `qep-application-baseline`; no Environments SoR, ID prefix, or operational control plane
- Bind/unbind are explicit. There is no auto-harvest of Application environments
- Bind requires an already-recorded Application environment on **this** Application. Unknown identities are `not_found`; records on another Application are `not_associated`
- Bind records `applicationEnvironmentId` and preserves the environment’s recorded category at bind time
- Bind derives and preserves the applicable safety class at bind time:
  - `development → DEVELOPMENT`
  - `staging → STAGING`
  - `production → PRODUCTION`
  - `test` and `custom` remain representable and **must never become PRODUCTION** (no `safetyClass`)
- Bind stores the snapshot once. GET does not re-read later environment edits. Re-bind of the same `applicationEnvironmentId` may refresh the snapshot; that is a new bind action, not live-follow
- Bind does not copy `baseUrl`, credentials, name, runtime state, or operational status into Baseline authority
- Bind sets authority to `known`, never `accepted`. Last unbind returns the facet to `missing`
- `known` or `provisional` with empty `environments[]` is forbidden, including `setFacetAuthority` / PATCH facets
- Draft-only mutation. Accepted/superseded versions stay frozen
- Accepted Environments payload, when that capability exists later, must not be mutable (`assertAcceptedFacetPayloadImmutable`)
- AI actors cannot bind
- Existing all-five `recordHumanAcceptance` remains retired (AB-07-A)
- No customer bind UI. Overview bound-count copy is unchanged
- No Environments named-facet accept, Production dispatch restriction, authorisation policy, QXT change, APZPEN change, readiness conclusion, or Ready / Not Ready

Permanent distinctions preserved:

- **recorded environment ≠ bound environment ≠ Production authorisation ≠ quality conclusion**
- **classification ≠ safety policy**
- **binding ≠ acceptance**
- **accepted facet ≠ complete facet**
- **accepted Baseline version ≠ complete Application**

**AB-06-A MUST NOT implement AB-06-B.** A `PRODUCTION` class on bind is identity, not dispatch authorisation.

---

## Surface

HTTP (API-only):

```text
GET    /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/environments/environments
POST   /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/environments/environments
DELETE /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/environments/environments?applicationEnvironmentId=
```

POST body: `{ "applicationEnvironmentId" }` only. The client cannot supply `category`, `safetyClass`, `baseUrl`, or credentials. Extra keys are rejected.

Service: `bindEnvironmentContext` / `unbindEnvironmentContext` / `getEnvironments`.

Permission: `qep.baseline.draft` for bind/unbind; `qep.baseline.read` for GET. Event: existing `qep.application_baseline.facet_recorded` only.

---

## Out of this slice

- AB-06-B Production Protection — design only: [APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md](./APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md)
- Environments named-facet accept
- Production dispatch restrictions, authorisation policy, QXT changes, APZPEN changes
- Readiness conclusions, Production safety conclusions, Ready / Not Ready
- Live-follow of later environment edits, `baseUrl`, credentials, or operational status
- AB-04-B / AB-04-U / Source accept
- AB-07-B, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05
- QXT / Wave 5
- Customer bind UI

---

## Judging standard

AB-06-A is correctly implemented when a draft Baseline version can record:

**These are the environment identities this version relied upon, with their recorded class. They are not authorised for Production, not complete, and not accepted.**

It has failed if APZQEP auto-harvests Application environments, copies `baseUrl` or credentials into Baseline authority, live-follows later environment edits on GET, treats `test`/`custom` as `PRODUCTION`, marks Environments `accepted` without a human naming that facet, or uses bind as Production dispatch authorisation.

---

**STOP.** Do not reopen AB-06-A. Successor: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Recon: [APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md](./APZQEP-AB-06-B-PRODUCTION-PROTECTION-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Living checkpoint: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md). Do not start Environments accept, AB-04-B, AB-04-U, Source accept, AB-07-B, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05, QXT, or Wave 5 from this freeze.
