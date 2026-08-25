# APZQEP Remaining UX Programme Reconciliation

| Field                 | Value                                                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status                | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                           |
| Date                  | 2026-08-24                                                                                                                                                                                                                                                               |
| Mode                  | **FROZEN remaining customer-experience inventory.** Finite QE journey **COMPLETE** (QEP-UX-03–07 closed). Does not authorise UX-09 or any AB slice from this file.                                                                                                       |
| Authority             | Owner decision 2026-08-24 — Remaining UX Programme Reconciliation **ACCEPTED · CLOSED · FROZEN**. QEP-UX-03–07 remainders **CLOSED · ACCEPTED · FROZEN**. Finite Quality Engineering customer journey **COMPLETE**.                                                      |
| Product model         | [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md) — **LOCKED**                                                                                                                                                                                                        |
| Visual 01             | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                                                                                   |
| Original UX inventory | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. This file **supersedes remaining-sequence advice** (`QEP-UX-02 → QEP-UX-03–08 → QEP-UX-09`). It does not reopen locked IA, Visual 01, QEP-UX-01, or QEP-UX-02. |
| QEP-UX-01             | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** (nav / composition)                                                                                                                                     |
| QEP-UX-02             | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                |
| UNDERSTAND checkpoint | [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                      |
| Live IA               | `apps/web/lib/workbench/compose-qep-sidebars.ts`                                                                                                                                                                                                                         |
| QXT                   | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                           |
| Wave 5                | **NOT STARTED**                                                                                                                                                                                                                                                          |

This reconciliation answers one Owner question:

> From the customer's perspective, what is actually missing before APZQEP feels like one complete Quality Engineering product?

It starts from the original objective:

**APZQEP is an end-to-end Quality Engineering workbench — not a test-management product with additional screens.**

QEP-UX-01 established the application shell and six-heading IA.

QEP-UX-02 established the Quality Engineering Overview.

This file is the governing remaining customer-experience inventory. The previous assumption that QEP-UX-03–09 represent seven sequential implementation slices is **superseded**.

Owner accepted and froze this reconciliation on 2026-08-24. **Successor:** QEP-UX-03 Constrained Define is **CLOSED · ACCEPTED · FROZEN**. Constrained Test is **CLOSED · ACCEPTED · FROZEN**. Constrained Issues is **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence is **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon is **ACCEPTED · CLOSED · FROZEN**. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. This file does **not** authorise QEP-UX-07 remainder implementation, UX-09, AB-07-B, QXT, or Wave 5.

---

## Owner freeze (2026-08-24)

**ABSORBED / NO LONGER SEPARATE**

- QEP-UX-03–08 navigation/rehome work
- QEP-UX-08 overflow

**REQUIRED CUSTOMER-EXPERIENCE ADAPTERS** (over existing SoRs; not new products; not authority-engine programmes)

1. Constrained Define
2. Constrained Test
3. Constrained Issues
4. Constrained Evidence
5. Constrained Release

**DEFERRED ENHANCEMENT**

- QEP-UX-09 deep designers/sessions

Backend gaps remain independent. Do not implement them merely because a UX surface encounters the gap:

- Source Context / AB-04
- Environment Safety / AB-06
- Quality Context binding
- AB-07
- AB-03-R
- AB-02.3-AI

Constrained Define is **not** a visual reskin of Requirements. Define must answer: **what have we defined this Application to do, and how well is that definition connected to verification?** Requirements remain the SoR; Define is the customer experience.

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
CLOSED · ACCEPTED · FROZEN
CERTIFICATION: ACCEPTED — 5/5 PLAYWRIGHT PASS

FINITE QUALITY ENGINEERING CUSTOMER JOURNEY:
COMPLETE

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

## 1. Executive finding

**Seven remaining UX numbers do not mean seven remaining implementation slices.**

QEP-UX-01 already absorbed the **navigation and composition** work that originally sat in QEP-UX-03–08: Traceability and Coverage live under Define; Verify is collapsed into Test; Issues already contains Defects and Quality Risk; Evidence is its own heading; Release already contains Gates, Readiness, Certification and Changes; Insights and Settings already sit in More overflow.

QEP-UX-02 already absorbed the **Understand front door**. `/workspace/qep` now presents actual Application/Baseline state, real attention, contextual Continue work, and honest missing capability. The truthful no-Application state is accepted behaviour.

What remains is not more IA. What remains is the **work surfaces behind the headings**. After Overview, destinations still open independent module UIs:

- Define lands on a **Requirements** module.
- Test heading lands on a **Cases / Suites / Plans / Executions / Explore** catalogue.
- Issues lands on **Defect Management**.
- Evidence still presents as a **QEP Evidence** module.
- Release heading lands on a **Gates / Readiness / Certification / Changes** catalogue.

The customer can already _navigate_ the Quality Engineering loop. They cannot yet _work_ it as one product. Links from Overview attention and Continue work exist. Visual and vocabulary continuity does not.

**The finite remaining customer-experience work is five constrained work-surface adapters, not seven UX numbers.** Overflow is absorbed. Deep designers are deferred. Backend UNDERSTAND gaps stay visible and are not solved because a UX surface encounters them.

**Historical recommended next (this file):** QEP-UX-03 remainder — Constrained Define.

**Successor:** Constrained Define is **CLOSED · ACCEPTED · FROZEN**. Constrained Test is the next adapter and is reconciled separately. It is **not** authorised from this file.

---

## 2. What the product actually is now

### 2.1 Frozen and must not be reopened

| Item                                              | State                                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| Six-heading IA                                    | **Overview · Define · Test · Issues · Evidence · Release**               |
| Frame law                                         | APZHUB owns the frame. APZQEP owns the workspace.                        |
| `/workspace/qep`                                  | Quality Engineering front door (QEP-UX-02)                               |
| Baseline facets                                   | Intent · Documentation · Source Context · Environments · Quality Context |
| Authority                                         | missing · known · provisional · accepted                                 |
| Accepted ≠ complete                               | Frozen                                                                   |
| No scores / traffic lights / synthetic readiness  | Frozen                                                                   |
| No manufactured Review Baseline ceremony          | Frozen                                                                   |
| PRODUCTION explicit as classification, not safety | Frozen                                                                   |
| Incomplete baseline does not block work           | Frozen                                                                   |
| QXT                                               | Closed. Never customer navigation.                                       |
| Release aggregate object                          | Still out. Do not invent.                                                |

### 2.2 What QEP-UX-01 already absorbed

Live composition in `compose-qep-sidebars.ts`:

| Heading  | Live children / landing                                                                                                                                   | Original UX item this absorbed   |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Overview | `/workspace/qep`                                                                                                                                          | UX-01 nav; UX-02 body now frozen |
| Define   | Requirements, Traceability, Coverage. Heading lands on Requirements                                                                                       | UX-03 **RECOMPOSE**              |
| Test     | Overview, Cases, Suites, Plans, Executions, Explore. Verify collapsed. Composition landings at `/workspace/qep/test`, `/test/explore`, `/test/executions` | UX-04 **RECOMPOSE**              |
| Issues   | Defects, Quality Risk. Lands on Defects                                                                                                                   | UX-05 **RECOMPOSE**              |
| Evidence | Evidence SoR                                                                                                                                              | UX-06 heading                    |
| Release  | Overview, Gates, Readiness, Certification, Changes. Composition landings at `/workspace/qep/release` and `/release/changes`                               | UX-07 **RECOMPOSE**              |
| More     | Insights / AI / QI / Reports; Settings                                                                                                                    | UX-08 **RECOMPOSE**              |

Composition landings (`qep-composition-landings.tsx`) are **destination-card catalogues**. They correctly avoid flattening specialist URLs. They are not Quality Engineering work surfaces.

### 2.3 What QEP-UX-02 already absorbed

Overview now uses existing Application/Baseline APIs, defects, assigned work, coverage, and release-readiness/gates/certification **only when those APIs return authoritative information**.

Attention destinations already point into live SoRs:

- Critical / retest defects → Defect detail
- Uncovered requirements → Coverage (Define child)
- Assigned executions / defects → Continue work picker
- Continue work is contextual; it does not default to Continue Testing

The journey **data path** Overview → attention → SoR already exists. The journey **product path** still drops into test-management screens.

### 2.4 Residue that still makes APZQEP feel like test management

| Surface         | Live title / shape                   | Why it is residue                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------------- |
| Requirements    | Page title **Requirements**          | Definition work is still a requirements module, not Define |
| Defects         | Page title **Defect Management**     | Assure work is still a defect-tracker product              |
| Evidence        | Breadcrumbs still **QEP · Evidence** | Proof is a module, not the Assure proof heading            |
| Test heading    | Capability catalogue                 | Cases/Suites/Plans, not verification work                  |
| Release heading | Capability catalogue                 | Destinations, not a release decision                       |

This residue is presentation and vocabulary. The SoRs behind it are real.

---

## 3. Product-flow check

Locked lifecycle concepts (not new tabs):

**Understand → Define → Engineer/Test → Assure → Release**

Customer headings remain:

**Overview · Define · Test · Issues · Evidence · Release**

Do not introduce Understand, Engineer, Assure, or Learn as top-level navigation.

| Lifecycle concept | Customer surface                                 | Now                                                                    | Remaining to feel complete                                                                                                                     |
| ----------------- | ------------------------------------------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Understand        | Overview + Baseline                              | **Done** (UX-02). Facets honest; missing capability visible            | Intent write/accept UI and documentation review UI remain API-only. That is UNDERSTAND presentation later, not a new heading, and not AB-04–07 |
| Define            | Define                                           | Nav done. Requirements SoR real. Screen is still a requirements module | Constrained Define work surface                                                                                                                |
| Engineer          | Embedded; change-quality under Release → Changes | Nav/rehome done. Screens remain engineering-shaped                     | Later, inside constrained Release/Changes. No new Engineer engine                                                                              |
| Test              | Test                                             | Nav collapsed. Landing is a TM catalogue                               | Constrained Test work surface                                                                                                                  |
| Assure            | Issues + Evidence                                | Nav done. Defect Management / Evidence module UX                       | Constrained Issues, then Evidence                                                                                                              |
| Release           | Release                                          | Nav done. Overview already honest about missing Release object         | Constrained Release decision surface using gates / readiness / certification only                                                              |
| Learn             | Overflow                                         | Nav absorbed                                                           | Not required for QE completeness                                                                                                               |

### Can a customer move Overview → attention → work → evidence → release without reverting to independent TM screens?

**Not yet.**

Today:

1. Overview can name real attention.
2. The click opens a real SoR record.
3. That record is still titled and composed as an independent test-management product.
4. Evidence and Release are reachable by IA, not as the continuation of the same Quality Engineering sentence.

Repairing that path does **not** require new SoRs. It requires the remaining work surfaces to inherit Visual 01 language, Application context, and honest empty/missing states — the same discipline UX-02 applied to Overview.

The attention path often lands first in **Issues** (critical defects / retest) or **Define/Coverage** (uncovered requirements) or **Test** (assigned executions). That is why Issues is a strong later slice. It is not the next lifecycle clause after Understand.

---

## 4. QEP-UX-03–09 — item by item

Classification used:

| Class                             | Meaning                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **REQUIRED NEXT**                 | Smallest remaining slice that materially advances the end-to-end QE journey using capabilities already implemented |
| **REQUIRED LATER**                | Still needed for a complete QE product; not the next authorised slice                                              |
| **ABSORBED / NO LONGER SEPARATE** | Already delivered by UX-01 and/or UX-02; do not rebuild as its own slice                                           |
| **DEFERRED ENHANCEMENT**          | Real work, but not required to finish the finite QE product loop; needs Owner visuals later                        |

### 4.1 QEP-UX-03 — Define

**Original customer problem.** The customer could not work “what this Application is intended to be” as a Quality Engineering surface. Requirements, traceability and coverage existed as separate modules / Assure leftovers.

**Live reconciliation.**

- **ABSORBED:** Traceability and Coverage already live under Define. Heading lands on Requirements. Nested baselines/relationships remain specialist URLs.
- **NOT absorbed:** the Requirements body is still a requirements module. It does not speak Visual 01. It does not present definition against accepted/known Intent. It must not treat documentation extracts as requirements.

**Existing SoRs / services.** `qep-requirements` list/create/transition; requirement baselines and relationships; `qep-traceability`; enterprise coverage dashboard; Application context (`apzqep.selectedApplicationId`); read-only Intent via Application Baseline APIs already used by Overview.

**Remaining backend dependency.** None for a constrained Define adapter. Documentation ingest (AB-02 remaining UI), AB-03-R reconstruction, and treating extracts as requirements stay out.

**If implemented now.** Would expose **real** definition capability. Would not be UI over incomplete plumbing, provided it does not invent documentation-derived requirements or an Intent editor.

**Overlap.** Coverage attention on Overview already links here. Traceability matrix deep UX is UX-09. Documentation-as-authority remains AB-02 / later UNDERSTAND presentation.

**Classification.**

- Nav / rehome: **ABSORBED / NO LONGER SEPARATE**
- Constrained Define work surface: **REQUIRED NEXT**

### 4.2 QEP-UX-04 — Test

**Original customer problem.** Test and Verify appeared as two products. Execution, automation and exploration were scattered. Engines and QXT leaked into customer language.

**Live reconciliation.**

- **ABSORBED:** Verify collapsed; Cases / Suites / Plans / Executions / Explore exist as Test children; execution-plans, verification, verification-design, automation, exploratory sessions and UI/UX plans are Test destinations; QXT is not listed.
- **NOT absorbed:** `/workspace/qep/test` is a destination catalogue. Working screens remain test-management libraries (specifications, suites, plans, runs).

**Existing SoRs / services.** Test specifications, suites, plans, test-execution, execution-workspace, execution-plans, verification, automation, exploratory sessions, experience plans. Assigned executions already feed Overview Continue work.

**Remaining backend dependency.** None for a constrained Test landing/primary work adapter. Designer / manual-session deep UX is UX-09. QXT remains machinery.

**If implemented now.** Would expose real execution/library capability in QE language. Doing it _before_ Define would keep the product story as “Overview then testing”, which is the residue UX-02 began to correct.

**Overlap.** Continue work executions; Issues raised from failed steps; Evidence attached from execution; UX-09 session/designer.

**Classification.**

- Nav / collapse / rehome: **ABSORBED / NO LONGER SEPARATE**
- Constrained Test work surface: **REQUIRED LATER**

### 4.3 QEP-UX-05 — Issues

**Original customer problem.** Problems and quality risk were not a first-class Assure surface. Defects read as a standalone tracker.

**Live reconciliation.**

- **ABSORBED:** Issues heading; Defects + Quality Risk children; landing on Defects; Evidence and Gates not folded in.
- **NOT absorbed:** live title **Defect Management**. This is the most visible TM regression on the Overview → attention click.

**Existing SoRs / services.** `qep-defects` (list, board, raise from execution, evidence refs, assignment, lifecycle); `qep-assurance` Quality Risk.

**Remaining backend dependency.** None for a constrained Issues adapter.

**If implemented now.** Would expose real defect/risk capability and would immediately repair the common Overview attention landing. It would **not** complete the Understand → Define sentence. Implementing Issues first would still leave definition as a requirements module.

**Overlap.** Overview critical/retest/assigned attention; Evidence attachments; execution origin; later Release readiness.

**Classification.**

- Nav: **ABSORBED / NO LONGER SEPARATE**
- Constrained Issues work surface: **REQUIRED LATER**

**Living successor (2026-08-24):** Constrained Issues implementation — [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Heading now lands on `/workspace/qep/issues`. Do not reopen this remaining-programme file for specialist Defect Management refinement.

Issues is the strongest _alternate_ next slice if Owner prefers to repair the attention click before the lifecycle clause. This reconciliation still recommends Define as the single next slice.

### 4.4 QEP-UX-06 — Evidence

**Original customer problem.** Proof was buried as a defect sub-concern. The customer could not treat evidence as the quality position’s backing.

**Live reconciliation.**

- **ABSORBED:** Evidence is a first-class heading over the Evidence SoR.
- **NOT absorbed:** breadcrumbs and chrome still say **QEP · Evidence**. Overview correctly refuses to invent evidence-gap counts.

**Existing SoRs / services.** `qep-evidence` inventory, explorer, collections, sets, provenance, integrity, retention.

**Remaining backend dependency.** None for a thin Visual 01 adapter. Do not build a documentation library here. Do not infer Quality Context from evidence records.

**If implemented now.** Real proof capability exists. Doing it before Define/Test/Issues would present Assure without a coherent definition/verification story around it.

**Overlap.** Defect evidence refs; execution attachments; Release certification later; UX-02 honest omission of fake evidence gaps.

**Classification.**

- Heading: **ABSORBED / NO LONGER SEPARATE**
- Constrained Evidence work surface: **REQUIRED LATER**

**Living successor (2026-08-24):** Constrained Evidence is **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon — [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Implementation **not** authorised. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. The earlier “decision surface” phrasing in this section is **tightened** by the frozen Release recon: recorded gates/readiness/certification may be composed; Ready / Not Ready as an Application conclusion may not.

### 4.5 QEP-UX-07 — Release + Changes

**Original customer problem.** Release decision and change-quality were scattered under Assure/Engineering. Customers could not see “can we release?” as one heading. A fake Release object was a known temptation.

**Live reconciliation.**

- **ABSORBED:** Release children Gates / Readiness / Certification / Changes; Journey, Early Check, PR Quality, Graph, Flows, SCM rehomed under Changes; Source workspace remains entitlement-linked, not a QUALITY tab.
- **NOT absorbed:** `/workspace/qep/release` is a catalogue. Overview already tells the truth when no authoritative release information exists.

**Existing SoRs / services.** Quality gates, release-readiness, certification (human; AI cannot certify), quality-journey, early-check (`autoCertified: false`), pr-quality, quality-graph, quality-flows, SCM.

**Remaining backend dependency.** **Release aggregate: none — still out.** Production execution policy is AB-06; do not implement policy because Release UX wants a safer PRODUCTION control. Quality Graph is change-path impact, not code↔docs analysis (AB-05).

**If implemented now as a fake “release health” board.** That would be UI over missing plumbing. If implemented as an honest decision surface over gates/readiness/certification only, that would expose real capability — later, after definition and verification are visible as QE work.

**Overlap.** Overview release cue; AB-06 safety; AB-07 baseline evolution; UX-09 certification decision / Quality Graph depth.

**Classification.**

- Nav / Changes composition: **ABSORBED / NO LONGER SEPARATE**
- Constrained Release decision surface (no Release object): **REQUIRED LATER**
- Anything requiring AB-06 policy or a Release aggregate: **not a UX slice** — keep the gap visible

### 4.6 QEP-UX-08 — Overflow

**Original customer problem.** AI, QI, reports and settings were competing with the six customer headings.

**Live reconciliation.** Insights / AI / QI / Reports already sit in More. Settings / Integrations / Audit already sit in Settings overflow. AI remains non-authoritative. QXT is not listed. LEARN is not a tab.

**Existing SoRs / services.** Existing Insights and Administration routes.

**Remaining backend dependency.** None for IA. AB-02.3-AI stays deferred and must not become overflow “smart documentation”.

**If implemented now.** Would not advance the QE journey. It would polish overflow that already exists.

**Overlap.** None material with Define–Release completeness.

**Classification.** **ABSORBED / NO LONGER SEPARATE**

### 4.7 QEP-UX-09 — Deep work surfaces

**Original customer problem.** Manual session, specification/verification designers, traceability matrix, certification decision, and Quality Graph need dedicated Owner visuals after the shell exists.

**Live reconciliation.** Specialist routes already exist. Deep UX was always deferred until after 01–08. After this recon, 01–02 are frozen and 03–08 nav is absorbed; deep work is still not required to make the six headings a coherent QE loop.

**Existing SoRs / services.** Same specialist packages already routed.

**Remaining backend dependency.** Some depth will hit AB-05 (Graph-as-analyser is forbidden; real understanding is AB-05) or AB-07. Do not solve those because a designer wants them.

**If implemented now.** Would create rich UI over routes that are already reachable, before the primary work surfaces speak QE. That is enhancement, not completeness.

**Overlap.** UX-03 traceability matrix; UX-04 session/designer; UX-07 certification/Graph.

**Classification.** **DEFERRED ENHANCEMENT**

---

## 5. Backend gaps — keep visible, do not solve from UX

These remain true. A UX surface that encounters them must say `missing` or omit the action. It must not grow a backend programme.

| Gap                                            | Why it stays                                                      | Smallest backend slice _if_ a later UX surface cannot be honest without it                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source Context remains weak                    | Linked SCM / references ≠ understanding                           | **QEP-AB-04** Source Acquisition only — snapshot/bind, not an SCM product. Stop there.                                                                                                                                                                                                                                                                                                                              |
| Environment safety policy remains absent       | Classification ≠ safety. PRODUCTION is explicit already           | **QEP-AB-06** policy only if a work surface must _gate_ execution. Visual cue is already frozen.                                                                                                                                                                                                                                                                                                                    |
| Quality Context binding remains weak           | Must not be inferred from unrelated QEP records                   | Domain: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) **ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**. Bind refs/pins only. Not a Graph. No customer bind UI. Thin AB-07 recon: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md). |
| General Baseline review / AB-07 remains absent | UX-02 correctly omitted Review Baseline ceremony                  | **QEP-AB-07** review/accept/version/reuse. Overview already knows how to show accepted ≠ complete.                                                                                                                                                                                                                                                                                                                  |
| AB-03-R remains deferred                       | Reconstruction is not required for Overview or constrained Define | Do not start because Define wants richer documentation-derived definition.                                                                                                                                                                                                                                                                                                                                          |
| AB-02.3-AI remains deferred                    | AI is not documentation authority                                 | Do not start because overflow or Define wants generated requirements.                                                                                                                                                                                                                                                                                                                                               |

**Constrained Define does not require any of these.** Intent read and Requirements write already exist.

UNDERSTAND presentation leftovers that are **not** UX-03–09:

| Leftover                           | Class                                        | Note                                                                                                                                                      |
| ---------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent statement write / accept UI | **REQUIRED LATER** (UNDERSTAND presentation) | API exists (AB-03-I-A/B). Overview and Define may show read-only Intent. Do not fold an Intent editor into UX-03 unless a later Owner visual requires it. |
| Documentation customer review UI   | **REQUIRED LATER** (UNDERSTAND presentation) | Governed docs exist in APIs. Overview already summarises condition without scoring. Ingest UI is not Define.                                              |

Do not treat those leftovers as reasons to reopen AB-04–07.

---

## 6. Finite remaining APZQEP customer-experience inventory

This is the remaining work between the product that exists now and the complete intended APZQEP customer experience.

### Already complete for the QE loop’s frame

1. Shell and six-heading IA — QEP-UX-01 frozen
2. Quality Engineering Overview — QEP-UX-02 frozen
3. Nav rehomes originally listed as UX-03–08 — absorbed
4. Overflow originally listed as UX-08 — absorbed

### Remaining required customer-experience slices

Five constrained Visual 01 adapters over **existing** SoRs. Same laws as UX-02: Application-scoped where the SoR allows it; honest empty/missing; no scores; no synthetic readiness; no invented objects; specialist URLs kept.

| Order | Slice                                      | What the customer gains                                          | Uses already                                           | Must not do                                                                                       |
| ----- | ------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 1     | **Constrained Define** (UX-03 remainder)   | Work “what it intends to build” in the same language as Overview | Requirements, traceability, coverage, read-only Intent | Doc ingest; extracts as requirements; Intent editor unless later visual requires it; completeness |
| 2     | **Constrained Test** (UX-04 remainder)     | Verification work, not a Cases/Suites catalogue                  | Specifications, suites, plans, executions, explore     | QXT UI; designer/session depth; Continue Testing as the product                                   |
| 3     | **Constrained Issues** (UX-05 remainder)   | Attention landings stay inside the QE product                    | Defects, quality risk                                  | Fold Evidence/Gates in; “Defect Management” as the product name                                   |
| 4     | **Constrained Evidence** (UX-06 remainder) | Proof as the quality position’s backing                          | Evidence SoR                                           | New evidence engine; fake evidence-gap KPIs                                                       |
| 5     | **Constrained Release** (UX-07 remainder)  | Honest release decision from gates / readiness / certification   | Existing release APIs                                  | Release object; production policy; Graph-as-docs-analyser                                         |

This order is the **lifecycle** order. **Successor:** Constrained Define (slice 1) is **CLOSED · ACCEPTED · FROZEN**. Constrained Test (slice 2) is **CLOSED · ACCEPTED · FROZEN**. Constrained Issues (slice 3) is **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence (slice 4) is **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon (slice 5) is **ACCEPTED · CLOSED · FROZEN**. Slice 5 implementation remains **not** authorised here. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding is **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A is **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**. AB-07-A is **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06 recon is **ACCEPTED · CLOSED · FROZEN**: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md). AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Living checkpoint: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md). Do not implement AB-07-B from this file.

