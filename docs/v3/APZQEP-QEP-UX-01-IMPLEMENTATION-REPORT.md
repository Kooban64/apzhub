# QEP-UX-01 — Implementation Report

| Field              | Value                                                                                                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status             | **ACCEPTED · FROZEN**                                                                                                                                                                                                                               |
| Date               | 2026-08-23                                                                                                                                                                                                                                          |
| Slice              | **QEP-UX-01** — Workspace IA recomposition (navigation / composition). Visual hierarchy amendment included.                                                                                                                                         |
| Programme          | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) **ACCEPTED · LOCKED**                                                                                                                                              |
| Baseline programme | [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md)                                                                                                                                  |
| Visual 01          | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — frozen precedent; body implemented in QEP-UX-02                                                                                                                                    |
| Evidence           | [docs/v3/evidence/qep-ux-01/](./evidence/qep-ux-01/) — **navigation / composition authority**                                                                                                                                                       |
| QXT                | **CLOSED · ACCEPTED · FROZEN** — not in customer nav                                                                                                                                                                                                |
| Wave 5             | **NOT STARTED**                                                                                                                                                                                                                                     |
| QEP-AB-01          | **DOMAIN MODEL ACCEPTED · FROZEN · IMPLEMENTATION NOT STARTED** — [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md)                                                                        |
| QEP-UX-02          | **CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md)                                                                                                                           |
| Remaining UX       | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Constrained Define: [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) |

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

## Owner freeze (2026-08-23)

Owner accepted the final QEP-UX-01 composition amendment and recorded this slice **ACCEPTED · FROZEN**.

Visual confirmation of [docs/v3/evidence/qep-ux-01/](./evidence/qep-ux-01/) matches the accepted hierarchy:

- six primary headings only; **More** is overflow
- full-width `#F1F5F9` section-context band directly beneath primary IA
- quieter secondary typography; underline/current-destination, not navy pills
- no rounded navigation container, no duplicate section heading, no second sidebar or Product frame
- Command Centre / Defect Management bodies unchanged
- mobile: one APZHUB bottom nav; primary and secondary each scroll on one row

This evidence is the navigation/composition authority. Do not iterate the IA. Do not redesign working surfaces from this freeze.

---

## Owner review of the first implementation (historical)

The six-section customer IA was first structurally accepted and **not yet frozen**.

Composition problems corrected in this slice, while it remained open:

1. Insights and Settings appeared as equal seventh and eighth headings.
2. Clicking a heading revealed children without entering the section (`Release` selected while Defect Management remained displayed).
3. Test and Release flattened too many equal-weight destinations into one secondary row.
4. Mobile wrapped the six headings into multiple lines.

**QEP-UX-01A** is that finite correction. It is not a new programme. Application Baseline, Visual 01 body, and AB-01 were not started.

---

## 1. What remains locked

**Overview · Define · Test · Issues · Evidence · Release**

These are the only six equal-weight customer product headings.

APZHUB owns the frame. APZQEP owns the workspace. Application remains context. Existing routes and AuthZ are preserved. QXT remains invisible. Command Centre and other domain screens were not redesigned.

---

## 2. What changed in QEP-UX-01A

| Area                     | Change                                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary headings         | Unchanged six. Heading click now **navigates to that section's landing**. Selected heading always matches the working surface                                  |
| Overflow                 | `Insights` and `Settings` are no longer equal headings. They sit in a compact permission-aware **More** control. Routes and permissions unchanged              |
| Test secondary           | `Overview · Cases · Suites · Plans · Executions · Explore`                                                                                                     |
| Release secondary        | `Overview · Gates · Readiness · Certification · Changes`                                                                                                       |
| Families                 | Specialist Test and change-quality destinations are **recomposed**, not removed. Explore and Changes (and Test/Release overview) are thin composition landings |
| Mobile                   | Primary headings stay on one non-wrapping scroll row; **More** remains visible. One APZHUB mobile navigation system; no Product sidebar                        |
| Working screens          | **Unchanged**                                                                                                                                                  |
| Domain SoRs / APIs / QXT | **Unchanged**                                                                                                                                                  |

### Primary headings (customer)

| Heading      | Landing                                      | Secondary (permissioned)                            |
| ------------ | -------------------------------------------- | --------------------------------------------------- |
| **Overview** | Command Centre (`/workspace/qep/home`)       | Overview, My Work, Applications                     |
| **Define**   | Requirements                                 | Requirements, Traceability, Coverage                |
| **Test**     | Test workspace (`/workspace/qep/test`)       | Overview, Cases, Suites, Plans, Executions, Explore |
| **Issues**   | Defects                                      | Defects, Quality Risk                               |
| **Evidence** | Evidence                                     | _(heading is the destination)_                      |
| **Release**  | Release workspace (`/workspace/qep/release`) | Overview, Gates, Readiness, Certification, Changes  |

### Composed families (capabilities preserved)

**Test → Explore** reaches: Manual Execution, Automation, Exploratory Sessions, UI / UX Plans, Verification, Verification Design.

**Test → Executions** reaches: recorded executions, Execution Plans.

**Release → Changes** is the customer home for: Quality Journey, Early Check, PR Quality, Quality Graph, Quality Flows, Builds & CI, Source (`source.read` only).

