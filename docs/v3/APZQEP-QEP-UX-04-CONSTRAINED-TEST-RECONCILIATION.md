# QEP-UX-04 remainder — Constrained Test Reconciliation

| Field               | Value                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status              | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                         |
| Date                | 2026-08-24                                                                                                                                                                                             |
| Mode                | **FROZEN Constrained Test boundary.** Implementation is **CLOSED · ACCEPTED · FROZEN**.                                                                                                                |
| Authority           | Owner decision 2026-08-24 — QEP-UX-04 Constrained Test Reconciliation **ACCEPTED · CLOSED · FROZEN**. Constrained Test implementation **CLOSED · ACCEPTED · FROZEN**.                                  |
| Finishing programme | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Five adapters. This file is adapter 2.                          |
| Define freeze       | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Visual 01           | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                 |
| QEP-UX-01           | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA. Test secondary: **Overview · Cases · Suites · Plans · Executions · Explore**      |
| QEP-UX-02           | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Original inventory  | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. QEP-UX-04 nav/collapse is already absorbed. This file is the remaining work-surface adapter. |
| Live landing        | `apps/web/components/qep/qep-composition-landings.tsx` → `QepTestLandingView` at `/workspace/qep/test`                                                                                                 |
| QXT                 | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                         |
| Wave 5              | **NOT STARTED**                                                                                                                                                                                        |

Owner accepted and froze this reconciliation on 2026-08-24. **Successor:** Constrained Test implementation is **CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md). Constrained Issues: [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). This file remains the frozen finite Test boundary. It does **not** authorise Constrained Evidence implementation, Release, UX-09, any AB slice, QXT, or Wave 5.

Frozen Owner refinement for implementation:

- Keep **verification definition/planning** (Cases, Suites, Plans) distinct from **verification activity/results** (Executions).
- Do not visually blur those into one generic “Testing status”.
- Real counts and statuses are information. Aggregating them into a synthetic judgement about testing is drift.

It applies the same product law as Define:

**Cases, suites, plans and executions remain the SoRs. Test is the customer experience.** Constrained Test must not be a visual reskin of the Cases/Suites catalogue.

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
2. **Constrained Test** — this file
3. Constrained Issues
4. Constrained Evidence
5. Constrained Release

QEP-UX-09 remains **DEFERRED ENHANCEMENT**. Backend gaps remain independent. Do not implement any of them merely because a Test surface encounters the gap.

This is the next lifecycle sentence after Define: _how the Application is being verified_. It is not an authority-engine programme and not a new Test product.

The Owner judging standard that froze Define carries forward:

> Does Overview → Define → **Test** feel like one continuous APZQEP Quality Engineering experience, rather than a test-management application embedded inside the APZQEP shell?

---

## 2. Customer question Constrained Test must answer

Define answers:

**What have we defined this Application to do, and how well is that definition connected to verification?**

Constrained Test must answer:

**How are we verifying this Application, and what verification is actually in progress or recorded?**

That is a Quality Engineering question. It is not “open the test library”.

The surface should make the five roles distinct. Do **not** collapse them into pass rate, execution health, verification completeness, or a traffic light.

| Role           | Meaning                             | Existing SoR / destination                                                                                                                                                  |
| -------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cases**      | Reusable verification definitions   | Test cases / specifications (`listTestCases(applicationId)`) · `/workspace/qep/test-specifications`                                                                         |
| **Suites**     | Groupings of cases                  | Test suites (`listTestSuites(applicationId)`) · `/workspace/qep/suites`                                                                                                     |
| **Plans**      | How verification will be executed   | Test plans (`listTestPlans(applicationId)`) · `/workspace/qep/test-plans`                                                                                                   |
| **Executions** | What actually ran or is in progress | Presented executions (`listPresentedExecutions(applicationId)`) and assigned executions already used by Overview · `/workspace/qep/test/executions` and specialist run URLs |
| **Explore**    | Specialist verification work        | Existing Explore family destinations. Exploratory sessions already have `listExploratorySessions(applicationId)`. Deep session/designer UX is **QEP-UX-09**                 |

---

## 3. What already exists (do not rebuild)

