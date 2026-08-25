# AB-FND-01 — Contracts and Service Authority Foundation

| Field           | Value                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status          | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                    |
| Date            | 2026-08-23                                                                                                                                                                                        |
| Slice           | **AB-FND-01**                                                                                                                                                                                     |
| Authority       | Owner decision 2026-08-23 — **AB-FND-01 ACCEPTED · FROZEN**                                                                                                                                       |
| Foundation plan | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md) **ACCEPTED · LOCKED**                                                                    |
| AB-01           | [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) **DOMAIN MODEL ACCEPTED · FROZEN**                                                     |
| AB-02           | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) **DOMAIN MODEL ACCEPTED · FROZEN**                                                                   |
| Next slice      | Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. Next: **AB-02.2 DESIGN / RECONCILIATION ONLY** — [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) |
| QXT             | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                    |
| Wave 5          | **NOT STARTED**                                                                                                                                                                                   |

Owner accepts AB-FND-01 as implemented. This slice established one Platform Service boundary, formalised contracts, IDs, permissions and event vocabulary, preserved separation from `qep-applications`, `rbl_` Requirement Baselines and Platform Documents, and stopped before persistence/runtime/API/UI. `RecordHumanAcceptanceCommand` remains contract-only.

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

## Frozen decisions

- `qep-application-baseline` is the authoritative Platform Service boundary
- Application Baseline + Documentation Item/Set contracts live in one service
- ID prefixes: `abl_` · `ads_` · `adi_` · `adc_`
- `rbl_` remains reserved for Requirement Baseline and is not valid as Application Baseline identity
- Platform Documents reused by pinned reference, not copied
- Baseline permissions catalogued, not granted to operator/reader roles:
  - `qep.baseline.read`
  - `qep.baseline.draft`
  - `qep.baseline.accept`
- `RecordHumanAcceptanceCommand` remains a contract only at this stage
- No runtime acceptance exists yet

## Certification evidence (stands)

- typecheck PASS
- lint PASS
- 16 contract tests PASS
- manifests valid
- existing Application identity tests PASS
- no persistence/HTTP/UI leakage in the FND-01 freeze (persistence was added later in AB-FND-02)

Do not reopen this slice. Persistence is AB-FND-02.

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
