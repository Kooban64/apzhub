# AB-04-A — Source Identity Bind

| Field         | Value                                                                                                                                                                                                                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                 |
| Date          | 2026-08-24                                                                                                                                                                                                                                                                                     |
| Slice         | **AB-04-A**                                                                                                                                                                                                                                                                                    |
| Authority     | Owner decision 2026-08-24 — AB-04-A **CLOSED · ACCEPTED · FROZEN**. The implementation is accepted against the frozen AB-04 / AB-06 reconciliation and S1–S12. Do not reopen for acquisition, source understanding, Source acceptance, UI, SCM functionality, or Release presentation.         |
| Domain        | [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. S1–S12 **ACCEPTED · FROZEN**.                                                                                   |
| QC-A analogue | [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Binding pattern copied; QC-A not reopened.                                                                                                                                    |
| AB-07-A       | [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Unchanged.                                                                                                                                                              |
| Successor     | [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not reopen AB-06-B from this freeze. |
| Service       | `qep-application-baseline` — no Source Context SoR, no AB-04 service, no SCM product                                                                                                                                                                                                           |
| QXT           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                 |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                                                                                                                |

This slice gives a draft Application Baseline version a truthful way to record **which already-linked Application repository identities it relied upon**.

**Application repository → explicit Baseline bind → honest revision pin where available → Source Context `known` → later human authority**

It does not acquire source. It does not follow HEAD after bind. It does not understand source. It does not accept the facet. Binding is not a quality conclusion.

**Source Context is the governed record of which source identities an Application Baseline relied upon — not a clone, live inventory, graph, or accepted corpus.**

AB-04-A closes Source Context **identity bind** for the minimum chain. It does **not** mean Source has been acquired, understood, or human-accepted on any Application Baseline.

---

```text
AB-04 / AB-06 RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

S1–S12:
ACCEPTED · FROZEN

AB-04-A:
CLOSED · ACCEPTED · FROZEN

AB-06-A:
CLOSED · ACCEPTED · FROZEN

AB-06-B:
CLOSED · ACCEPTED · FROZEN
NOT AUTHORISED FROM THIS SLICE

AB-04-B / AB-04-U / SOURCE ACCEPT:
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

- Source Context remains a facet of `qep-application-baseline`; no Source Context SoR, ID prefix, Graph, or SCM product
- Bind/unbind are explicit. There is no auto-harvest of Application repository links
- Bind requires an already-linked Application repository. Unlinked identities are `not_found`; links on another Application are `not_associated`
- Where a commit/revision SHA can be established honestly at bind time, AB-04-A stores that identity as a pin pointer. `defaultBranch`, `HEAD`, branch names, and provider placeholders are never pins
- Bind stores the pin once. GET does not re-resolve. Re-bind of the same `scmRepositoryId` may refresh the pin; that is a new bind action, not live-follow
- If no honest SHA exists, bind the repository identity without fabricating one
- Bind sets authority to `known`, never `accepted`. Last unbind returns the facet to `missing`
- `known` or `provisional` with empty `repositories[]` is forbidden, including `setFacetAuthority` / PATCH facets
- Draft-only mutation. Accepted/superseded versions stay frozen
- AI actors cannot bind
- Existing all-five `recordHumanAcceptance` remains retired (AB-07-A)
- No customer bind UI. Overview bound-count copy is unchanged
- No Source named-facet accept, acquisition, clone, inclusion/exclusion, source understanding, AB-06-B, QXT, or Wave 5

Permanent distinctions preserved:

- **linked source ≠ bound source ≠ acquired source ≠ understood source ≠ accepted source**
- **binding ≠ acceptance**
- **accepted facet ≠ complete facet**
- **accepted Baseline version ≠ complete Application**

---

## Surface

HTTP (API-only):

```text
GET    /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/source-context/repositories
POST   /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/source-context/repositories
DELETE /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/source-context/repositories?scmRepositoryId=
```

POST body: `{ "scmRepositoryId" }` and/or `{ "applicationRepositoryId" }`. The client cannot supply a SHA. Extra keys are rejected.

Service: `bindSourceContextRepository` / `unbindSourceContextRepository` / `getSourceContext`.

Permission: `qep.baseline.draft` for bind/unbind; `qep.baseline.read` for GET. Event: existing `qep.application_baseline.facet_recorded` only.

---

## Certification (as accepted)

Targeted Vitest at freeze:

- `packages/qep-application-baseline/src/source-context/source-context.test.ts` — 9 passed
- `packages/qep-application-baseline/src/qep-application-baseline.test.ts` — 17 passed
- `packages/qep-application-baseline/src/application-baseline-service.test.ts` — 39 passed (Intent-B mixed-state no longer marks empty Source `provisional`)
- `packages/qep-application-baseline/src/quality-context/quality-context.test.ts` — 8 passed
- `packages/qep-application-baseline/src/application-baseline-persistence.test.ts` — 18 passed, 1 skipped
- `apps/web/lib/api/v1/handlers/qep-application-baselines.test.ts` — QC-A, AB-07-A, Intent-B, AB-04-A

`@apzhub/qep-application-baseline` `tsc --noEmit` passed.

Empty Source `known` / `provisional` via PATCH fail closed. Intent-B still accepts Intent only; Source remains `missing` unless bound.

---

## Out of this slice

- AB-06-A Environment Identity Bind — separately implemented; reported in [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md)
- AB-06-B Production Protection
- AB-04-B acquisition / clone / inclusion-exclusion
- AB-04-U source understanding
- Source named-facet accept
- Environments accept
- AB-07-B, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05
- QXT / Wave 5
- Customer bind UI

---

## Judging standard

AB-04-A is correctly implemented when a draft Baseline version can record:

**These are the source identities (and, where they exist, the revision pins) this version relied upon. They are not understood, not complete, and not accepted.**

It has failed if APZQEP clones trees by default, treats the live proxy as a corpus, auto-harvests setup links, fabricates SHAs from `defaultBranch`, live-follows HEAD on GET, or marks Source `accepted` without a human naming that facet.

---

**STOP.** Do not reopen AB-04-A. AB-06-A is **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not start AB-04-B, AB-04-U, Source accept, Environments accept, AB-07-B, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05, QXT, or Wave 5 from this freeze.
