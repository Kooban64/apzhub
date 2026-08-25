# AB-03-I-B — Intent Human Authority

| Field       | Value                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status      | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                      |
| Date        | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Slice       | **AB-03-I-B**                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Authority   | Owner decision 2026-08-24 — **AB-03-I-B ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                |
| Domain      | [APZQEP-AB-03-I-INTENT-AUTHORITY.md](./APZQEP-AB-03-I-INTENT-AUTHORITY.md) **ACCEPTED · FROZEN** (I1–I12, decisions 1–10)                                                                                                                                                                                                                                                                                                           |
| Predecessor | [APZQEP-AB-03-I-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                           |
| Next        | [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md) — **ACCEPTED · CLOSED · FROZEN**. QEP-UX-02: [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**. Remaining UX: [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md). Do not start AB-03-R from this freeze. |
| Foundation  | Do not reopen. Live Postgres remains the recorded environment item. **Do not reopen AB-03-I-B for it.**                                                                                                                                                                                                                                                                                                                             |
| QXT         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                      |
| Wave 5      | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                     |

This slice completed the minimum frozen Intent Authority chain:

**Application → Intent Statement → provenance → Baseline Intent facet → human acceptance**

It does **not** implement the broader AB-07 Baseline review ceremony.

Governing lock (frozen):

> **An accepted Baseline version is an historical authority boundary, not a completeness declaration.**

---

```text
AB-03-I DOMAIN MODEL:
ACCEPTED · FROZEN

AB-03-I-A:
CLOSED · ACCEPTED · FROZEN

AB-03-I-B:
CLOSED · ACCEPTED · FROZEN

UNDERSTAND IMPLEMENTATION CHECKPOINT:
ACCEPTED · CLOSED · FROZEN

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

AB-02.3-AI:
DEFERRED

QEP-UX-02:
CLOSED · ACCEPTED · FROZEN

REMAINING UX PROGRAMME RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

QEP-UX-03 REMAINDER — CONSTRAINED DEFINE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-04 REMAINDER — CONSTRAINED TEST:
CLOSED · ACCEPTED · FROZEN

QEP-UX-05 REMAINDER — CONSTRAINED ISSUES:
CLOSED · ACCEPTED · FROZEN

QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
IMPLEMENTED · AWAITING OWNER REVIEW

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
NOT AUTHORISED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```

---

## Frozen behaviour

- `recordHumanAcceptanceOfIntent` is the specialised human authority path for Intent
- Intent acceptance changes **Intent only**
- Existing provenance remains and `HUMAN-ACCEPTED` is appended
- Documentation, Source Context, Environments and Quality Context remain unchanged
- A Baseline version may become `accepted + current` with incomplete or non-accepted facets
- Version acceptance is an **historical authority boundary**, not Baseline completeness
- Previous current versions are superseded without rewriting history
- `qep.application_intent.accepted` is the Intent-specific event
- Intent-only acceptance must not emit `qep.application_baseline.human_accepted`
- Existing all-five `recordHumanAcceptance` remains unchanged
- `mayRepresentOverallApplicationQualityPosition` retains the frozen AB-01 semantics
- AI/non-human actors cannot establish Intent authority
- No completeness state, score or implication is introduced

The existing live-Postgres certification item remains an environment/production-readiness evidence item. **Do not reopen AB-03-I-B for it.**

---

## Delivered path

| Method | Path                                                                                   |
| ------ | -------------------------------------------------------------------------------------- |
| POST   | `/api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/intent/accept` |

| Surface | Location                                                                                                    |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| Command | `recordHumanAcceptanceOfIntent` in `packages/qep-application-baseline`                                      |
| HTTP    | `apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/accept/route.ts` |
| Event   | `events/qep/application-intent-accepted/event.yaml` (`qep.application_intent.accepted`)                     |

---

**STOP.** Do not reopen B. Do not start AB-03-R or AB-04–07 from this freeze. QEP-UX-02 is separately implemented and awaits Owner review.
