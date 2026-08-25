# QEP-UX-03 — Constrained Define Implementation Report

| Field          | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Date           | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Slice          | **QEP-UX-03 remainder — Constrained Define only**                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Authority      | Owner decision 2026-08-24 — QEP-UX-03 Constrained Define **ACCEPTED · CLOSED · FROZEN** after desktop, tablet and mobile visual review                                                                                                                                                                                                                                                                                                                                                               |
| Reconciliation | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                |
| Visual 01      | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN** composition authority                                                                                                                                                                                                                                                                                                                                                                                         |
| QEP-UX-01      | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA; secondary **Requirements · Traceability · Coverage** preserved                                                                                                                                                                                                                                                                                                                  |
| QEP-UX-02      | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                            |
| Evidence       | [docs/v3/evidence/qep-ux-03/](./evidence/qep-ux-03/) — desktop, tablet and mobile **accepted**                                                                                                                                                                                                                                                                                                                                                                                                       |
| Next           | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — Constrained Test **CLOSED · ACCEPTED · FROZEN**. Constrained Issues: [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). Does not authorise Constrained Evidence implementation. |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

## Owner freeze (2026-08-24)

Owner accepted this implementation after visual review of desktop, tablet and mobile evidence. QEP-UX-03 remainder is **CLOSED · ACCEPTED · FROZEN**.

The acceptance test that passed:

> Overview → Define feels like one continuous APZQEP Quality Engineering experience. Define answers _what have we defined this Application to do, and how well is that definition connected to verification?_ It does **not** expose a Requirements application inside the APZQEP shell.

Frozen behaviour:

- `/workspace/qep/define` is the Define heading landing
- Customer sees **Define** first, then the Quality Engineering question, then **Requirements · Traceability · Coverage** as working surfaces
- Requirements remain the SoR. Define is the customer experience
- Intent is read-only context. It is not Requirements and is never Application description
- The no-Application state is accepted as truthful behaviour. Do not manufacture requirements, traceability, coverage, completeness, scores or status where no Application context exists
- No scores, readiness indicators, invented requirements, new Baseline controls, UNDERSTAND tab, AI reconstruction, or additional workflow
- Ordinary responsive truncation in upper navigation on narrower views belongs to shell/navigation refinement. Do **not** reopen QEP-UX-03 for that work
- Six-heading IA unchanged: **Overview · Define · Test · Issues · Evidence · Release**
- **APZHUB owns the frame. APZQEP owns the workspace**

Do not reopen this slice. Do **not** start Constrained Test from this freeze. Constrained Test requires its own reconciliation and a later Owner authorisation.

---

Governing rule (frozen for this slice):

> **Requirements remain the SoR. Define is the customer experience.** It must answer: _What have we defined this Application to do, and how well is that definition connected to verification?_ It must not be a visual reskin of the Requirements module.

---

```text
REMAINING UX PROGRAMME RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

QEP-UX-01:
CLOSED · ACCEPTED · FROZEN

QEP-UX-02:
CLOSED · ACCEPTED · FROZEN

QEP-UX-03 REMAINDER — CONSTRAINED DEFINE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-04 REMAINDER — CONSTRAINED TEST:
CLOSED · ACCEPTED · FROZEN

QEP-UX-05 REMAINDER — CONSTRAINED ISSUES:
CLOSED · ACCEPTED · FROZEN

QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
IMPLEMENTED · AWAITING OWNER REVIEW

QEP-UX-07 REMAINDER:
NOT AUTHORISED

QEP-UX-09:
DEFERRED ENHANCEMENT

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

`/workspace/qep/define` is now the Define heading landing. Clicking **Define** after Overview opens a Quality Engineering work surface, not the Requirements catalogue.

The six-heading IA is unchanged. Define secondary remains **Requirements · Traceability · Coverage**. Those destinations keep their specialist URLs. Define is not added as a fourth secondary item.

The surface composes existing authoritative data only:

| Region              | Source                                                      | Honest empty                                                                                                         |
| ------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Application context | Selected Application                                        | Choose an Application; do not invent definition                                                                      |
| Intent              | Governed Intent artefact (read-only)                        | _Intent has not been established for this Baseline._ Never Application description. No editor                        |
| Requirements        | Existing definition/requirements SoR, Application-scoped    | _No requirements have been defined for this Application._                                                            |
| Traceability        | Existing trace-link SoR, related to defined requirement ids | Recorded relationships, or _no relationships recorded_ — not a failure                                               |
| Coverage            | Existing coverage dashboard                                 | Uncovered counts from real items; _coverage has not been established_ when empty. No `%` / health / definition score |

The four roles stay distinct on the page:

- Intent describes what the organisation intends.
- Requirements define expected behaviour and constraints.
- Traceability describes relationships.
- Coverage describes connection to verification.

Genuine actions open the existing Requirements, Traceability and Coverage work. Uncovered items link into the existing coverage/requirement destinations.

## What this slice deliberately did not do

- Did not generate requirements from documentation or treat extracts as requirements
- Did not start AB-03-R, AB-04, AB-06, AB-07, or AB-02.3-AI
- Did not add an Intent editor or alter Intent authority
- Did not infer Quality Context
- Did not implement environment policy
- Did not create completeness, health, quality or definition-health scores
- Did not invent BRD/SRS templates
- Did not start Constrained Test / Issues / Evidence / Release
- Did not reopen QXT or start Wave 5

If a later Owner visual requires an Intent editor or Baseline review, that is a separate slice. Overview already forbids manufacturing Review Baseline.

## Evidence / acceptance

| Criterion                                                  | Result                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| Define feels visually continuous with Overview             | Pass — same APZHUB frame, Visual 01 cards, muted canvas                 |
| Application context preserved                              | Pass                                                                    |
| Governed Intent, read-only, never Application description  | Pass                                                                    |
| Requirements from existing SoR                             | Pass — `listDefinitionRequirements`                                     |
| Traceability from existing relationships                   | Pass — `listTraceLinks`                                                 |
| Coverage from existing capability                          | Pass — coverage dashboard; uncovered is real                            |
| Missing data represented honestly                          | Pass                                                                    |
| No scores / completeness theatre                           | Pass                                                                    |
| Requirements / Traceability / Coverage operations continue | Pass — specialist URLs unchanged                                        |
| Deep links remain valid                                    | Pass — `/workspace/qep/requirements` still the Requirements destination |
| Permissions / AuthZ intact                                 | Pass — unauthenticated `/workspace/qep/define` redirects to login       |
| Desktop / tablet / mobile                                  | Pass — Playwright evidence                                              |
| QEP-UX-01 navigation regression                            | Pass                                                                    |
| QEP-UX-02 Overview regression                              | Pass                                                                    |

Evidence:

- `docs/v3/evidence/qep-ux-03/01-qep-ux-03-define-desktop.png`
- `docs/v3/evidence/qep-ux-03/02-qep-ux-03-define-tablet.png`
- `docs/v3/evidence/qep-ux-03/03-qep-ux-03-define-mobile.png`

The current demo tenant often has **Application: None**. The empty Define is truthful, not incomplete implementation.

---

## STOP

QEP-UX-03 remainder is **CLOSED · ACCEPTED · FROZEN**. Do not reopen it. Do not start Constrained Test, Issues, Evidence, Release, UX-09, or any AB slice from this freeze. Constrained Test recon: [APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md](./APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md).

```text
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

QEP-UX-07 REMAINDER:
NOT AUTHORISED

QEP-UX-09:
DEFERRED ENHANCEMENT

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

STOP
```
