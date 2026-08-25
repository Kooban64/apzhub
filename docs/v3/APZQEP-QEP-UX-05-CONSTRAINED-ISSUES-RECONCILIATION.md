# QEP-UX-05 remainder — Constrained Issues Reconciliation

| Field                | Value                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status               | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                         |
| Date                 | 2026-08-24                                                                                                                                                                                             |
| Mode                 | **FROZEN Constrained Issues boundary.** Implementation is **CLOSED · ACCEPTED · FROZEN**.                                                                                                              |
| Authority            | Owner decision 2026-08-24 — QEP-UX-05 Constrained Issues Reconciliation **ACCEPTED · CLOSED · FROZEN**. Constrained Issues implementation **CLOSED · ACCEPTED · FROZEN**.                              |
| Finishing programme  | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Five adapters. This file is adapter 3.                          |
| Define freeze        | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Test freeze          | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Visual 01            | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                 |
| QEP-UX-01            | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA. Issues secondary: **Defects · Quality Risk**                                      |
| QEP-UX-02            | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Original inventory   | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. QEP-UX-05 nav/collapse is already absorbed. This file is the remaining work-surface adapter. |
| Live landing residue | Issues heading previously landed on **Defects**. Implementation successor replaces that with `/workspace/qep/issues`. Live title of the specialist destination remains **Defect Management**.          |
| QXT                  | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                         |
| Wave 5               | **NOT STARTED**                                                                                                                                                                                        |

This file answers the Owner instruction:

> First determine what Quality Engineering question the surface needs to answer, then compose the existing capabilities around that question. **Do not simply reskin Defect Management and call it Issues.**

It applies the same product law as Define and Test:

**Defects and quality risks remain the SoRs. Issues is the customer experience.** Constrained Issues must not be a visual reskin of Defect Management.

Owner accepted and froze this reconciliation on 2026-08-24. **Successor:** Constrained Issues implementation is **CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md). Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). This file remains the frozen finite Issues boundary. It does **not** authorise Constrained Evidence implementation, Release, UX-09, any AB slice, QXT, or Wave 5.

Frozen Owner refinement for implementation:

- Keep **Defects**, **Quality Risk** and **Attention** distinct. Do not collapse them into Application health.
- **No known defects** must never silently become **no quality problems**.
- Quality risks are recorded explicitly. Never infer them from defect counts, severity, test results, missing documentation or other signals.
- `/workspace/qep/issues` is the Quality Engineering heading landing. **Defects · Quality Risk** remain specialist destinations.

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

## 1. Position in the frozen finishing programme

The frozen remaining customer-experience adapters are:

1. Constrained Define — **CLOSED · ACCEPTED · FROZEN**
2. Constrained Test — **CLOSED · ACCEPTED · FROZEN**
3. **Constrained Issues** — this file — **CLOSED · ACCEPTED · FROZEN**
4. Constrained Evidence — [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md)
5. Constrained Release

QEP-UX-09 remains **DEFERRED ENHANCEMENT**. Backend gaps remain independent. Do not implement any of them merely because an Issues surface encounters the gap.

This is the next lifecycle sentence after Test: _what is currently wrong or at risk_. It is not a defect-tracker programme, not an evidence programme, and not a release-readiness programme.

The Owner judging standard that froze Define and Test carries forward:

> Does Overview → Define → Test → **Issues** feel like one continuous APZQEP Quality Engineering experience, rather than Defect Management embedded inside the APZQEP shell?

---

## 2. Customer question Constrained Issues must answer

Define answers:

**What have we defined this Application to do, and how well is that definition connected to verification?**

Test answers:

**How are we verifying this Application, and what verification is actually in progress or recorded?**

Constrained Issues must answer:

**What problems and quality risks are known for this Application, and what currently requires attention?**

That is a Quality Engineering question. It is not “open Defect Management”.

The commercial product model already places Issues as _what is wrong or uncertain_. This reconciliation keeps that meaning and refuses to collapse it into a tracker:

