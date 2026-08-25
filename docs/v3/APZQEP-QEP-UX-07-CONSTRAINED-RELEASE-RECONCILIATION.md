# QEP-UX-07 remainder — Constrained Release Reconciliation

| Field                | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status               | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Date                 | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Mode                 | **FROZEN Constrained Release boundary.** Implementation delivered and **CLOSED · ACCEPTED · FROZEN**: [APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md). Living successor reassessment: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **ACCEPTED · CLOSED · FROZEN**. This file remains historical recon authority; it is **not** a licence to reopen UX-07. |
| Authority            | Owner decision 2026-08-25 — QEP-UX-07 remainder **CLOSED · ACCEPTED · FROZEN**. Certification **ACCEPTED — 5/5 Playwright PASS**. Finite QE customer journey **COMPLETE**.                                                                                                                                                                                                                                                                                                         |
| Finishing programme  | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Five adapters. This file is adapter 5. It **tightens** the earlier “release decision surface” phrasing.                                                                                                                                                                                                                                     |
| Evidence freeze      | [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                          |
| Issues freeze        | [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                          |
| Test freeze          | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                          |
| Define freeze        | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                          |
| Overview freeze      | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                          |
| Visual 01            | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                             |
| QEP-UX-01            | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA. Release heading lands on `/workspace/qep/release`. Frozen secondary: **Overview · Gates · Readiness · Certification · Changes**.                                                                                                                                                                                                                              |
| Baseline authority   | [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) — **ACCEPTED · FROZEN**. Scoped authority. Accepted Intent is required before an **overall Application quality position**.                                                                                                                                                                                                                                              |
| Product model        | [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md) — **LOCKED**. APZQEP makes defensible **human** release decisions. Testing is a capability, not the product.                                                                                                                                                                                                                                                                                                                  |
| Original inventory   | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. Out of scope already locked: **Release aggregate; Graph-as-docs-analyser; production policy (AB-06)**.                                                                                                                                                                                                                                                                   |
| Live landing residue | Release heading currently opens a **Gates / Readiness / Certification / Changes** destination catalogue at `/workspace/qep/release`.                                                                                                                                                                                                                                                                                                                                               |
| QXT                  | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Wave 5               | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

This file answers the Owner instruction:

> Determine the Quality Engineering question Release must answer; the genuine release/readiness/certification capabilities and SoRs that already exist; what APZQEP can truthfully conclude from Intent, Documentation, Source Context, Environments, Quality Context, Define, Test, Issues and Evidence today; what it cannot conclude because Source Context, environment safety, Quality Context binding, AB-07 or other authority capability remains missing; the distinction between recorded release information, quality evidence, quality position, readiness and human authority; whether the existing Release surface can honestly become the final customer adapter without inventing capability; and the smallest finite Release adapter using existing capabilities. **Do not implement.**

It applies a stricter test than the previous adapters:

**Can APZQEP presently make the quality statement this Release screen wants to make?**

If the answer is no because Source, Production context, Quality Context or human authority is missing, **the UI must expose that limitation rather than conceal it.**

This file does **not** authorise Constrained Release implementation, UX-09, any AB slice, QXT, or Wave 5.

Owner accepted and froze this reconciliation on 2026-08-24. Frozen Owner refinement:

- Keep **recorded release information**, **quality evidence**, **quality position**, **readiness** and **human authority** distinct.
- A gate-derived `ready` posture is a scoped derived fact. It is **not** an Application release recommendation, Production-readiness declaration, overall quality position, certification, or authority to ship.
- Absence of gates or certification is factual absence. It must never be translated automatically into **Not Ready**.
- Do not manufacture a Release aggregate, readiness score, health score, completeness percentage, traffic light, inferred certification, or synthetic quality conclusion.
- Do **not** implement QEP-UX-07 yet. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding is **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A is **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**. AB-07-A is **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06 recon is **ACCEPTED · CLOSED · FROZEN**: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md). AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Living checkpoint: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md). Do not implement AB-07-B from this freeze.