### Deferred

6. QEP-UX-09 deep work — **DEFERRED ENHANCEMENT**
7. Overflow polish — **ABSORBED**; further polish is enhancement, not inventory

### Later UNDERSTAND presentation (not UX-03–09, not AB-04–07)

8. Intent write/accept UI
9. Documentation review UI
10. AB-07 review ceremony UI — only after AB-07 exists; Overview must not manufacture it

### Backend (visible, not this programme’s next work)

11. AB-04 Source Acquisition
12. AB-06 Environment safety policy
13. Quality Context bind
14. AB-07 Baseline review/evolution
15. AB-03-R
16. AB-02.3-AI

Items 11–16 are **not** remaining UX slices. They must not be started because a work-surface design is hungry.

**Count: five remaining required UX adapters. Not seven. Not a new programme.**

---

## 7. Recommended next implementation slice

**Name:** QEP-UX-03 remainder — **Constrained Define**

**Why this one.** Understand is now visible. The next clause of the Quality Engineering sentence is definition. Requirements, coverage and traceability already exist. Overview already sends uncovered-requirement attention into Coverage. A thin Visual 01 adapter on that existing definition SoR advances the end-to-end journey using implemented capability, without reopening AB plumbing.

**In scope when QEP-UX-03 remainder is authorised (not a Requirements reskin).**

