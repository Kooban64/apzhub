# QEP-UX-02 — Constrained Overview Implementation Report

| Field      | Value                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                        |
| Date       | 2026-08-24                                                                                                                            |
| Slice      | **QEP-UX-02** — Constrained Overview only                                                                                             |
| Authority  | Owner decision 2026-08-24 — **QEP-UX-02 ACCEPTED · CLOSED · FROZEN**                                                                  |
| Checkpoint | [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md) — **ACCEPTED · CLOSED · FROZEN**   |
| Visual 01  | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN** composition authority                          |
| QEP-UX-01  | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA/nav; not reopened |
| Evidence   | [docs/v3/evidence/qep-ux-02/](./evidence/qep-ux-02/)                                                                                  |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                        |
| Wave 5     | **NOT STARTED**                                                                                                                       |

## Owner freeze (2026-08-24)

Owner accepted this implementation and recorded QEP-UX-02 **CLOSED · ACCEPTED · FROZEN**.

Frozen behaviour:

- `/workspace/qep` is the APZQEP Quality Engineering front door
- Overview presents actual Application/Baseline state only
- Five Baseline facets: **Intent · Documentation · Source Context · Environments · Quality Context**
- Authority: **missing · known · provisional · accepted**
- **Accepted does not mean complete**
- Intent uses the governed Intent artefact and never silently substitutes Application description
- Documentation presents governed/understood/observed state without converting condition into a score
- Source references must not be represented as source understanding
- Environment classification must not be represented as environment safety
- **PRODUCTION remains explicit**
- Quality Context must not be inferred from unrelated QEP records
- Needs Attention uses real signals only
- Continue Work remains contextual and must not collapse back to Continue Testing
- Release information uses existing authoritative information only
- Missing capability is represented honestly rather than hidden behind synthetic UI
- No completeness percentage, quality score, health score, traffic light or synthetic readiness score
- No Review Baseline ceremony is manufactured by Overview
- Six-heading IA: **Overview · Define · Test · Issues · Evidence · Release**
- **APZHUB owns the frame. APZQEP owns the workspace**
- The truthful no-Application state is accepted behaviour and is not an implementation defect

Do not reopen this slice. Do not start QEP-UX-03–09 from this freeze.

---

Governing rule (frozen for this slice):

> **QEP-UX-02 must present the truth of the current Baseline, not compensate for missing capability by inventing status, scores or workflow.**

It does **not** implement AB-03-R, AB-04–07, AB-02.3-AI, PDF/DOCX/OCR, source understanding, Quality Context rearchitecture, QXT, or an UNDERSTAND tab.

---

```text
UNDERSTAND IMPLEMENTATION CHECKPOINT:
ACCEPTED · CLOSED · FROZEN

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

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

AB-02.3-AI:
DEFERRED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED
```

---

## What changed

`/workspace/qep` and `/workspace/qep/home` no longer render the test-management Command Centre.

The Overview now composes:

**Application context + Baseline truth + real attention + continue work + release context**

inside the frozen authenticated shell:

**APZHUB owns the frame. APZQEP owns the workspace.**

**Overview · Define · Test · Issues · Evidence · Release** is unchanged. The section-context band is unchanged. There is no UNDERSTAND heading.

---

## Honest Baseline presentation

When an Application is selected, Overview shows the five facets with their actual authority states:

**missing · known · provisional · accepted**

Customer-facing sense:

| Authority   | Sentence                      |
| ----------- | ----------------------------- |
| missing     | This remains unknown.         |
| known       | I know this.                  |
| provisional | I only know part of this.     |
| accepted    | This has been human accepted. |

**Accepted ≠ complete.** Version status may be accepted/current while other facets remain missing. No completeness %, quality score, health score, traffic lights, or synthetic readiness score.

### Intent

Uses the real Intent artefact (`GET .../baselines/current` and `GET .../intent`). Application `description` is never shown as Intent. No Intent editor.