| Role             | Meaning                                                                                                                 | Existing SoR / destination                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Defects**      | Observed problems — investigation records with real status, severity, assignment, execution origin and evidence refs    | `qep-defects` via `listDefects` · `/workspace/qep/defects`                     |
| **Quality Risk** | Recorded / managed quality risks. Human-created. Failed tests are not automatically risks                               | `qep-assurance` via `listQualityRisks(applicationId)` · `/workspace/qep/risk`  |
| **Attention**    | Real Overview-class defect signals that already exist: critical open defects, ready-for-retest, assigned-to-you defects | Same defect queries Overview already uses, filtered by Application association |

Keep those roles distinct. Do **not** collapse them into:

- issue health
- open-defect percentage
- risk score
- traffic light
- weighted Issues status
- a synthetic “attention completeness”

Freeze the distinction:

- **Observed problems** (Defects) stay distinct from **recorded quality risks** (Quality Risk).
- **Attention** is a composition of genuine defect signals. It is not a third SoR and not a third secondary nav item.
- Do not subsequently collapse these into a synthetic Testing-style “Issues status”.

---

## 3. What already exists (do not rebuild)

### 3.1 Navigation — absorbed by QEP-UX-01

Frozen primary IA:

**Overview · Define · Test · Issues · Evidence · Release**

Frozen Issues secondary:

**Defects · Quality Risk**

Evidence and Gates must **not** be folded into Issues. That split is already frozen.

Issues currently has **no** Overview child. The heading lands **on Defects** (`SECTION_LANDING_ID["qep-sec-issues"] = "qep-defects"`). That is the residue this adapter exists to remove.

Deep links already exist and must remain valid:

- `/workspace/qep/defects`
- `/workspace/qep/risk`

### 3.2 Authoritative Issues capabilities already implemented

| Capability                        | Client                                                                       | Scope                                                                                                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Defects                           | `listDefects` in `apps/web/lib/qep/qep-defects-api.ts`                       | **Not Application-native.** Filter by `application.resolver.isAssociated(projectId)` exactly as Overview already does. Params: severity, status, assigneeId, projectId, sort. |
| Quality Risk                      | `listQualityRisks(applicationId)` in `apps/web/lib/qep/qep-assurance-api.ts` | Application-scoped. Human-created register. Do **not** infer risks from defects.                                                                                              |
| Overview attention (defect class) | `qep-overview-view.tsx`                                                      | Critical open defects, `ready_for_retest`, assigned defects                                                                                                                   |

Specialist working screens already exist behind Defects and Quality Risk. Constrained Issues must open them, not replace them.

`DefectNode` already carries: `defectId`, `projectId?`, `title`, `status`, `severity`, `priority`, `assigneeId`, `executionOrigin`, `evidenceRefs`. Constrained Issues may show those fields as information. It must not invent a new defect SoR or add `applicationId` to defects merely to make the landing prettier.

### 3.3 What Overview already consumes from Issues

QEP-UX-02 already uses:

- critical open defects
- defects ready for retest
- assigned defects (Continue work / attention)

Constrained Issues may show the same genuine defect-class attention. It must **not**:

- steal uncovered-requirement attention from Define / Coverage
- steal assigned-execution attention from Test
- make “Continue defect work” the product identity
- invent evidence-gap counts (Overview already refuses those)

### 3.4 Residue that still makes Issues feel like defect management

The remaining UX programme already named the live regression:

> Issues lands on **Defect Management**. This is the most visible TM regression on the Overview → attention click.

That is the same class of residue Define and Test removed: the heading opens a module, not the next Quality Engineering sentence.

Working screens behind Defects and Quality Risk may remain specialist libraries (board, lifecycle, risk register). That is acceptable for specialist destinations. It is **not** acceptable as the Issues landing.

Do not solve this by renaming Defect Management to Issues in place. That would be the reskin the Owner forbade.

---