**Successor:** [APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md](./APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not implement Release, AB-03-R, AB-04–06, AB-07-B, AB-02.3-AI, QXT or Wave 5 from this freeze.

---

```text
DO NOT IMPLEMENT CONSTRAINED RELEASE
DO NOT START AB-03-R / AB-04–07 / AB-02.3-AI
DO NOT TOUCH QXT OR WAVE 5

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

## 1. Why Release is judged against the QEP objective

The frozen finishing sequence is:

**Understand the Application → Define what it should do → Verify it → Identify problems and risks → Establish proof → make only the Release/quality statements the known and authorised information actually permits.**

That last clause is QEP. It is not test management with a better Release screen.

Overview, Define, Test, Issues and Evidence can primarily **expose existing facts**. Release is where a conventional testing product is tempted to convert those facts into **Ready / Not Ready**.

APZQEP must not do that unless its authority boundary actually supports the conclusion.

The remaining UX programme previously named this slice as an “honest release **decision** surface using gates / readiness / certification.” That phrasing is too strong if it means the customer heading answers _can we ship?_ This reconciliation **tightens** that job. Constrained Release may compose recorded gates, readiness snapshots and human certification. It may **not** turn them into an overall Application release conclusion the platform is not authorised to make.

The commercial product model already says:

> APZQEP is the Quality Engineering Platform that helps an organisation understand what it intends to build, establish what actually exists, continuously engineer and verify quality, manage risk and evidence, and make **defensible human release decisions**.

Defensible means scoped. Human means not inferred from green gates. Decision means a recorded certification outcome, not a derived traffic light.

The Owner judging standard for this slice is therefore not “does the screen look like Release?” It is:

> **Can APZQEP presently make the quality statement this Release screen wants to make?**

---

## 2. Customer question Constrained Release must answer

Define answers:

**What have we defined this Application to do, and how well is that definition connected to verification?**

Test answers:

**How are we verifying this Application, and what verification is actually in progress or recorded?**

Issues answers:

**What problems and quality risks are known for this Application, and what currently requires attention?**

Evidence answers:

**What proof is recorded for this Application, and what is that recorded proof actually associated with?**

Constrained Release must answer:

**What recorded release information exists for this Application, and what quality conclusion is APZQEP actually authorised to make from it?**

The second clause is mandatory. Showing that gates, a readiness posture, or a certification record exist is insufficient. APZQEP must preserve **what those records authorised**, and **what they did not**.

That is a Quality Engineering question. It is not “open the Gates catalogue”. It is not “is this Application Ready?” It is not “certify from passing tests”.

Do **not** subsequently collapse the question into:

- Ready / Not Ready as the product identity
- a release-health score
- a pass/fail theatre
- completeness %
- a traffic light
- inferred certification
- a synthetic Application quality position

---

## 3. Permanent distinctions — freeze these if accepted

| Term                             | Meaning                                                                                                                       | Must not be treated as                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Recorded release information** | Gate definitions, gate evaluations, readiness snapshots, certification records, change-quality objects as they actually exist | An overall Application release conclusion                                                                       |
| **Quality evidence**             | Proof produced or captured through quality/assurance activity (Evidence heading / `qep-evidence`)                             | Documentation, authority, completeness, or readiness                                                            |
| **Quality position**             | An overall Application quality statement                                                                                      | Permitted only when Intent is accepted on a current Baseline version, and still scoped to known/accepted facets |
| **Readiness**                    | Derived posture from **recorded gate evaluations** (`ready` · `at_risk` · `not_ready` · `insufficient_data`)                  | A recommendation to release, Production readiness, evidence completeness, or overall quality position           |
| **Human authority**              | A named human acceptance — certification GO / CONDITIONAL_GO / NO_GO / DEFER, or Baseline facet/version acceptance            | Gate pass, snapshot posture, proof, or documentation                                                            |

None automatically implies either of the others.

This is the same class of law already frozen for Evidence:

**Evidence = proof. Documentation = Application knowledge. Authority = human acceptance.**

Release adds two more planes that must stay distinct from those three:

**Readiness = derived gate posture. Quality position = overall Application statement under accepted Intent.**

---

## 4. What already exists (do not rebuild)

### 4.1 Navigation — absorbed by QEP-UX-01

Frozen primary IA:

**Overview · Define · Test · Issues · Evidence · Release**

Release secondary already exists and must not be redesigned from this slice:

**Overview · Gates · Readiness · Certification · Changes**

| Destination     | Live path                          | Honest role                                                                                                                                          |
| --------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading landing | `/workspace/qep/release`           | Catalogue today. This is the only body this adapter would replace.                                                                                   |
| Gates           | `/workspace/qep/quality-gates`     | Gate definitions and evaluations. Application-bound.                                                                                                 |
| Readiness       | `/workspace/qep/release-readiness` | Composed readiness snapshot from latest active gate evaluations. Phase 6 already says: no readiness score; posture is derived, not a recommendation. |
| Certification   | `/workspace/qep/certification`     | Human GO / CONDITIONAL_GO / NO_GO / DEFER. Dual authority for GO and CONDITIONAL_GO. AI cannot certify.                                              |
| Changes         | `/workspace/qep/release/changes`   | Catalogue for Journey, Early Check, PR Quality, Graph, Flows, SCM. Change-quality, not Application Baseline Source Context.                          |

Do **not** add a new Release secondary row. Do **not** hide Gates / Readiness / Certification / Changes. Do **not** fold Changes into the heading landing.

### 4.2 Genuine SoRs and services

| Capability             | Package / API                                                                        | What it actually is                                                                                                                                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality gates          | `qep-assurance` · `listQualityGates` · `evaluateQualityGate` · `listGateEvaluations` | Application-bound definitions. Conditions: unresolved blocking risks, open critical defects, open quality issues, failed customer executions, required evidence missing. Results: passed / failed / **not_evaluated**.                                                                                     |
| Readiness snapshot     | `composeReadiness` · `GET /api/v1/qep/readiness?applicationId=`                      | Derived from **latest evaluations of active gates**. Posture: `ready` / `at_risk` / `not_ready` / `insufficient_data`. No evaluations → `insufficient_data`. Blocking failed → `not_ready`. Blocking not evaluated → `insufficient_data`. Non-blocking failed → `at_risk`. Otherwise `ready`.              |
| Certification          | Phase 6 certification · exceptions                                                   | Human outcome on Application + Environment + **change event**. Failed blocking gate without authorised exception prohibits GO and CONDITIONAL_GO. Not-evaluated blocking gates also prohibit GO and CONDITIONAL_GO. NO_GO and DEFER remain available. AI / system / QI actors cannot authorise exceptions. |
| Quality risk           | `listQualityRisks(applicationId)`                                                    | Recorded risks. Already composed honestly on Issues. Release may consume them as **gate facts**, not as a second Issues surface.                                                                                                                                                                           |
| Overview release cue   | QEP-UX-02                                                                            | Shows an existing readiness snapshot only. Omits the card when none exists. Copy already says it is not an invented Release object. **Frozen.** Do not reopen Overview.                                                                                                                                    |
| Change-quality cluster | Journey / Early Check / PR Quality / Graph / Flows / SCM                             | Exists. Context is Application + Environment + change-event id. Quality Graph is change-path impact, **not** code↔docs analysis.                                                                                                                                                                           |
| Baseline facets        | Application Baseline APIs                                                            | Intent, Documentation, Source Context, Environments, Quality Context with `missing · known · provisional · accepted`. Overview already computes `mayRepresentOverallQualityPosition`.                                                                                                                      |
| Evidence               | Constrained Evidence                                                                 | Proof associated via existing `projectId`. Frozen. Do not harvest into Release. Do not add `applicationId`.                                                                                                                                                                                                |

### 4.3 What does not exist

| Object                                                             | State                                                                                                         | Consequence                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Release aggregate / `qep_release`**                              | **MISSING.** Still out.                                                                                       | Do not invent a release record, release history timeline, or “this Release” container.                                                          |
| Source Context as understood source                                | **AB-04 not started**                                                                                         | Linked SCM / change events ≠ the Application’s source authority.                                                                                |
| Environment safety policy                                          | **AB-06 not started**                                                                                         | Category is already explicit (PRODUCTION vs Staging). Classification ≠ permission to treat Staging pass as Production readiness.                |
| Quality Context binding                                            | **WEAK**                                                                                                      | Quality engines exist independently. The facet must not be inferred from unrelated records.                                                     |
| Baseline review / accept / version / reuse ceremony                | **AB-07 not started**                                                                                         | Returning / new-release reuse of an accepted baseline is not a UX invention.                                                                    |
| Intent reconstruction                                              | **AB-03-R not started**                                                                                       | Not required for an honest Release adapter.                                                                                                     |
| Evidence-completeness / required-evidence inventory as a live fact | `requiredEvidenceMissing` defaults to `0` and `evidenceAvailable` is **false** unless an override is supplied | A `required_evidence_missing` gate is typically **not_evaluated**, not “evidence is complete”. Do not display `0` missing as proof of adequacy. |

### 4.4 The dangerous `ready` fact

`deriveReadinessPosture` can return `ready` when every **evaluated** active gate passed.

Fact collection today:

- unresolved blocking **risks** are counted (`risksAvailable: true`)
- critical defects / quality issues only if those counters exist
- executions and evidence are **not** generally available (`executionsAvailable: false`, `evidenceAvailable: false`)

Therefore a Application whose only active gates look at recorded risks, and which currently has none unresolved, can produce posture **`ready`** while:

- Intent is not accepted
- Documentation is missing
- Source Context is missing
- Production context is missing
- no executions were considered
- no evidence was considered
- no human has certified

That `ready` is a **gate-derived posture**. It is not “this Application is ready to release.” Constrained Release must never promote it to that sentence.

Phase 6 Readiness already states the correct specialist law: _Evidence-based briefing. No readiness score. Current Readiness Posture is derived, not a recommendation._ The heading landing must not undo that law by making Ready the product identity.

---

## 5. What APZQEP can truthfully conclude today

Each row is scoped. None is an overall Application release conclusion.

| From                   | APZQEP may say                                                                                                                                                                                                                        | APZQEP must not say                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Intent**             | Whether a statement exists; whether it has been human-accepted on a current Baseline version. Overall quality position **may** be represented only when Intent is accepted on that current version, and still scoped to other facets. | The Application is understood. The Application is ready. Missing Intent is failed quality.                                                                                        |
| **Documentation**      | Whether governed documentation items exist and what their recorded condition is (Overview already summarises without scoring).                                                                                                        | Documentation conformity. Evidence. Authority.                                                                                                                                    |
| **Source Context**     | That a repository or change event is **linked**, when that is recorded.                                                                                                                                                               | This Application conforms to its intended design. Linked SCM is understood source.                                                                                                |
| **Environments**       | Recorded environment names and safety-class labels. PRODUCTION is explicit.                                                                                                                                                           | Staging pass implies Production readiness. Classification is permission.                                                                                                          |
| **Quality Context**    | Whatever quality objects are actually known and associated.                                                                                                                                                                           | No quality problems. Completeness of quality work.                                                                                                                                |
| **Define**             | Recorded requirements, traces and coverage as definition/connection facts.                                                                                                                                                            | Uncovered requirements mean the Application must not be released. Coverage % as readiness.                                                                                        |
| **Test**               | What verification is defined, in progress, or recorded.                                                                                                                                                                               | Passing executions mean ready. Environment of a run is Production-safe.                                                                                                           |
| **Issues**             | Recorded defects and recorded quality risks, plus current attention. Absence of defects is not health. Risks are not inferred.                                                                                                        | No defects means no quality problems. Defect density / issue health.                                                                                                              |
| **Evidence**           | What proof is recorded and what it is associated with. Absence of proof is factual absence only.                                                                                                                                      | Evidence gap, inadequate proof, unreadiness, documentation missing, failed quality.                                                                                               |
| **Gates**              | That a named gate was passed, failed, or not evaluated against the facts then available.                                                                                                                                              | All quality work is done. The Application may ship.                                                                                                                               |
| **Readiness snapshot** | The current derived posture and which evaluations composed it, when a snapshot exists.                                                                                                                                                | Ready to release. Production ready. Overall quality position.                                                                                                                     |
| **Certification**      | That a named human recorded GO, CONDITIONAL_GO, NO_GO, or DEFER for a specific Application + Environment + change event, with the then-current snapshot and exceptions.                                                               | That decision is an Application Baseline acceptance. That it covers Production if the environment was not Production. That AI certified. That absence of a decision is Not Ready. |

**Harder question, answered:**

> Can APZQEP presently make the quality statement a conventional Release screen wants to make — Ready / Not Ready / certify-to-ship for this Application?

**No.**

It can make **scoped** statements about recorded gates, derived posture, and recorded human certification. It cannot make an overall Application release conclusion while Source Context, Production safety policy, Quality Context binding, or Baseline evolution remain missing, and while accepted Intent is absent it cannot represent an overall quality position at all.

---

## 6. What it cannot conclude — keep visible, do not implement around

| Missing capability                        | Why Release must not paper over it                                                                                                                    | Smallest later slice _if_ a future Owner wants the stronger statement                                                                                                         |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Accepted Intent on current Baseline**   | Overall quality position is non-authoritative. Work remains allowed.                                                                                  | Already computable (`mayRepresentOverallQualityPosition`). Intent write/accept APIs exist (AB-03-I-A/B). Customer Intent editor is UNDERSTAND presentation, not this adapter. |
| **Source Context (AB-04)**                | Linked change events ≠ understood source. Change-quality under Release → Changes must not be sold as source-to-intent conformity.                     | AB-04 Source Acquisition only. Not an SCM product. Not this UX slice.                                                                                                         |
| **Code↔docs / Graph-as-analyser (AB-05)** | Quality Graph is change-path impact. Using it as “the code matches the docs” would invent capability.                                                 | AB-05, separately authorised.                                                                                                                                                 |
| **Environment safety policy (AB-06)**     | PRODUCTION label is already explicit. Policy that _gates_ dispatch does not exist. Staging results remain Staging results.                            | AB-06 only if a surface must deny dispatch. Visual cue is already frozen. Do not implement policy because Release wants a safer Ready.                                        |
| **Quality Context binding**               | Must not infer “the Application’s quality context is complete” from the presence of defects, evidence, or gates.                                      | Smallest bind of known quality objects to the Baseline. Not a new quality engine. Not this slice.                                                                             |
| **AB-07 Baseline evolution**              | Returning Application / new release / retest reuse of an accepted baseline is not implemented. Certification history is not Baseline version history. | AB-07 review/accept/version/reuse. Overview already knows how to show accepted ≠ complete.                                                                                    |
| **Release aggregate**                     | DEF-002 describes a Release record. The repository has none. Inventing one here would be UI over missing plumbing.                                    | Still out. Keep the gap visible.                                                                                                                                              |
| **Evidence completeness**                 | Frozen by QEP-UX-06. `requiredEvidenceMissing = 0` with `evidenceAvailable = false` is **not** “evidence is complete”.                                | Do not reopen Evidence. Do not grow a proof-score in Release.                                                                                                                 |

**If an honest experience of “is this Application ready to release?” requires one of the rows above, identify that dependency rather than implementing around it.**

The finite adapter in §8 does **not** require those rows. It requires exposing the limitation.

Do not start AB-03-R, AB-04–07, AB-02.3-AI, QXT or Wave 5 from this file.

---

## 7. Can the existing Release surface become the final customer adapter without inventing capability?

**Yes — only as a constrained composition of recorded information plus an explicit authority boundary.**

**No — if the heading is allowed to mean Ready / Not Ready / GO for the Application.**

| Existing surface                                        | Honest reuse                                                                                  | Forbidden reuse                                                                                                                                                                         |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/workspace/qep/release` catalogue                      | Replace the **body** with the finite adapter. Keep the heading and secondary.                 | Leave it as a capability catalogue that implies a release decision lives here.                                                                                                          |
| Gates / Readiness / Certification specialist screens    | Keep as specialist destinations. Phase 6 Readiness/Certification already contain real policy. | Reskin them as the Release product. Flatten them into a dashboard of traffic lights.                                                                                                    |
| Overview release card                                   | Leave frozen. It already omits invented Release objects.                                      | Reopen it to show Ready as quality-at-a-glance. Constrained Release must be _more_ explicit about non-implication than Overview, because this heading is where drift becomes dangerous. |
| Changes cluster                                         | Remain under Release → Changes.                                                               | Become Source Context, AB-05 analysis, or a substitute Engineer engine.                                                                                                                 |
| Unused `qep-release-readiness-views.tsx` command-centre | Not routed. Do not resurrect as the customer identity.                                        | Tenant-wide flow counts as Application readiness.                                                                                                                                       |

The existing Release **screens** are stronger than the heading landing. The landing is a catalogue. The specialist Readiness view already refuses a readiness score. The specialist Certification view already requires a human, dual authority, and blocking-gate policy.

What does **not** yet exist is the Quality Engineering sentence at the heading: recorded information, plus what that information is authorised to conclude, plus what it is not.

That sentence can be composed from APIs that already exist. It does not need a new SoR. It does not need AB-04–07. It **does** need the discipline not to let `posture === "ready"` become the answer.

---

## 8. Smallest finite Release adapter

**IN** — if later authorised as QEP-UX-07 remainder, implement only:

- Replace the `/workspace/qep/release` home/catalogue body with a Constrained Release work surface (same class as Test / Issues / Evidence: heading landing body only).
- Keep the frozen secondary: **Overview · Gates · Readiness · Certification · Changes**.
- Answer the governing question in §2.
- Compose **existing** Application-associated records only:
  - Baseline authority boundary (`mayRepresentOverallQualityPosition` / overall quality position cue already used on Overview)
  - Gate definitions and latest evaluations via existing assurance APIs
  - Readiness snapshot via `getReadiness({ applicationId })` **when it exists**, labelled as derived posture
  - Recorded human certification decisions when they exist for this Application
  - Explicit “cannot conclude” facts from Baseline facet states already returned by existing APIs (missing / known / provisional / accepted — **not** scored)
- Honest empty states, including truthful `Application: None`.
- Open existing specialist destinations for genuine next work (Gates, Readiness, Certification, Changes).

**OUT**

- Ready / Not Ready as the heading identity or as a traffic light
- Release-health score, pass/fail theatre, completeness %, weighted status, synthetic readiness
- Invented Release aggregate or release history
- `applicationId` on Evidence, or any new Evidence SoR
- Harvesting Documentation, Platform Documents, or Evidence inventory onto Release
- Inferring Quality Context, documentation conformity, source-to-intent conformity, or Production readiness
- Treating absence of gates/snapshot/certification as **Not Ready**, failed quality, or an authoritative release gap
- Treating `ready` posture as a recommendation, a certification, or an overall quality position
- Displaying `requiredEvidenceMissing: 0` as evidence adequacy
- Redesigning Gates, Readiness, Certification, Changes, Graph, Journey, Early Check, PR Quality, Flows or SCM
- AB-03-R, AB-04–07, AB-02.3-AI, QXT, Wave 5, UX-09

### 8.1 Proposed bands (composition, not a mock)

1. **Header** — Release; governing question; Application name or truthful none; one sentence that recorded release information ≠ quality evidence ≠ quality position ≠ readiness ≠ human authority.
2. **What APZQEP is authorised to conclude** — the existing overall quality position cue. If Intent is not accepted on a current version: overall quality position is not yet authoritative. Work is still allowed.
3. **Recorded release information** — existing gates/evaluations as facts (passed / failed / not evaluated). Empty: _No recorded release information currently exists for this Application._ Factual absence only.
4. **Derived readiness posture** — show the snapshot **only if it exists**, with the Phase 6 law in customer language: derived from recorded gates; not a recommendation; not Production readiness; not overall quality position. If no snapshot: omit the posture; do not print Not Ready.
5. **Recorded human decisions** — existing certification outcomes as authority records, scoped to Application + Environment + change event. Empty: _No human certification decision is currently recorded for this Application._ That is not NO_GO.
6. **What this does not conclude** — explicit unknowns from Baseline facets already known to Overview (Documentation, Source Context, Production context, Quality Context). Information, not a gap KPI.
7. **Specialist Release work** — in-page links to Gates, Readiness, Certification, Changes. Not a second navigation row.

### 8.2 Empty copy — factual absence only

**No Application selected**

> Release does not invent a release decision when no Application is selected.

The truthful `Application: None` state is accepted behaviour, as it was for Overview through Evidence.

**No recorded release information**

> No recorded release information currently exists for this Application.

That does **not** mean:

- the Application is not ready
- verification failed
- quality failed
- evidence is inadequate
- documentation is missing
- a release gap has been authoritatively established
- NO_GO has been decided

**No human certification**

> No human certification decision is currently recorded for this Application.

That is not NO_GO, not DEFER, and not failed quality.

### 8.3 Implementation stop rule

If implementation cannot show an existing `ready` posture without it reading as “Ready to release”, **STOP AND REPORT**. Do not hide the snapshot. Do not invent a different score. Do not start AB-06 or a Release aggregate to make the word safer.

If Baseline facet APIs cannot establish the authority boundary honestly, **STOP AND REPORT**. Do not manufacture completeness.

---

## 9. What remains specialist

| Capability                                              | Stays at                                          | Why                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Gate definition, evaluation, history                    | `/workspace/qep/quality-gates`                    | Authoring and evaluation work. Not the heading sentence.                              |
| Readiness briefing / environment / change-event context | `/workspace/qep/release-readiness`                | Specialist composition of the snapshot. Keep its “derived, not a recommendation” law. |
| Certification decision workspace                        | `/workspace/qep/certification`                    | Human dual-authority decision. Deep UX remains UX-09.                                 |
| Journey, Early Check, PR Quality, Graph, Flows, SCM     | `/workspace/qep/release/changes` and their routes | Change-quality. Not Source Context. Not AB-05.                                        |
| Defects / Quality Risk                                  | Issues                                            | Do not steal attention or risk authoring.                                             |
| Evidence explorer / collections / capture               | Evidence                                          | Proof stays on Evidence.                                                              |
| Intent editor / documentation review                    | UNDERSTAND presentation later                     | Not Release.                                                                          |
| QXT                                                     | Never customer navigation                         | Frozen.                                                                               |

---

## 10. Proposed judging standard

After a later authorised implementation, Owner should ask:

> Does Overview → Define → Test → Issues → Evidence → **Release** feel like one continuous APZQEP Quality Engineering experience that makes only the quality statements the known and authorised information actually permits — rather than a Gates catalogue, a Ready/Not Ready board, or test management with a release dashboard?

And the harder question this reconciliation exists to protect:

> **Can APZQEP presently make the quality statement this Release screen wants to make?**

If the screen wants to say the Application is ready to release, the honest present answer is **no**, and the surface must say so by exposing the authority boundary — not by greening a posture.

---

## 11. STOP

QEP-UX-07 remainder — Constrained Release reconciliation is **ACCEPTED · CLOSED · FROZEN**.

Do **not** implement Constrained Release from this file.

Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding is **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A is **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**. AB-07-A is **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06 recon is **ACCEPTED · CLOSED · FROZEN**: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md). AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Living checkpoint: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **ACCEPTED · CLOSED · FROZEN**. QEP-UX-07: [APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Finite QE journey **COMPLETE**. Do not implement AB-07-B, AB-03-R, AB-02.3-AI, QXT, or Wave 5 from this freeze.

Do not reopen QEP-UX-01–07.

```text
QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
CLOSED · ACCEPTED · FROZEN
CERTIFICATION: ACCEPTED — 5/5 PLAYWRIGHT PASS

FINITE QUALITY ENGINEERING CUSTOMER JOURNEY:
COMPLETE

AB-03-R / AB-04–07 / AB-02.3-AI / QXT / WAVE 5:
UNTOUCHED

QUALITY CONTEXT BINDING:
DOMAIN MODEL ACCEPTED · FROZEN
QC-A CLOSED · ACCEPTED · FROZEN
THIN AB-07:
ACCEPTED · CLOSED · FROZEN
AB-07-A:
CLOSED · ACCEPTED · FROZEN
AB-04 / AB-06 RECON:
ACCEPTED · CLOSED · FROZEN
AB-04-A CLOSED · ACCEPTED · FROZEN
AB-06-A CLOSED · ACCEPTED · FROZEN
AB-06-B CLOSED · ACCEPTED · FROZEN
CONSTRAINED RELEASE REASSESSMENT:
ACCEPTED · CLOSED · FROZEN

NEXT: PRODUCT / RELEASE COMPLETION CHECKPOINT
NOT ANOTHER CAPABILITY SLICE

STOP
```