### 3.1 Navigation — absorbed by QEP-UX-01

Frozen primary IA:

**Overview · Define · Test · Issues · Evidence · Release**

Frozen Test secondary:

**Overview · Cases · Suites · Plans · Executions · Explore**

Verify is already collapsed into Test. Execution plans, verification, verification design, automation, exploratory sessions and UI/UX plans are already Test destinations. QXT is not customer navigation.

`/workspace/qep/test` is the Test heading landing. Executions and Explore remain **family composition landings** for specialist URLs. Those landings are not this adapter.

### 3.2 Authoritative Test capabilities already implemented

Application-scoped list APIs already exist:

| Capability           | Client                                                          | Scope                                                 |
| -------------------- | --------------------------------------------------------------- | ----------------------------------------------------- |
| Cases                | `listTestCases(applicationId)`                                  | Application                                           |
| Suites               | `listTestSuites(applicationId)`                                 | Application                                           |
| Plans                | `listTestPlans(applicationId)`                                  | Application                                           |
| Presented executions | `listPresentedExecutions(applicationId)`                        | Application                                           |
| Assigned executions  | `listAssignedExecutions` — already feeds Overview Continue work | User; Overview already treats these as real next work |
| Exploratory sessions | `listExploratorySessions(applicationId)`                        | Application                                           |

Specialist working screens already exist behind Cases, Suites, Plans, Executions and Explore. Constrained Test must open them, not replace them.

### 3.3 What Overview already consumes from Test

QEP-UX-02 already uses assigned / in-progress executions as Continue work when they exist. Constrained Test may show the same genuine in-flight work. It must **not** make “Continue Testing” the product identity. Overview already forbids that collapse.

Environment classification is already chrome and Overview context. PRODUCTION remains a classification, not safety.

### 3.4 Residue that still makes Test feel like test management

`QepTestLandingView` is a **destination-card catalogue**:

> Cases, suites, plans, executions, and specialist verification.

That is the same class of residue Define removed: the heading opens a module index, not the next Quality Engineering sentence. Working screens behind the children remain libraries (specifications, suites, plans, runs). That is acceptable for specialist destinations. It is not acceptable as the Test landing.

---

## 4. Finite composition Constrained Test should use

Preserve the frozen primary IA. Preserve Test secondary:

**Overview · Cases · Suites · Plans · Executions · Explore**

Do **not** add another navigation layer. Do **not** hide the Test Overview child in this adapter. UX-01 froze that row. Define hid a heading landing that was **not** already a frozen secondary item. Test Overview **is** the frozen landing leaf. Ordinary nav refinement (including whether “Overview” under Test should later follow the Define heading-only pattern) is **not** this slice.

Replace only the `/workspace/qep/test` body. The customer should feel:

**Overview → Define → Test**

inside one APZQEP product. They should not feel that clicking Test launched a Cases/Suites application.

### 4.1 Landing body

Where authoritative data exists, expose:

- selected Application context
- environment classification as **read-only context** already shown in chrome / Overview — never as safety or execution permission
- cases belonging to the Application, with real case state
- suites belonging to the Application, with real membership/state
- plans belonging to the Application, with real plan state
- executions belonging to the Application, with real execution status (assigned, in progress, completed, blocked — as the SoR records them)
- genuine in-flight / assigned work already known to Overview, when it exists
- genuine actions into existing Cases / Suites / Plans / Executions / Explore work

Do not flatten the six Explore specialists onto the Test landing. That would recreate the catalogue this adapter exists to replace. Explore remains a first-class Test destination. If exploratory sessions return real Application-scoped items, a short honest count/state is allowed. Designer/session internals stay out.

### 4.2 Honest empty and incomplete states

Be explicit. Do not convert absence into failed quality unless an existing authoritative rule establishes failure.

| Condition          | Copy discipline                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| No Application     | **Choose an Application to see how it is being verified.** Test does not invent cases, suites, plans, or executions when no Application is selected. |
| No cases           | **No test cases have been defined for this Application.**                                                                                            |
| No suites          | State what is known. Missing suites is not a failure.                                                                                                |
| No plans           | **No test plans have been defined for this Application.**                                                                                            |
| No executions      | **Verification has not been executed from the available cases and plans.** Not a failed quality result.                                              |
| Explore unused     | Specialist destinations exist. Do not manufacture a failure because no exploratory session is in progress.                                           |
| Assigned work none | Omit Continue-style action. Do not invent “start testing” theatre.                                                                                   |