## 4. Finite composition Constrained Issues should use

Preserve the frozen primary IA. Preserve Issues secondary:

**Defects · Quality Risk**

Do **not** add a third secondary item named Overview, Attention, or Issues Status.

### 4.1 Heading landing — recommended finite IA composition

Recommend the **Define-parallel** pattern, not the Test-parallel pattern:

| Surface | Frozen secondary includes heading landing?          | What Constrained * did                                                                                               |
| ------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Define  | No. Heading was not already a frozen secondary item | Added `/workspace/qep/define`; hid heading-landing leaf; secondary stayed **Requirements · Traceability · Coverage** |
| Test    | Yes. Overview **is** the frozen Test landing leaf   | Replaced `/workspace/qep/test` body; did **not** hide Test Overview                                                  |
| Issues  | No. Heading currently lands **on Defects**          | **Recommend:** add `/workspace/qep/issues`; hide heading-landing leaf; secondary stays **Defects · Quality Risk**    |

Landing _on_ Defects **is** the Defect Management reskin problem. Keeping the heading there and restyling the Defects page would fail the Owner judging standard even if the chrome said “Issues”.

This is the same class of heading-landing exception Owner already accepted for Define. It is not a new navigation layer. Deep links to Defects and Quality Risk remain first-class destinations.

**Rejected alternative:** keep `SECTION_LANDING_ID["qep-sec-issues"] = "qep-defects"` and only change the Defects title/copy. That is a module reskin.

Owner confirmation of the heading-landing exception is required at authorisation. This reconciliation recommends it as the default because the live residue is the landing itself.

### 4.2 Landing body

Where authoritative data exists, expose:

- selected Application context
- observed problems belonging to the Application (via existing project association), with real defect status / severity / assignment
- recorded quality risks belonging to the Application, with real risk status / severity
- genuine defect-class attention already known to Overview, when it exists
- genuine actions into existing Defects and Quality Risk work

Do not flatten the specialist defect board, lifecycle, or risk-register tabs onto the Issues landing. That would recreate the catalogue this adapter exists to replace.

Defect evidence refs may be stated as recorded attachments on a defect. That is not Constrained Evidence. Do not open an evidence inventory, collections, or provenance product here.

### 4.3 Honest empty and incomplete states

Be explicit. Do not convert absence into failed quality unless an existing authoritative rule establishes failure.

| Condition                 | Copy discipline                                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No Application            | **Choose an Application to see known problems and quality risks.** Issues does not invent defects or risks when no Application is selected. The truthful empty state is accepted behaviour, as it was for Test. |
| No defects                | **No defects are recorded for this Application.** Not failed quality.                                                                                                                                           |
| No quality risks          | **No quality risks have been recorded for this Application.** Not a failure. Do not infer risks from defects, failed executions, or uncovered requirements.                                                     |
| No defect-class attention | **Nothing currently requires attention.** Omit Continue-style theatre.                                                                                                                                          |
| Unassociated defects      | Defects without `projectId`, or whose project is not associated to the selected Application, are out of this Application’s Issues view. Do not invent Application ownership.                                    |

Absence of cases/executions is Test information. Absence of coverage is Define information. Absence of evidence is Evidence information. Issues must not harvest those absences to look busier.

### 4.4 Scores and SoR fields that must not become theatre

Defects include severity, priority and status. Quality risks include severity and status. Those are SoR fields. Constrained Issues must **not** turn them into landing KPIs:

- no open-defect %
- no issue health / quality score
- no risk heat-map as a product judgement
- no traffic lights
- no weighted Issues status
- no completeness or progress KPI

Real counts and real statuses are allowed. Aggregated “how healthy are Issues” is not.

The specialist Quality Risk view already uses level colouring and a many-tab register. That may remain on the specialist destination. The Issues landing must not import that catalogue as the customer sentence.

---

## 5. What remains missing — keep visible, do not solve

These are independent of Constrained Issues. If implementation would need one of them to be honest, **stop and report the dependency**.

