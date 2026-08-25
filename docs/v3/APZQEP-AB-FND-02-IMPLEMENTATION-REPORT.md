# AB-FND-02 — Persistence and Repository Foundation

| Field      | Value                                                                                                                                                                                                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                  |
| Date       | 2026-08-23                                                                                                                                                                                                                                                                                      |
| Slice      | **AB-FND-02**                                                                                                                                                                                                                                                                                   |
| Authority  | Owner decision 2026-08-23 — **AB-FND-02 ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                            |
| AB-FND-01  | [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                         |
| Next slice | Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. Live Postgres: [certification item](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md). Next: **AB-02.2 DESIGN / RECONCILIATION ONLY** — [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                  |
| Wave 5     | **NOT STARTED**                                                                                                                                                                                                                                                                                 |

Owner accepts AB-FND-02 as implemented. Persistence-only boundary was respected. The skipped live Postgres test caused by absent `DATABASE_URL` is recorded as [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md). Do not reopen this slice solely for that.

---

## Frozen

- persistence for Application Baseline versions
- facet state and provenance persistence
- Documentation Items
- Documentation Sets
- immutable membership pins
- governed locator revision/version/hash context
- conflict persistence
- tenant RLS
- Application isolation
- `rbl_` rejection
- condition/authority separation
- provenance preservation
- fail-closed historical pin immutability

`qep_application` remains the Application identity SoR and is not extended with Baseline authority columns.

`RecordHumanAcceptanceCommand` remained contract-only in this slice (runtime is AB-FND-03).

## Certification evidence (stands)

- typecheck / lint PASS
- persistence + SQL/RLS/journal tests PASS
- Application identity tests PASS
- no HTTP/UI/runtime accept in this freeze
- live Postgres apply skipped: `DATABASE_URL` unset — environment limitation

Artefacts remain: `packages/config/src/db/qep-application-baseline-schema.ts`, migrations `0165`/`0166`, repositories in `@apzhub/qep-application-baseline`.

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
STOP
```
