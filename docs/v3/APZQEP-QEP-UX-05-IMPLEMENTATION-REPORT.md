# QEP-UX-05 — Constrained Issues Implementation Report

| Field          | Value                                                                                                                                                                                                                                                                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                        |
| Date           | 2026-08-24                                                                                                                                                                                                                                                                                                                                            |
| Slice          | **QEP-UX-05 remainder — Constrained Issues only**                                                                                                                                                                                                                                                                                                     |
| Authority      | Owner decision 2026-08-24 — QEP-UX-05 remainder — Constrained Issues **ACCEPTED · CLOSED · FROZEN** after implementation and certification evidence                                                                                                                                                                                                   |
| Reconciliation | [APZQEP-QEP-UX-05-CONSTRAINED-ISSUES-RECONCILIATION.md](./APZQEP-QEP-UX-05-CONSTRAINED-ISSUES-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                     |
| Visual 01      | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN** composition authority                                                                                                                                                                                                                                          |
| QEP-UX-01      | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA; Issues secondary **Defects · Quality Risk** preserved. Heading landing is the authorised Define-parallel exception.                                                                                                              |
| QEP-UX-02      | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                             |
| QEP-UX-03      | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                             |
| QEP-UX-04      | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                             |
| Evidence       | [docs/v3/evidence/qep-ux-05/](./evidence/qep-ux-05/) — desktop, tablet and mobile **accepted**. The no-Application empty Issues is accepted as truthful behaviour.                                                                                                                                                                                    |
| Next           | [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md) — Constrained Evidence **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md). Does not authorise Constrained Release implementation. |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                        |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                       |

## Owner freeze (2026-08-24)

Owner accepted this implementation from the implementation description and certification evidence. QEP-UX-05 remainder is **CLOSED · ACCEPTED · FROZEN**.

The acceptance test that passed:

> Issues is now a Quality Engineering surface, while Defects and Quality Risk remain specialist capabilities underneath it.

Frozen behaviour:

- `/workspace/qep/issues` is the Constrained Issues work surface
- Governing question: **What problems and quality risks are known for this Application, and what currently requires attention?**
- **Defects** = observed problems. **Quality Risk** = explicitly recorded Application quality risks. **Attention** = genuine actionable signals already known to APZQEP. Do not subsequently collapse these into a synthetic “Issues status”
- Issues secondary remains **Defects · Quality Risk**
- Defects and quality risks remain the specialist SoRs. Issues is the customer experience
- Absence of known defects or recorded risks is factual absence only. It must never imply that the Application is healthy, has no quality problems, or has passed quality
- No issue health, risk score, defect-density KPI, traffic light, weighted severity, readiness, completeness, or synthetic Application quality status
- Do **not** reopen QEP-UX-05 for specialist Defect Management, Risk, shell, or unrelated navigation refinement
- Six-heading IA unchanged: **Overview · Define · Test · Issues · Evidence · Release**
- **APZHUB owns the frame. APZQEP owns the workspace**

Do not reopen this slice. Do **not** start Constrained Evidence from this freeze. Constrained Evidence requires its own reconciliation and a later Owner authorisation.

---

Governing rule (frozen for this slice):

> **Defects and quality risks remain the SoRs. Issues is the customer experience.** It must answer: _What problems and quality risks are known for this Application, and what currently requires attention?_ It must not be a visual reskin of Defect Management. **No known defects must never silently become no quality problems.**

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
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
ACCEPTED · CLOSED · FROZEN (reconciliation)
IMPLEMENTATION NOT AUTHORISED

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

`/workspace/qep/issues` is now the Constrained Issues work surface. Clicking **Issues** after Test opens a Quality Engineering composition, not Defect Management.

The six-heading IA is unchanged. Issues secondary remains **Defects · Quality Risk**. Those destinations keep their specialist URLs. The heading-landing leaf is hidden from secondary, the same class of exception already accepted for Define.

The surface composes existing authoritative data only, in three distinct roles:

| Role                   | Region       | Source                                                                                                        | Honest empty                                                                                                                        |
| ---------------------- | ------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Attention              | Attention    | Overview-class critical open defects, `ready_for_retest`, and assigned-to-you defects, Application-associated | _Nothing currently requires attention._ — not a health score                                                                        |
| Observed problems      | Defects      | `listDefects`, filtered by `application.resolver.isAssociated(projectId)`                                     | _No defects are recorded for this Application. That does not establish that the Application has no quality problems or is healthy._ |
| Recorded quality risks | Quality Risk | `listQualityRisks(applicationId)`                                                                             | _No quality risks have been recorded for this Application. Risks are recorded explicitly; they are not inferred from defects._      |

The three roles stay distinct. There is no issue health, risk score, defect-density KPI, traffic light, weighted severity, readiness, completeness, or synthetic Application quality status.

Genuine actions open the existing Defects and Quality Risk work. Attention items, when they exist, link into existing defect detail.

Uncovered requirements remain in Define. Assigned/in-progress executions remain in Test. Evidence, Gates and Release stay out.

## What this slice deliberately did not do

- Did not reskin Defect Management as the Issues product
- Did not fold Evidence or Gates into Issues
- Did not add a third secondary nav item
- Did not infer quality risks from defects, executions, coverage or documentation
- Did not infer Quality Context
- Did not treat absence of defects as failed quality or as proof the Application is healthy
- Did not start Constrained Evidence or Constrained Release
- Did not start AB-03-R, AB-04–07, AB-02.3-AI, QXT or Wave 5
- Did not reopen QEP-UX-01–04 architecture

## Certification

| Check                                                         | Result                                                           |
| ------------------------------------------------------------- | ---------------------------------------------------------------- |
| Unit: `qep-issues-model.test.ts`                              | Pass                                                             |
| Unit: `qep-issues-view.test.tsx`                              | Pass                                                             |
| Unit: `compose-qep-sidebars.test.ts` (Issues heading landing) | Pass                                                             |
| Playwright: `apzqep-qep-ux-05-issues.spec.ts`                 | Pass — desktop, tablet, mobile, AuthZ, specialist deep link, axe |
| Visual                                                        | [docs/v3/evidence/qep-ux-05/](./evidence/qep-ux-05/)             |

The truthful no-Application empty Issues is accepted certification behaviour, as it was for Test. It must not be read as incomplete implementation.

QEP-UX-01 heading-click for Issues now lands on `/workspace/qep/issues`. Direct `/workspace/qep/defects` remains the specialist Defects destination.

## STOP

QEP-UX-05 remainder is **CLOSED · ACCEPTED · FROZEN**. Do not reopen it. Constrained Evidence: [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md). Do not implement Constrained Release, UX-09, or any AB slice from this freeze.

```text
QEP-UX-05 REMAINDER — CONSTRAINED ISSUES:
CLOSED · ACCEPTED · FROZEN

QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
ACCEPTED · CLOSED · FROZEN (reconciliation)
IMPLEMENTATION NOT AUTHORISED

AB-03-R / AB-04–07 / AB-02.3-AI / QXT / WAVE 5:
UNTOUCHED

STOP
```
