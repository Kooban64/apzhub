# QC-A — Quality Context Bind API

| Field      | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Date       | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Slice      | **QC-A**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Authority  | Owner decision 2026-08-24 — QC-A **ACCEPTED · CLOSED · FROZEN**. Satisfies QC1–QC12 and Owner Decisions 1–12. Do not reopen for later UX, Quality Graph, Release, Evidence association redesign, or general Quality Context enhancement.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Domain     | [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Sequencing | [APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md](./APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Successor  | [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**. AB-04 / AB-06 recon: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not reopen QC-A. |
| Service    | `qep-application-baseline` — no Quality Context SoR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Wave 5     | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

This slice gives a draft Application Baseline version a truthful way to record **which governed QE identities it relied upon**.

**Existing QE SoR identities → explicit bind/unbind → Quality Context facet (`missing` ↔ `known`) → historical pin where the SoR has one**

It does not copy QE state. It does not live-follow Application association. It does not accept the facet. Binding is not a quality conclusion.

**Quality Context is the governed record of which QE identities an Application Baseline relied upon — not a copy, live inventory, graph, or quality conclusion.**

QC-A closes Quality Context **binding** for the minimum chain. It does **not** mean Quality Context has been human-accepted on any Application Baseline.

---

```text
QUALITY CONTEXT BINDING DOMAIN:
ACCEPTED · FROZEN

QC1–QC12:
ACCEPTED · FROZEN

OWNER DECISIONS 1–12:
ACCEPTED

QC-A:
CLOSED · ACCEPTED · FROZEN

THIN AB-07:
ACCEPTED · CLOSED · FROZEN

AB-07-A:
CLOSED · ACCEPTED · FROZEN
IMPLEMENTATION NOT AUTHORISED FROM THIS FILE

AB-04 / AB-06:
NOT AUTHORISED

QEP-UX-07 IMPLEMENTATION:
NOT AUTHORISED

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP
```

---

## Frozen behaviour

- Quality Context remains a facet of `qep-application-baseline`; no Quality Context SoR, ID prefix, or Graph
- Closed first-slice kinds only: `requirement`, `requirement_baseline`, `test_plan`, `test_suite`, `test_case`, `test_run`, `defect`, `quality_risk`, `evidence`, `quality_gate`, `gate_evaluation`
- Bind/unbind are explicit. There is no auto-harvest of tenant or Application-associated objects
- Bind requires an existing association to this Application. Refuse when that cannot be established. Do not add `applicationId` to Evidence
- Where the source SoR has a version/revision/evaluation/integrity identity, QC-A stores that identity as a pin pointer. Pins are not copied documents
- Bind sets authority to `known`, never `accepted`. Last unbind returns the facet to `missing`
- `known` or `provisional` with empty `objects[]` is forbidden
- Draft-only mutation. Accepted/superseded versions stay frozen
- AI actors cannot bind
- Existing all-five `recordHumanAcceptance` is retired (AB-07-A) and is not “the bound set was reviewed.”
- No customer bind UI. Overview bound-count copy is unchanged

---

## Delivered path

| Method | Path                                                                                    |
| ------ | --------------------------------------------------------------------------------------- |
| GET    | `/api/v1/qep/applications/{id}/baselines/{vid}/quality-context/objects`                 |
| POST   | `/api/v1/qep/applications/{id}/baselines/{vid}/quality-context/objects`                 |
| DELETE | `/api/v1/qep/applications/{id}/baselines/{vid}/quality-context/objects?kind=&objectId=` |

GET already also returns `facets.quality_context` on the Baseline version. POST body: `{ "kind": "…", "objectId": "…" }`. Pin identity is resolved from the source SoR, not supplied by the client.

| Surface                 | Location                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Commands                | `packages/qep-application-baseline/src/commands.ts`                                                                   |
| Vocabulary / invariants | `packages/qep-application-baseline/src/quality-context/`                                                              |
| Runtime                 | `packages/qep-application-baseline/src/application/baseline-service.ts`                                               |
| Lookup port             | `QualityContextObjectLookup` in `packages/qep-application-baseline/src/application/ports.ts`                          |
| Production lookup       | `apps/web/lib/qep/quality-context-object-lookup.ts`                                                                   |
| HTTP                    | `apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/quality-context/objects/route.ts` |
| Event                   | existing `qep.application_baseline.facet_recorded`                                                                    |

---

## Association honesty (production lookup)

The lookup port stays on the Baseline service. `apps/web` reads existing SoRs and returns only `resolved` / `not_found` / `not_associated` plus an optional pin identity. It does not copy titles, status, bytes, or Graph.

| Kind                                                  | Association                                                                                                    | Pin when present                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `requirement`                                         | `projectId` via existing Application context resolver                                                          | latest content version id                |
| `requirement_baseline`                                | every member requirement’s `projectId` through the same resolver; empty or mixed membership → `not_associated` | existing integrity fingerprint           |
| `test_plan` / `test_suite` / `test_case` / `test_run` | native `applicationId`                                                                                         | `test_case` uses `definitionVersion`     |
| `defect`                                              | `projectId` via the same resolver                                                                              | none required                            |
| `quality_risk` / `quality_gate` / `gate_evaluation`   | native `applicationId`                                                                                         | gate definition `version`; evaluation id |
| `evidence`                                            | existing `projectId` resolver. Postgres only in production lookup; memory HTTP tests inject the lookup port    | evidence `version`                       |

Requirement Baseline has no native Application field. Tenant-wide bind is refused. HTTP tests inject `setQualityContextLookupForTests` because memory Requirements persistence may be a split store versus the gateway.

---

## Explicitly not in QC-A

- Thin AB-07 (facet-scoped human accept of Quality Context)
- Customer bind/review UI, Define/Test/Issues/Evidence “add to Baseline”
- Auto-harvest, live-follow, bulk “bind everything currently listed”
- Copied QE state, Quality Graph, coverage metrics, documentation/source/environment kinds
- Certification records as Quality Context
- `applicationId` on Evidence
- AB-04, AB-06, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05
- QXT / Wave 5

---

## Judging standard

QC-A is correctly implemented when a draft Baseline version can record:

**These are the governed QE identities (and, where they exist, the SoR revisions) this version relied upon.**

It has failed if the Baseline contains copied requirement text, live defect counts, a Graph of everything associated with the Application, inferred completeness, or an `accepted` Quality Context facet that nobody reviewed.

---

**STOP.** Do not reopen QC-A. AB-07-A is **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06 recon is **ACCEPTED · CLOSED · FROZEN**. AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not start AB-07-B from this freeze.
