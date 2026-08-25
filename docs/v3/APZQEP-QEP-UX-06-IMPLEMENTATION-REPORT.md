# QEP-UX-06 — Constrained Evidence Implementation Report

| Field          | Value                                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                              |
| Date           | 2026-08-24                                                                                                                                                                                                                                                                                  |
| Slice          | **QEP-UX-06 remainder — Constrained Evidence only**                                                                                                                                                                                                                                         |
| Authority      | Owner decision 2026-08-24 — QEP-UX-06 Constrained Evidence Reconciliation **ACCEPTED · CLOSED · FROZEN**; QEP-UX-06 remainder implementation **ACCEPTED · CLOSED · FROZEN**. Do not reopen for Explorer, Collections, Capture, provenance, integrity, backend redesign, or `applicationId`. |
| Reconciliation | [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                       |
| Visual 01      | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN** composition authority                                                                                                                                                                                |
| QEP-UX-01      | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA. Evidence heading lands on `/workspace/qep/evidence`. No new Evidence secondary row.                                                                                    |
| QEP-UX-02      | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                   |
| QEP-UX-03      | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                   |
| QEP-UX-04      | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                   |
| QEP-UX-05      | [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                   |
| Evidence       | [docs/v3/evidence/qep-ux-06/](./evidence/qep-ux-06/)                                                                                                                                                                                                                                        |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                              |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                                             |

Governing rule for this slice:

> **Evidence records remain the SoR. Evidence is the customer experience.** It must answer: _What proof is recorded for this Application, and what is that recorded proof actually associated with?_ It must not be a visual reskin of the Evidence Management workbench, a document library, or a generic upload centre. **Evidence is proof. Documentation is Application knowledge. Authority is human acceptance.** None automatically implies either of the others.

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

`/workspace/qep/evidence` is now the Constrained Evidence work surface. Clicking **Evidence** after Issues opens a Quality Engineering composition, not Evidence Management.

The six-heading IA is unchanged. Evidence remains a one-destination heading. Explorer, Collections, Capture, provenance and integrity stay specialist URLs. No Explorer · Collections · Capture secondary row was added.

The surface composes existing authoritative data only, in two distinct roles:

| Role           | Region                             | Source                                                                                                         | Honest empty                                                                                                                                                                                                                                                                  |
| -------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Recorded proof | Recorded proof                     | `listEvidence({ projectId })` for associated project refs, then `application.resolver.isAssociated(projectId)` | _No proof is currently recorded for this Application._ Factual absence only. Does not mean documentation is missing, verification failed, quality failed, evidence is inadequate, the Application is not ready, or that an evidence gap has been authoritatively established. |
| Association    | What this proof is associated with | `getEvidenceRelationships` on recorded items                                                                   | _This recorded proof is not currently associated with another capability._ Not a quality conclusion and not an evidence-gap score.                                                                                                                                            |

Unassociated tenant evidence is not shown as proof for the selected Application. `projectId` remains the association mechanism. No `applicationId` was added to the evidence SoR.

The three planes stay distinct. There is no proof score, assurance score, evidence-gap count, completeness, traffic light, weighted status, or synthetic readiness.

Genuine actions open the existing Explorer, Collections, Capture and item/relationship specialist work.

## What this slice deliberately did not do

- Did not reskin Evidence Management as the Evidence product
- Did not add Explorer · Collections · Capture as frozen secondary navigation
- Did not turn Capture into a generic upload centre as the landing identity
- Did not harvest documentation, Platform Documents, or Baseline Documentation into Evidence
- Did not infer Quality Context, certification, or release authority from evidence
- Did not introduce evidence-completeness percentages, evidence-gap counts, proof scores or traffic lights
- Did not fold Gates / readiness / certification into Evidence
- Did not steal defect attention from Issues or execution attachments from Test
- Did not redesign explorer, capture, collections, provenance, integrity, retention or access internals
- Did not add `applicationId` or a new evidence SoR
- Did not start Constrained Release
- Did not start AB-03-R, AB-04–07, AB-02.3-AI, QXT or Wave 5
- Did not reopen QEP-UX-01–05 architecture

## Certification

| Check                                                                      | Result                                                                                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Unit: `qep-evidence-model.test.ts`                                         | Pass                                                                                                                           |
| Unit: `qep-evidence-view.test.tsx`                                         | Pass — includes associated proof, unassociated tenant evidence excluded, and no tenant-wide `listEvidence` without `projectId` |
| Unit: `qep-evidence-views.test.tsx` (specialist explorer/detail unchanged) | Pass                                                                                                                           |
| Unit: `compose-qep-sidebars.test.ts`                                       | Pass                                                                                                                           |
| Playwright: `apzqep-qep-ux-06-evidence.spec.ts`                            | Pass — desktop, tablet, mobile, AuthZ, specialist Explorer deep link, axe, Application: None                                   |
| Visual                                                                     | [docs/v3/evidence/qep-ux-06/](./evidence/qep-ux-06/) — `01` desktop, `02` tablet, `03` mobile, `04` Application: None          |

The live demo tenant for this run is **Application: None**. That empty Evidence is truthful, not incomplete implementation. Associated-proof composition is certified in unit tests: `projectId` is the association mechanism; unassociated tenant evidence is excluded; no `applicationId` was added.

The three-plane sentence uses `color-foreground` on the muted canvas so WCAG AA contrast holds. It is architectural copy, not a decorative mute.

QEP-UX-01 heading-click for Evidence still lands on `/workspace/qep/evidence`. Direct `/workspace/qep/evidence/explorer` remains the specialist Explorer destination.

## STOP

QEP-UX-06 remainder is **CLOSED · ACCEPTED · FROZEN**. Do not reopen it for Explorer, Collections, Capture, provenance, integrity, backend redesign, `applicationId`, or unrelated navigation work. Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Do not implement Constrained Release, UX-09, or any AB slice from this freeze.

```text
QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
ACCEPTED · CLOSED · FROZEN (reconciliation)
IMPLEMENTATION NOT AUTHORISED

AB-03-R / AB-04–07 / AB-02.3-AI / QXT / WAVE 5:
UNTOUCHED

STOP
```