### Documentation

Summarises governed items, inspections, understood content, observations, uninspectable material, and condition **as condition, not as a score**. Raw engineering/debug records are not exposed.

### Source Context

If only Application repository links exist, Overview says they are **linked in Application setup**, not Baseline source, and **not understood**. If no Baseline source exists, it shows **missing**. No clone. No AB-04.

### Environments

Shows real Application environment records. **PRODUCTION** is explicit via the existing chrome label. Classification is not safety policy. Overview does not say Production is protected because it is classified.

### Quality Context

Uses only objects bound on the Baseline facet. Unrelated requirements/tests/evidence are **not inferred** as Baseline Quality Context.

### Review baseline

Omitted. There is no honest customer review destination yet. All-five accept and Intent-only accept are not Overview actions. No accidental AB-07.

---

## Attention, Continue work, Release

- **Needs your attention** uses real defect / retest / uncovered-requirement / assigned-work APIs. Rows are omitted when the signal does not exist. No fake counts.
- **Continue work** resumes genuine current work when it exists. The product does not default to **Continue testing**.
- **Release** shows an existing readiness snapshot only. No invented Release aggregate. The card is omitted when no snapshot exists.

When no Application is selected, Overview does not invent a baseline, environment, or release.

---

## Certification

| Check                                                  | Result                                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Overview is not the old Command Centre                 | Pass — heading, Helpful links, Quality at a glance, and Continue testing are gone        |
| Real Application context                               | Pass — selector + honest empty state                                                     |
| Real Intent authority                                  | Pass — Intent facet/API; description never used                                          |
| Real Documentation state                               | Pass — items/extractions/observations/condition                                          |
| Source honest about reference vs understanding         | Pass                                                                                     |
| Environment classification honest; PRODUCTION explicit | Pass — existing chrome + Overview copy                                                   |
| Quality Context not inferred                           | Pass                                                                                     |
| Missing/provisional facets render                      | Pass                                                                                     |
| No score/completeness theatre                          | Pass                                                                                     |
| Attention real data only                               | Pass                                                                                     |
| Continue work contextual                               | Pass                                                                                     |
| No fake release object                                 | Pass                                                                                     |
| No AB-04/06/07 leak                                    | Pass — Review baseline omitted; no clone; no policy                                      |
| Desktop / tablet / mobile                              | Pass — Playwright evidence                                                               |
| Accessibility                                          | Pass — axe on Overview body; contrast fix on greeting subtitle                           |
| AuthZ / tenant isolation                               | Pass — unauthenticated `/workspace/qep` redirects to login; APIs remain permission-gated |
| QEP-UX-01 regression                                   | Pass — six headings, section-context band, Test/Release composition                      |

Evidence:

- `docs/v3/evidence/qep-ux-02/01-qep-ux-02-overview-desktop.png`
- `docs/v3/evidence/qep-ux-02/02-qep-ux-02-overview-tablet.png`
- `docs/v3/evidence/qep-ux-02/03-qep-ux-02-overview-mobile.png`

The current demo tenant has **Application: None**. That empty Overview is truthful, not incomplete implementation.

---

## What this slice deliberately did not do

- Did not start AB-03-R, AB-04, AB-05, AB-06, or AB-07
- Did not start AB-02.3-AI, PDF/DOCX/OCR, or source understanding
- Did not add an Intent editor or documentation ingest UI
- Did not change the six-heading IA
- Did not reopen QXT or start Wave 5
- Did not invent completeness, scores, traffic lights, or a Release object

---

## STOP

QEP-UX-02 is **CLOSED · ACCEPTED · FROZEN**. Do not start Constrained Test or any AB slice from this report. Remaining UX programme: [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Constrained Test recon: [APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md](./APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md).

```text
UNDERSTAND IMPLEMENTATION CHECKPOINT:
ACCEPTED · CLOSED · FROZEN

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

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

AB-02.3-AI:
DEFERRED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```
