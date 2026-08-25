# AB-FND-03 — Runtime Authority Service

| Field           | Value                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status          | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                    |
| Date            | 2026-08-23                                                                                                                                                                                        |
| Slice           | **AB-FND-03**                                                                                                                                                                                     |
| Authority       | Owner decision 2026-08-23 — **AB-FND-03 ACCEPTED · CLOSED · FROZEN**                                                                                                                              |
| Foundation plan | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md) **ACCEPTED · LOCKED**                                                                    |
| AB-FND-01       | [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                           |
| AB-FND-02       | [APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                           |
| Next slice      | Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. Next: **AB-02.2 DESIGN / RECONCILIATION ONLY** — [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) |
| QXT             | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                    |
| Wave 5          | **NOT STARTED**                                                                                                                                                                                   |

Owner accepts AB-FND-03 as implemented. This slice proved the authority boundary: knowledge can exist, change and inform work, but only the governed human path can establish acceptance.

The absent `DATABASE_URL` remains an environment limitation. Do not reopen AB-FND-03 solely for that.

---

```text
AB-FND-01: CLOSED · ACCEPTED · FROZEN
AB-FND-02: CLOSED · ACCEPTED · FROZEN
AB-FND-03: CLOSED · ACCEPTED · FROZEN
AB-FND-04: CLOSED · ACCEPTED · FROZEN
MINIMUM APPLICATION BASELINE FOUNDATION: COMPLETE · ACCEPTED · CLOSED · FROZEN
AB-02.2 DOMAIN DESIGN: ACCEPTED · FROZEN
AB-02.2-A: CLOSED · ACCEPTED · FROZEN
AB-02.2-B: CLOSED · ACCEPTED · FROZEN
AB-02.2-C: CLOSED · ACCEPTED · FROZEN
AB-02.2-D: CLOSED · ACCEPTED · FROZEN
AB-02.2 GOVERNED DOCUMENT ACQUISITION: COMPLETE · ACCEPTED · CLOSED · FROZEN
AB-02.3 DOMAIN MODEL: ACCEPTED · FROZEN
AB-02.3 IMPLEMENTATION: NOT STARTED

AB-03–07: NOT STARTED
QEP-UX-02–09: NOT STARTED
QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED
```

---

## Frozen runtime authority rules

- `createApplicationBaselineService` is the governed runtime authority service.
- `qep.baseline.read`, `qep.baseline.draft`, and `qep.baseline.accept` remain explicit permissions.
- No implicit operator/reader acceptance authority.
- `recordHumanAcceptance` is the sole foundation runtime path for establishing human acceptance.
- Human actor and `qep.baseline.accept` authority are required.
- AI, ingest, discovery, inference and ordinary facet mutation cannot establish `accepted`.
- Acceptance preserves provenance.
- Acceptance does not change condition.
- Acceptance does not manufacture completeness.
- Accepted historical pins are immutable.
- Platform Documents validation occurs when available.
- Platform Documents outage does not erase or invalidate already established historical authority.
- Successful and rejected governed operations remain auditable.

---

## 1. What was implemented

| Artefact                     | Location                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| Runtime service              | `packages/qep-application-baseline/src/application/baseline-service.ts`            |
| AuthZ                        | `packages/qep-application-baseline/src/application/authorization.ts`               |
| Audit / events ports         | `packages/qep-application-baseline/src/application/ports.ts`                       |
| Documents locator validation | `packages/qep-application-baseline/src/application/document-locator-validation.ts` |
| Compose                      | `packages/qep-application-baseline/src/compose.ts`                                 |
| Runtime tests                | `packages/qep-application-baseline/src/application-baseline-service.test.ts`       |
| Service manifest             | `services/qep/services/qep-application-baseline/service.yaml` (`status: active`)   |

`createApplicationBaselineService` implements the frozen `ApplicationBaselineService` contract against the FND-02 repository.

## 2. Human acceptance

Runtime `recordHumanAcceptance`:

- requires `actorKind: "human"` on both the command and the bound actor context
- requires `qep.baseline.accept`
- appends `HUMAN-ACCEPTED` provenance; does not erase earlier records
- sets version `accepted` + `current` without changing condition
- does not imply completeness
- accepted Intent is required before `mayRepresentOverallApplicationQualityPosition` can be true (satisfied when this command accepts the version’s facets, including intent)

AI cannot use this path: a non-human actor fails closed. `setFacetAuthority` cannot set `accepted`. `createItem` never writes `accepted`. Discovery/ingest locators do not establish acceptance.

Supersede/current is a runtime primitive (previous current accepted version becomes `superseded` when a new version is accepted). No review UI, inbox, notifications, diff, or reuse workflow.

## 3. AuthZ

Enforced:

- `qep.baseline.read`
- `qep.baseline.draft`
- `qep.baseline.accept`

Not granted via `qep.portfolio.operate` or `document.admin`. Operator/reader role seeds still do not include these keys.

## 4. Audit and events

Audited (success and rejected invariant/AuthZ failures):

- draft creation
- facet authority/condition changes
- Documentation Item association
- Set membership pins while mutable
- conflict recording
- human acceptance
- supersede/current transition

Payloads carry identifiers only — no document bodies.

Domain events published on success match the frozen event keys.

## 5. Platform Documents

For `platform_document` locators:

- validate document/version when a validator is available
- never substitute `currentVersionId`
- preserve pinned version/hash
- outage/unavailability does not fail closed and does not erase existing pins; new writes are recorded as `documentsValidation: unavailable`

No binary fetch or upload.

## 6. Explicitly not implemented

HTTP; UI; ingest; OCR/extraction; AI reconstruction; source acquisition; code↔docs analysis; environment execution safeguards; AB-07 ceremony; QEP-UX-02; QXT.

## 7. Certification

| Check                                                      | Result                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------- |
| `pnpm --filter @apzhub/qep-application-baseline typecheck` | Pass                                                                |
| `pnpm --filter @apzhub/qep-application-baseline lint`      | Pass                                                                |
| Baseline package tests                                     | Pass — 38 tests, 1 skipped                                          |
| Human accept with `qep.baseline.accept`                    | Pass                                                                |
| Non-human/AI accept                                        | Fail closed                                                         |
| Missing `qep.baseline.accept`                              | Fail closed                                                         |
| Cross-tenant                                               | Fail closed                                                         |
| Cross-Application                                          | Fail closed                                                         |
| Accepted pin mutation                                      | Fail closed                                                         |
| Condition independent of authority                         | Pass                                                                |
| Provenance preserved on accept                             | Pass                                                                |
| Documents not-found vs outage                              | Pass (not-found rejects new write; outage does not invalidate pins) |
| Audit events                                               | Pass                                                                |
| FND-01 contract suite                                      | Pass — 16                                                           |
| FND-02 persistence suite                                   | Pass (live Postgres still skipped)                                  |
| `qep-applications` tests                                   | Pass — 12                                                           |
| Manifest validation                                        | Pass                                                                |

Live Postgres: `DATABASE_URL` remains unset in this environment. Owner recorded that as an FND-02 environment limitation; this slice could not close it with live evidence. In-memory runtime + SQL/RLS assertions remain the certification base.

## 8. Out of this freeze

Do not reopen this slice. Foundation is closed. Next is AB-02.2 design only.

---

## STOP

```text
AB-FND-01: CLOSED · ACCEPTED · FROZEN
AB-FND-02: CLOSED · ACCEPTED · FROZEN
AB-FND-03: CLOSED · ACCEPTED · FROZEN
AB-FND-04: CLOSED · ACCEPTED · FROZEN
MINIMUM APPLICATION BASELINE FOUNDATION: COMPLETE · ACCEPTED · CLOSED · FROZEN
AB-02.2 DOMAIN DESIGN: ACCEPTED · FROZEN
AB-02.2-A: CLOSED · ACCEPTED · FROZEN
AB-02.2-B: CLOSED · ACCEPTED · FROZEN
AB-02.2-C: CLOSED · ACCEPTED · FROZEN
AB-02.2-D: CLOSED · ACCEPTED · FROZEN
AB-02.2 GOVERNED DOCUMENT ACQUISITION: COMPLETE · ACCEPTED · CLOSED · FROZEN
AB-02.3 DOMAIN MODEL: ACCEPTED · FROZEN
AB-02.3 IMPLEMENTATION: NOT STARTED

AB-03–07: NOT STARTED
QEP-UX-02–09: NOT STARTED
QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED
```
