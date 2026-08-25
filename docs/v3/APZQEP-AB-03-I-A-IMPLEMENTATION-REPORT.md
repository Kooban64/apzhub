# AB-03-I-A — Intent Statement

| Field      | Value                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                          |
| Date       | 2026-08-24                                                                                                                                              |
| Slice      | **AB-03-I-A**                                                                                                                                           |
| Authority  | Owner decision 2026-08-24 — **AB-03-I-A ACCEPTED · CLOSED · FROZEN**                                                                                    |
| Domain     | [APZQEP-AB-03-I-INTENT-AUTHORITY.md](./APZQEP-AB-03-I-INTENT-AUTHORITY.md) **ACCEPTED · FROZEN** (I1–I12)                                               |
| Successor  | [APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                               |
| Next       | [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md) — **DESIGN / RECONCILIATION ONLY**. Do not reopen A. |
| Foundation | Do not reopen. Live Postgres remains the recorded environment item.                                                                                     |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                          |
| Wave 5     | **NOT STARTED**                                                                                                                                         |

This slice gives APZQEP a truthful way to **know what the organisation intends**.

**Application → Intent Statement → provenance → Baseline Intent facet**

It does not give authority to accept that Intent. Writing is not acceptance.

**Baseline version accepted does not mean Baseline complete.** That rule is implemented in B; A does not accept versions.

---

```text
AB-03-I DOMAIN MODEL:
ACCEPTED · FROZEN

AB-03-I-A:
CLOSED · ACCEPTED · FROZEN

AB-03-I-B:
CLOSED · ACCEPTED · FROZEN

UNDERSTAND IMPLEMENTATION CHECKPOINT:
DESIGN / RECONCILIATION ONLY · AWAITING OWNER REVIEW

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

AB-02.3-AI:
DEFERRED

QEP-UX-02–09:
NOT STARTED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```

---

## Frozen behaviour

- Intent remains part of `qep-application-baseline`; no separate Intent SoR
- `IntentStatement` remains plain text plus provenance
- Application `description` is never Intent automatically
- Explicit description → Intent copy is one-shot and `IMPORTED`
- Later Application description changes do not mutate Intent
- Writing Intent sets authority to `known`, never `accepted`
- Intent `known` or `provisional` requires a non-empty statement
- Clearing Intent returns it to `missing`
- Other Baseline facets remain untouched
- AI actors cannot author authoritative Intent through this path
- Existing all-five `recordHumanAcceptance` remains unchanged
- No customer UI, IA change, AI proposal type, requirements generation or reconstruction exists in A

The outstanding live-Postgres item remains the existing production-readiness environment item. Do not reopen A for it.

---

## Delivered path

| Method | Path                                                   |
| ------ | ------------------------------------------------------ |
| GET    | `/api/v1/qep/applications/{id}/baselines/{vid}/intent` |
| PUT    | `/api/v1/qep/applications/{id}/baselines/{vid}/intent` |
| DELETE | `/api/v1/qep/applications/{id}/baselines/{vid}/intent` |

PUT body: `{ "text": "…" }` or `{ "source": "application_description" }`.

| Surface    | Location                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| Commands   | `packages/qep-application-baseline/src/commands.ts`                                                  |
| Invariants | `packages/qep-application-baseline/src/intent/`                                                      |
| Runtime    | `packages/qep-application-baseline/src/application/baseline-service.ts`                              |
| HTTP       | `apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/route.ts` |
| Event      | existing `qep.application_baseline.facet_recorded`                                                   |

---

## Explicitly not in A (delivered in B or later)

- Intent-facet human acceptance (AB-03-I-B)
- version `accepted + current` from Intent-only accept (B)
- `qep.application_intent.accepted`
- AB-03-R reconstruction or document generation
- AB-04–07
- AB-02.3-AI
- QEP-UX-02 / customer UI / IA change
- modifying all-five `recordHumanAcceptance`
- structured BRD/schema/completeness model
- QXT / Wave 5

---

**STOP.** Do not reopen A. B is implemented separately and awaits Owner review. Do not start AB-03-R because A is frozen.