### 4.3 Scores and SoR fields that must not become theatre

Presented executions include `progressPercent`. Cases include `lastResult`. Those are SoR fields. Constrained Test must **not** turn them into landing KPIs:

- no pass rate
- no average progress
- no verification completeness %
- no test health / quality score
- no traffic lights

Real counts and real statuses are allowed. Aggregated “how good is testing” is not.

---

## 5. What remains missing — keep visible, do not solve

These are independent of Constrained Test. If implementation would need one of them to be honest, **stop and report the dependency**.

| Gap                                      | Why Test must not grow it                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Environment safety / **AB-06**           | Classification ≠ permission to execute. Chrome already shows PRODUCTION. Do not gate runs from this adapter. |
| Quality Context binding                  | Must not be inferred from cases, plans, or executions.                                                       |
| Source Context / **AB-04**               | Linked SCM ≠ understood source. Do not clone or analyse source to invent verification.                       |
| **AB-07**                                | Baseline review is not Test.                                                                                 |
| **AB-03-R**                              | Reconstruction is not Test.                                                                                  |
| **AB-02.3-AI**                           | Do not generate cases from documentation.                                                                    |
| Designer / session depth / **QEP-UX-09** | Specialist routes already exist. Deep UX is deferred enhancement.                                            |
| QXT                                      | Machinery. Never a Test leaf or customer surface.                                                            |
| Constrained Issues / Evidence / Release  | Separate remaining adapters. Failed-step defects and evidence attachments already have destinations.         |

Generating test cases from requirements or documentation is out. Coverage remains a **Define** capability. Test may _link_ to coverage; it must not become a second coverage product.

---

## 6. Finite implementation boundary (if later authorised)

**IN**

- Replace `QepTestLandingView` destination cards with a Visual 01 Constrained Test work surface at `/workspace/qep/test`
- Compose existing Application-scoped Cases, Suites, Plans and Executions
- Show genuine assigned/in-progress executions using the same class of data Overview already uses
- Honest empty/missing states
- Genuine actions into existing Cases / Suites / Plans / Executions / Explore URLs
- Light landing vocabulary only — do not rewrite specialist library internals
- Preserve permissions / AuthZ
- Desktop / tablet / mobile composition
- QEP-UX-01 / UX-02 / UX-03 regression

**OUT**

- QXT UI
- Automation engine names as customer product identity
- Specification / verification / manual-session designers (UX-09)
- Redesign of Executions or Explore family catalogues
- Continue Testing as the product
- Pass rates, health, completeness, traffic lights, `progressPercent` as a landing KPI
- Starting executions that require environment safety policy
- Inventing cases from requirements or documentation
- Intent editor, Baseline review, Quality Context inference
- Any AB slice
- Constrained Issues, Evidence, or Release
- Wave 5

If a later Owner visual requires hiding the Test Overview secondary item (Define-like heading-only), that is a **separate nav exception**, not a reason to reopen this recon as an architecture programme.

---

## 7. Implementation successor

Owner accepted this reconciliation and the Constrained Test implementation is now **CLOSED · ACCEPTED · FROZEN**. See [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md).

This file remains the frozen Test boundary. Constrained Issues: [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md). It does **not** authorise Constrained Evidence implementation, Release, UX-09, or any AB slice.

---

## 8. What this reconciliation deliberately did not do

- Did not start Constrained Issues, Evidence, or Release
- Did not reopen QEP-UX-01, UX-02, or UX-03
- Did not reopen QXT or start Wave 5
- Did not treat Explore specialists as a new Test product
- Did not hide environment safety, Quality Context, source understanding, or Baseline review

---

## STOP

This reconciliation is **ACCEPTED · CLOSED · FROZEN**. Do not reopen it as a Test-management redesign. Constrained Test implementation is **CLOSED · ACCEPTED · FROZEN**. Do not start Constrained Issues from this file.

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
