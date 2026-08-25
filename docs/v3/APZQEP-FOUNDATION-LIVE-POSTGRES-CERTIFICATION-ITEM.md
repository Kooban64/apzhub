# Foundation live Postgres certification item

| Field               | Value                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status              | **CLOSED · EXECUTED · PASS** (Final Certification Pack 2026-08-25)                                                                                                 |
| Date recorded       | 2026-08-23                                                                                                                                                         |
| Date executed       | 2026-08-25                                                                                                                                                         |
| Class               | Production-readiness / certification evidence — **not** a product or architecture defect                                                                           |
| Foundation          | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN** |
| Execution authority | [APZQEP-FINAL-CERTIFICATION-PACK.md](./APZQEP-FINAL-CERTIFICATION-PACK.md) — CERTIFY ONLY                                                                          |

## Item

Execute the skipped live Postgres-backed Application Baseline persistence test (`packages/qep-application-baseline` postgres repository contract) against a valid test `DATABASE_URL`.

## Why it was open

AB-FND-02, AB-FND-03 and AB-FND-04 all observed the same fact: `DATABASE_URL` was unset in the implementation environment. In-memory repositories, SQL/RLS migrations, and tenant filters were certified. Live Postgres execution was skipped rather than faked.

Owner accepted that limitation and closed the foundation anyway.

## Rules (unchanged)

- Do **not** reopen AB-FND-01–04 to close this item.
- Do **not** manufacture credentials or weaken test isolation to obtain a PASS.
- Execute when an appropriate database test environment is available.
- Must be executed **before** the relevant production-readiness / final release gate.

## Honest current evidence

| Gate                               | Result                                                                                                                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Migrations `0165` / `0166` present | Yes                                                                                                                                                                  |
| RLS SQL present                    | Yes                                                                                                                                                                  |
| In-memory repository contract      | Pass                                                                                                                                                                 |
| Live Postgres repository contract  | **PASS** — executed 2026-08-25 during Final Certification Pack (`AB-FND-02 postgres repository` → `applies the repository contract against Postgres when available`) |

Foundation remains **CLOSED · ACCEPTED · FROZEN**. This item is closed by certification execution only — not by reopening Foundation slices.

AB-02.3-A/B/C inherit the same environment class. Their in-memory + SQL/RLS certifications remain valid. Do not reopen Foundation or AB-02.3 slices because this live contract has now passed.