- Compose Intent, Requirements, Traceability and Coverage into one Quality Engineering Define surface
- Visual 01 language, Application context, honest empty definition
- Read-only Intent reminder from the governed Intent artefact (never Application description)
- Real coverage/traceability counts only — never a definition-health score
- Keep specialist URLs and secondary navigation **Requirements · Traceability · Coverage**

**Out of scope even if later authorised.**

- Documentation ingest or treating extracts as requirements
- Intent editor (unless a later Owner visual explicitly requires it)
- AB-03-R, AB-04, AB-05, AB-06, AB-07, AB-02.3-AI
- Completeness %, quality score, health score, traffic lights
- Starting UX-04–09 in the same slice
- Wave 5, QXT, new Engineer engine, Release object

**Smallest backend if encountered:** none. Stop and keep the gap visible if the design wants source understanding, environment safety, Quality Context inference, or Baseline review.

Owner later authorised and froze Constrained Define as **QEP-UX-03 remainder**. See [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Test: [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Issues: [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence: [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md). This reconciliation file still does **not** authorise Release implementation, UX-09, or any AB slice.

---

## 8. What this reconciliation deliberately did not do

- Did not treat UX-03–09 as seven sequential implementation slices
- Did not authorise Constrained Test, Issues, Evidence, or Release
- Did not implement any AB slice
- Did not reopen QXT or start Wave 5
- Did not rewrite Visual 01 or the six-heading IA
- Did not reopen QXT or start Wave 5
- Did not rewrite Visual 01 or the six-heading IA
- Did not treat the original UX inventory’s remaining-sequence as a build checklist
- Did not hide Source, environment safety, Quality Context, AB-07, AB-03-R, or AB-02.3-AI

---

## STOP

This reconciliation is **ACCEPTED · CLOSED · FROZEN**. Do not reopen it as a seven-slice UX checklist. Do not authorise QEP-UX-07 remainder implementation from this file. Constrained Release recon is **ACCEPTED · CLOSED · FROZEN**. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding is **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A is **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md). AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Reassessment: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **ACCEPTED · CLOSED · FROZEN**. Living successor: [APZQEP-FINAL-CERTIFICATION-PACK.md](./APZQEP-FINAL-CERTIFICATION-PACK.md) — **COMPLETE · AWAITING OWNER RELEASE DECISION**. Do not implement AB-07-B from this file.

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
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
CLOSED · ACCEPTED · FROZEN
CERTIFICATION: ACCEPTED — 5/5 PLAYWRIGHT PASS
CONSTRAINED RELEASE REASSESSMENT:
ACCEPTED · CLOSED · FROZEN

FINITE QUALITY ENGINEERING CUSTOMER JOURNEY:
COMPLETE

QEP CAPABILITY GAP AND SEQUENCING:
ACCEPTED · CLOSED · FROZEN

QUALITY CONTEXT BINDING:
DOMAIN MODEL ACCEPTED · FROZEN
QC-A CLOSED · ACCEPTED · FROZEN
THIN AB-07:
ACCEPTED · CLOSED · FROZEN
AB-07-A:
CLOSED · ACCEPTED · FROZEN
AB-04 / AB-06 RECON:
ACCEPTED · CLOSED · FROZEN
AB-04-A:
CLOSED · ACCEPTED · FROZEN
AB-06-A:
CLOSED · ACCEPTED · FROZEN
AB-06-B:
CLOSED · ACCEPTED · FROZEN
CONSTRAINED RELEASE REASSESSMENT:
ACCEPTED · CLOSED · FROZEN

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

LIVING SUCCESSOR:
FINAL CERTIFICATION PACK
COMPLETE · AWAITING OWNER RELEASE DECISION
RECOMMENDATION: REMEDIATION REQUIRED BEFORE RELEASE

STOP
```

QEP-UX-02 freeze: [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md).

Original inventory (historical programme; remaining-sequence superseded here): [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md).