| Gap                                                | Why Issues must not grow it                                                                                                                                       |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native `applicationId` on defects                  | Overview already scopes via project association. Do not add a new defect SoR. If association is insufficient for an honest Application view, **stop and report**. |
| Inferring Quality Risk from defects / failed tests | Frozen Assure law: risks are human-created. Failed tests are not automatically risks.                                                                             |
| Quality Context binding                            | Must not be inferred from defect or risk counts.                                                                                                                  |
| Evidence gaps / collections / provenance           | Constrained Evidence is a later adapter. Defect `evidenceRefs` are not an evidence product.                                                                       |
| Gates / readiness / certification                  | Constrained Release. Do not fold them into Issues.                                                                                                                |
| Uncovered requirements                             | Define / Coverage. Do not steal that attention.                                                                                                                   |
| Assigned executions                                | Test. Do not steal that attention.                                                                                                                                |
| Environment safety / **AB-06**                     | Classification ≠ permission. Do not invent execution or production policy.                                                                                        |
| Source Context / **AB-04**                         | Linked SCM ≠ understood source.                                                                                                                                   |
| **AB-07**                                          | Baseline review is not Issues.                                                                                                                                    |
| **AB-03-R**                                        | Reconstruction is not Issues.                                                                                                                                     |
| **AB-02.3-AI**                                     | Do not generate defects or risks from documentation.                                                                                                              |
| Defect board / lifecycle redesign                  | Specialist capability already exists. Deep UX is not this adapter.                                                                                                |
| QXT                                                | Machinery. Never an Issues leaf or customer surface.                                                                                                              |

---

## 6. Finite implementation boundary

This section is the frozen boundary for the authorised QEP-UX-05 remainder — implement only.

**IN**

- Add a Constrained Issues work surface at `/workspace/qep/issues` (Define-parallel heading landing; hide heading-landing leaf from secondary)
- Preserve secondary **Defects · Quality Risk**
- Compose existing defects (Application-associated) and Application-scoped quality risks
- Show genuine defect-class attention using the same class of data Overview already uses
- Honest empty/missing states, including the truthful no-Application state
- Genuine actions into existing Defects and Quality Risk URLs
- Light landing vocabulary only — do not rewrite specialist defect-board or risk-register internals
- Preserve permissions / AuthZ
- Desktop / tablet / mobile composition
- QEP-UX-01 / UX-02 / UX-03 / UX-04 regression

**OUT**

- Reskin of Defect Management as the Issues product
- Folding Evidence or Gates into Issues
- A third secondary nav item
- Issue health, open-defect %, traffic lights, weighted status, completeness, progress KPIs
- Inferring quality risks from defects, executions, coverage, or documentation
- Inferring Quality Context
- Redesign of defect lifecycle, board, or risk-register internals
- New defect SoR / native Application ownership unless Owner later authorises a separate backend slice after a reported gap
- Starting Constrained Evidence or Constrained Release
- Any AB slice
- QXT UI
- Wave 5

---

## 7. Implementation successor

Owner accepted this reconciliation and the Constrained Issues implementation. See [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

This file remains the frozen boundary. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). It does **not** authorise Constrained Evidence implementation, Release, UX-09, or any AB slice.

---

## 8. What this reconciliation deliberately did not do

- Did not start Constrained Issues, Evidence, or Release
- Did not reopen QEP-UX-01, UX-02, UX-03, or UX-04
- Did not reopen QXT or start Wave 5
- Did not treat Defect Management as the Issues product
- Did not fold Evidence, Gates, coverage, or executions into Issues
- Did not hide Quality Context, source understanding, environment safety, or Baseline review

---

## STOP

This reconciliation is **ACCEPTED · CLOSED · FROZEN**. Do not reopen it as a Defect Management redesign. Implementation is **CLOSED · ACCEPTED · FROZEN**. Do not start Constrained Evidence implementation from this file.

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

STOP
```