Overflow **More**: Insights (AI / QI / Reports) and Settings (Settings / Integrations / Audit).

Removed as section labels: Home, Portfolio, Verify, Assure, Engineering, Release Assurance, Administration, Insights-as-heading, Settings-as-heading.

Never listed: QXT, Understand, Engineer, Learn.

Deep-linked Defects continues to show **Issues** as its owning section.

---

## 2b. Visual hierarchy amendment

Functional IA stayed accepted. The remaining defect was visual: primary and secondary used the same navy-pill grammar, so the screenshots read as two equal navigation bars.

Secondary navigation is still immediately beneath the primary row. It now sits in a full-width **section-context band**:

- background `#F1F5F9` (authenticated APZHUB slate / blue-grey) spanning the workspace width
- no rounded card, no heavy border, no second frame, no extra “Test” title
- quieter `12px` typography
- selected secondary is an underline, not a navy fill
- **More** stays in the primary row and is not part of the band

Primary headings remain visually dominant and still answer **where am I in APZQEP**. The band answers **what can I do inside this section**.

---

## 3. Tests

| Layer                                                                                                      | Result                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit — `compose-qep-sidebars`, rail, environment chrome, permissions                                       | **40 passed**                                                                                                                                                                                                     |
| Playwright — `testing/playwright/e2e/apzqep-qep-ux-01-ia.spec.ts` only (no concurrent duplicate QEP suite) | **4 passed** — landings, Issues → Defects, Release → Changes, deep link AuthZ, tablet/mobile one-row scroll, section-context band (not a second navy bar), axe on workspace chrome (Command Centre body excluded) |

Operational helper `openQepNav` now enters the section landing, then the secondary concept, then composed cards / More as required. That helper was **not** run as a live operational suite in this slice.

---

## 4. Evidence (inspect these)

| File                                                                                                      | What to look at                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-qep-ux-01-overview-desktop.png](./evidence/qep-ux-01/01-qep-ux-01-overview-desktop.png)               | Six headings + **More**; Overview destinations in the quieter section-context band; Command Centre **unchanged**                                                          |
| [02-qep-ux-01-test-group-desktop.png](./evidence/qep-ux-01/02-qep-ux-01-test-group-desktop.png)           | Test is the dominant heading. Secondary Overview · Cases · Suites · Plans · Executions · Explore sits in the tinted section band, not a second navy bar                   |
| [03-qep-ux-01-issues-defects-desktop.png](./evidence/qep-ux-01/03-qep-ux-01-issues-defects-desktop.png)   | Issues selected + Defects/Quality Risk in the section band. Heading now lands on Constrained Issues (`/workspace/qep/issues`); Defects remains the specialist destination |
| [04-qep-ux-01-release-group-desktop.png](./evidence/qep-ux-01/04-qep-ux-01-release-group-desktop.png)     | Release heading dominant; Gates / Readiness / Certification / Changes in the section band                                                                                 |
| [08-qep-ux-01-release-changes-desktop.png](./evidence/qep-ux-01/08-qep-ux-01-release-changes-desktop.png) | Release → Changes owns Journey, Early Check, PR Quality, Graph, Flows, Builds & CI                                                                                        |
| [05-qep-ux-01-overview-tablet.png](./evidence/qep-ux-01/05-qep-ux-01-overview-tablet.png)                 | Same hierarchy at 768px                                                                                                                                                   |
| [06-qep-ux-01-overview-mobile.png](./evidence/qep-ux-01/06-qep-ux-01-overview-mobile.png)                 | Primary and secondary each scroll on one row; band does not wrap into a multi-line header                                                                                 |
| [07-qep-ux-01-direct-defects.png](./evidence/qep-ux-01/07-qep-ux-01-direct-defects.png)                   | Deep link still lands on Defects with **Issues** selected                                                                                                                 |

---

## 5. Observations for Owner review

1. Insights and Settings no longer compete with the six product headings. They are behind **More**.
2. A primary heading represents the displayed workspace. Release no longer selects while Defects remains open.
3. Test and Release are conceptual families, not flattened catalogues. Specialist routes still exist.
4. Secondary navigation is now a quieter section-context band, not a second equal-weight header. Inspect screenshot 02 especially.
5. Command Centre still looks like the old test-management Overview. That is correct: Visual 01 / QEP-UX-02 is after Application Baseline. **Do not judge that body in this freeze.**
6. Demo member in this run had **Application: None · Environment: None**. PRODUCTION cue is visual-only when a `production` environment is selected.
7. Source appears on Changes only when `source.read` is independently granted. It was not present for this demo member.
8. Mobile still uses the one APZHUB bottom navigation. Primary and secondary each scroll on one row rather than wrapping.

---

## 6. Not done (correct)

- QEP-AB-01 implementation (domain model frozen — see [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md))
- QEP-AB-02 implementation (domain model frozen — see [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md))
- QEP-AB-03–07
- QEP-UX-02–09
- Visual 01 body
- Domain schema / API / QXT changes
- A new Engineer engine

---

## STOP

**QEP-UX-01 is ACCEPTED · FROZEN.** Final evidence in [docs/v3/evidence/qep-ux-01/](./evidence/qep-ux-01/) is the navigation/composition authority. Do not iterate the IA. Do not redesign working surfaces from this freeze.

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
