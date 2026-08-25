# QEP-UX-04 — Constrained Test Implementation Report

| Field          | Value                                                                                                                                                                                                                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                          |
| Date           | 2026-08-24                                                                                                                                                                                                                                                                                                                                              |
| Slice          | **QEP-UX-04 remainder — Constrained Test only**                                                                                                                                                                                                                                                                                                         |
| Authority      | Owner decision 2026-08-24 — QEP-UX-04 Constrained Test **ACCEPTED · CLOSED · FROZEN** after implementation and certification evidence                                                                                                                                                                                                                   |
| Reconciliation | [APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md](./APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                           |
| Visual 01      | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN** composition authority                                                                                                                                                                                                                                            |
| QEP-UX-01      | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA; Test secondary **Overview · Cases · Suites · Plans · Executions · Explore** preserved                                                                                                                                              |
| QEP-UX-02      | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                               |
| QEP-UX-03      | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                               |
| Evidence       | [docs/v3/evidence/qep-ux-04/](./evidence/qep-ux-04/) — desktop, tablet and mobile **accepted**. The no-Application empty Test is accepted as truthful behaviour.                                                                                                                                                                                        |
| Next           | [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — Constrained Issues **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). Does not authorise Constrained Evidence implementation. |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                          |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                         |

## Owner freeze (2026-08-24)

Owner accepted this implementation from the implementation description and certification evidence. QEP-UX-04 remainder is **CLOSED · ACCEPTED · FROZEN**.

The acceptance test that passed:

> Overview → Define → Test now reads as one APZQEP Quality Engineering journey, rather than handing the customer into a conventional test-management catalogue.

Frozen behaviour:

- `/workspace/qep/test` is the Constrained Test work surface
- Governing question: **How are we verifying this Application, and what verification is actually in progress or recorded?**
- **Verification definition** (Cases, Suites, Plans) stays distinct from **Verification activity** (Executions). Do not subsequently collapse these into a synthetic Testing status
- Test secondary remains **Overview · Cases · Suites · Plans · Executions · Explore**
- Cases, suites, plans and executions remain the SoRs. Test is the customer experience
- The truthful no-Application state is accepted behaviour. Absence of cases, suites, plans or executions is factual information and must not automatically become failed quality
- No pass-rate, completeness, health, traffic-light, weighted-status or progress KPI
- Do **not** reopen QEP-UX-04 for unrelated shell, specialist designer, execution, or navigation refinement
- Six-heading IA unchanged: **Overview · Define · Test · Issues · Evidence · Release**
- **APZHUB owns the frame. APZQEP owns the workspace**

Do not reopen this slice. Do **not** start Constrained Issues from this freeze. Constrained Issues requires its own reconciliation and a later Owner authorisation.

---

Governing rule (frozen for this slice):

> **Cases, suites, plans and executions remain the SoRs. Test is the customer experience.** It must answer: _How are we verifying this Application, and what verification is actually in progress or recorded?_ It must not be a visual reskin of the Cases/Suites catalogue. Verification definition/planning must stay distinct from verification activity/results.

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

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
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

`/workspace/qep/test` is now the Constrained Test work surface. Clicking **Test** after Define opens a Quality Engineering composition, not a Cases/Suites destination catalogue.

The six-heading IA is unchanged. Test secondary remains **Overview · Cases · Suites · Plans · Executions · Explore**. Those destinations keep their specialist URLs. Executions and Explore family catalogues are unchanged.

The surface composes existing authoritative data only, in two distinct bands:

| Band                    | Region     | Source                                                                                                         | Honest empty                                                                                  |
| ----------------------- | ---------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Verification definition | Cases      | `listTestCases(applicationId)`                                                                                 | _No test cases have been defined for this Application._                                       |
| Verification definition | Suites     | `listTestSuites(applicationId)`                                                                                | _No suites are recorded for this Application._ — not a failure                                |
| Verification definition | Plans      | `listTestPlans(applicationId)`                                                                                 | _No test plans have been defined for this Application._                                       |
| Verification activity   | Executions | `listPresentedExecutions(applicationId)` plus assigned executions already used by Overview, Application-scoped | _Verification has not been executed from the available cases and plans._ — not failed quality |
| Specialist destination  | Explore    | Existing Explore path; optional `listExploratorySessions(applicationId)` count                                 | Specialist destinations exist; unused sessions are not a failure                              |

Environment classification is restated as read-only chrome context. It is not execution permission and does not start AB-06.

The five roles stay distinct. There is no “Testing status”, pass rate, completeness, health score, traffic light, weighted status, average progress, or `progressPercent` landing KPI.

Genuine actions open the existing Cases, Suites, Plans, Executions and Explore work. In-flight or assigned executions, when they exist, link into existing execution detail.

## What this slice deliberately did not do

- Did not expose QXT
- Did not generate tests from requirements or documentation
- Did not start AB-03-R, AB-04, AB-06, AB-07, or AB-02.3-AI
- Did not implement environment execution policy or Quality Context binding
- Did not redesign Cases / Suites / Plans / Executions / Explore specialist internals
- Did not start Constrained Issues, Evidence, or Release
- Did not reopen QXT or start Wave 5
- Did not hide the frozen Test Overview secondary item

## Evidence / acceptance

| Criterion                                               | Result                                                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Test feels visually continuous with Overview and Define | Pass — same APZHUB frame, Visual 01 cards, muted canvas                                      |
| Application context preserved                           | Pass                                                                                         |
| Definition kept distinct from activity                  | Pass — separate Verification definition / Verification activity bands                        |
| Cases / Suites / Plans / Executions from existing SoRs  | Pass                                                                                         |
| Assigned / in-progress executions are genuine           | Pass — Overview-class assigned executions, Application-scoped                                |
| Missing data represented honestly                       | Pass                                                                                         |
| No scores / completeness / pass-rate theatre            | Pass                                                                                         |
| Specialist operations continue                          | Pass — specialist URLs unchanged                                                             |
| Deep links remain valid                                 | Pass — `/workspace/qep/test-specifications` still Cases                                      |
| Permissions / AuthZ intact                              | Pass — unauthenticated `/workspace/qep/test` redirects to login                              |
| Desktop / tablet / mobile                               | Pass — Playwright evidence                                                                   |
| QEP-UX-01 navigation regression                         | Pass — Test heading no longer a destination catalogue; Release composition landing unchanged |
| QEP-UX-02 / QEP-UX-03 regression                        | Pass                                                                                         |

Evidence:

- `docs/v3/evidence/qep-ux-04/01-qep-ux-04-test-desktop.png`
- `docs/v3/evidence/qep-ux-04/02-qep-ux-04-test-tablet.png`
- `docs/v3/evidence/qep-ux-04/03-qep-ux-04-test-mobile.png`

The current demo tenant may still have **Application: None**. The empty Test is truthful, not incomplete implementation.

---

## STOP

QEP-UX-04 remainder is **CLOSED · ACCEPTED · FROZEN**. Do not reopen it. Constrained Issues: [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). Do not start Constrained Evidence implementation, Release, UX-09, or any AB slice from this freeze.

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

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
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

STOP FOR OWNER REVIEW
```
