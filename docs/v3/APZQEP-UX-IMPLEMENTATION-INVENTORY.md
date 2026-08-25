# APZQEP UX Implementation Inventory

| Field              | Value                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status             | **ACCEPTED · LOCKED**                                                                                                                                                                                                                                                                                                                                |
| Date               | 2026-08-23                                                                                                                                                                                                                                                                                                                                           |
| Authority          | Owner acceptance 2026-08-23 — _APZQEP DELIVERY PROGRAMME — OWNER ACCEPTANCE_                                                                                                                                                                                                                                                                         |
| Product model      | [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md) — **LOCKED**                                                                                                                                                                                                                                                                                    |
| Visual precedent   | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                                                                                                                                                               |
| Capability map     | [APZQEP-PRODUCT-UX-RECONCILIATION.md](./APZQEP-PRODUCT-UX-RECONCILIATION.md) — **ACCEPTED · IA LOCKED**                                                                                                                                                                                                                                              |
| Vision recon       | [APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md](./APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md) — **ACCEPTED**                                                                                                                                                                                                                          |
| Live IA            | `apps/web/lib/workbench/compose-qep-sidebars.ts` — **QEP-UX-01 ACCEPTED · FROZEN**. Evidence: `docs/v3/evidence/qep-ux-01/`.                                                                                                                                                                                                                         |
| Baseline programme | [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md) — **QEP-AB-01 and QEP-AB-02 DOMAIN MODELS ACCEPTED · FROZEN**. Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. AB-FND-01–04 **CLOSED · ACCEPTED · FROZEN**. AB-02.2 **DESIGN / RECONCILIATION ONLY**. AB-03–07 not started. |
| Minimum foundation | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md) — **ACCEPTED · LOCKED**.                                                                                                                                                                                                                    |
| AB-FND-01          | [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                                                                                           |
| AB-FND-02          | [APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                                                                                           |
| AB-FND-03          | [APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                                                                                           |
| AB-FND-04          | [APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                                                                                           |
| Implementation     | **Per-slice only.** AUTHORISE → IMPLEMENT → TEST → OWNER REVIEW → ACCEPT/FREEZE → NEXT                                                                                                                                                                                                                                                               |
| Wave 5             | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                      |
| QXT                | **CLOSED · ACCEPTED · FROZEN** — never customer navigation                                                                                                                                                                                                                                                                                           |

This is the **finite APZQEP delivery programme**: customer UX slices **QEP-UX-01–09** plus Application Understanding & Baseline slices **QEP-AB-01–07**. It maps existing repository capabilities onto the six locked customer surfaces. It does **not** redesign thirty routes. It does **not** create engines. It does **not** implement.

Understand / Application Baseline capabilities that this inventory originally recorded as indefinite **MISSING** are now a **named programme**. They remain unimplemented. They are no longer outside delivery.

The earlier stub in Product UX reconciliation §12 (`QEP-UX-00`…`QEP-UX-07`) is **superseded** by this document.

---

```text
APZQEP DELIVERY PROGRAMME: ACCEPTED · LOCKED
DO NOT IMPLEMENT SLICES WITHOUT NAMED AUTHORISATION
DO NOT RUN AB-01–07 AS ONE BLOCK
DO NOT IMPLEMENT VISUAL 01 BODY
DO NOT IMPLEMENT AB-01 FROM THIS FILE
DO NOT IMPLEMENT AB-02 FROM THIS FILE
DO NOT EXPOSE QXT
DO NOT START WAVE 5
```

---

## 1. What this programme is

APZQEP already contains a complete quality-engineering loop in the repository. The customer problem is **composition and vocabulary**, not missing sophistication.

**Customer surfaces (locked):**

**Overview · Define · Test · Issues · Evidence · Release**

Application is **context**, not a seventh tab. QUALITY rail = **APZQEP only**. SECURITY rail = **APZPEN only**. Customer noun is **Test**. Insights / AI / QI / Reports are **overflow**. Settings are **admin**. QXT is **machinery**.

Visual 01 is the **workspace visual precedent**. Later surfaces inherit its language; they are not redesigned from scratch.

Visual 01 amendments that bind every slice:

1. Incomplete Application Baseline **does not block work**. An **overall Application quality position** is not authoritative until Intent is human-accepted on a current Baseline version. Each quality statement is **scoped** to accepted/known context. Facets must show **accepted / known / provisional / missing** honestly. No completeness %. No traffic-light facets.
2. Environment context must be unmistakable. **PRODUCTION must be explicitly identifiable.** Visual/safety precedent only — do not implement production execution policy.
3. Primary action is contextual **Continue work**, not universal Continue testing.

---

## 2. Classification

| Class         | Meaning                                                                                                                                                                                 | Typical work                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **REUSE**     | Keep the SoR, API, and route. Do not rewrite domain behaviour.                                                                                                                          | Same package, same contracts                           |
| **RECOMPOSE** | Same capability; new customer home (nav / grouping / destination). Specialist URLs stay.                                                                                                | Master IA + workspace chrome                           |
| **EXTEND**    | Thin visual adapter in Visual 01 language. Same APIs. No new SoR.                                                                                                                       | Presentation only                                      |
| **MISSING**   | Genuine gap. If it is fundamental to Understand / Application Baseline, it is a **QEP-AB** slice — planned, not indefinite. Otherwise it stays out (e.g. Release aggregate, LEARN tab). | Do not implement from Visual 01 or from this inventory |

A capability may be **REUSE** at the SoR and **RECOMPOSE** at the nav in the same slice. That is expected.

---

## 3. Finite mapping — six customer surfaces

### 3.1 Overview

**Lifecycle:** Understand + attention. **Visual authority:** Visual 01.

| Capability                            | Today                                                                                                | Class                                                   | Programme treatment                                                                                                                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality Command Centre                | `/workspace/qep` · `/workspace/qep/home` — real APIs (defects, assigned executions, coverage, audit) | **EXTEND**                                              | Become Overview composition: greeting, Application context, attention, Continue work, release cue. No invented KPIs. Omit any signal with no API.                                                                            |
| My Work                               | `/workspace/qep/my-work`                                                                             | **REUSE** + **RECOMPOSE**                               | Keep route. Overview “View my work” and **Continue work** destination. Not a primary IA heading.                                                                                                                             |
| Application selector                  | Session `apzqep.selectedApplicationId`                                                               | **REUSE** + **EXTEND**                                  | Remains context control, not a tab.                                                                                                                                                                                          |
| Applications list / detail            | `/workspace/qep/applications` · `/{id}`                                                              | **REUSE** + **RECOMPOSE**                               | Portfolio is not a primary heading. List remains a destination from Overview / selector. Detail stays Application setup (repos, envs, targets, people).                                                                      |
| Application environments              | Detail tab; categories `development \| test \| staging \| production \| custom`                      | **REUSE** + **EXTEND**                                  | Header Environment control. Names stay explicit. **PRODUCTION** distinct. Do not gate execution on `category`.                                                                                                               |
| Application Baseline **presentation** | No Baseline SoR yet. Pieces exist: repo **links**, environments, quality objects via `projectRefs`   | **EXTEND** in **QEP-UX-02** only after **QEP-AB-01–07** | Honest facet states. Scoped authority. Never fake accepted intent. Never lock work. Never completeness %. Never traffic-light facets. Never imply coverage of missing Documentation, Source, Production, or Quality Context. |
| Application Baseline **authority**    | Does not exist as SoR                                                                                | **MISSING** → **QEP-AB-01**, **QEP-AB-07**              | Planned. Not QEP-UX-01. Not a fake Overview card.                                                                                                                                                                            |
| Accepted intent                       | Does not exist                                                                                       | **MISSING** → **QEP-AB-03**, **QEP-AB-01**              | Until then, facet is **missing**. Do not claim “Human-accepted intent”.                                                                                                                                                      |
| Documentation ingest                  | Permission `qep.requirements.import` without import route                                            | **MISSING** → **QEP-AB-02**                             | Domain model frozen: [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md). Not implemented. Requirements present ≠ ingested documentation.                                           |
| Continue work                         | Assigned executions on Command Centre / My Work                                                      | **EXTEND**                                              | Contextual destination: execution, requirement, issue, evidence, or release — whichever is the genuine current work. Testing only when that is the work.                                                                     |

**Not Overview work:** new engines, quality scores, Release aggregate, a single onboarding wizard. Application Understanding is **QEP-AB**, consumed by Overview in QEP-UX-02.

---

### 3.2 Define

**Lifecycle:** Define. Quality objects that say what the Application is intended to be.

| Capability                 | Today                                              | Class                       | Programme treatment                                                                           |
| -------------------------- | -------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------- |
| Requirements               | `/workspace/qep/requirements` · `qep-requirements` | **REUSE** + **EXTEND**      | Primary Define work. Thin Visual 01 adapter. Nested new/edit stay.                            |
| Requirement baselines      | `/workspace/qep/requirements/baselines`            | **REUSE** + **RECOMPOSE**   | Stay under Define, not a top-level heading. Not Application Baseline.                         |
| Requirement relationships  | `/workspace/qep/requirements/relationships`        | **REUSE** + **RECOMPOSE**   | Define child.                                                                                 |
| Traceability               | `/workspace/qep/traceability` · `qep-traceability` | **REUSE** + **RECOMPOSE**   | Moves from Assure to **Define** (definition ↔ verification links). Deep matrix UX is Phase D. |
| Coverage                   | `/workspace/qep/enterprise-requirements/coverage`  | **REUSE** + **RECOMPOSE**   | Moves from Assure to **Define**. Real derived counts only.                                    |
| `qep-definition`           | API-centric                                        | **REUSE**                   | No new workspace destination.                                                                 |
| Documentation as authority | No ingest / store                                  | **MISSING** → **QEP-AB-02** | Planned. Until then, Requirements remain the implemented definition SoR.                      |

---

### 3.3 Test

**Lifecycle:** Test + Engineer-in-test. Customer noun is **Test**. Do not expose Test / Verify as two headings.

| Capability                       | Today                                                        | Class                     | Programme treatment                              |
| -------------------------------- | ------------------------------------------------------------ | ------------------------- | ------------------------------------------------ |
| Test Cases / specifications      | `/workspace/qep/test-specifications`                         | **REUSE** + **EXTEND**    | Primary Test library. Designer is Phase D.       |
| Test Suites                      | `/workspace/qep/suites`                                      | **REUSE** + **RECOMPOSE** | Test child.                                      |
| Test Plans                       | `/workspace/qep/test-plans`                                  | **REUSE** + **RECOMPOSE** | Test child.                                      |
| Executions                       | `/workspace/qep/test-execution`                              | **REUSE** + **RECOMPOSE** | Test child.                                      |
| Manual Execution                 | `/workspace/qep/execution-workspace` (Verify today)          | **REUSE** + **RECOMPOSE** | Under **Test**. Session UX is Phase D.           |
| Automation                       | `/workspace/qep/automation`                                  | **REUSE** + **RECOMPOSE** | Under **Test**. Mask engines. Do not expose QXT. |
| Exploratory Sessions             | `/workspace/qep/exploratory-sessions`                        | **REUSE** + **RECOMPOSE** | Under **Test**.                                  |
| UI / UX Plans                    | `/workspace/qep/ui-ux-plans`                                 | **REUSE** + **RECOMPOSE** | Under **Test**.                                  |
| Execution plans                  | `/workspace/qep/execution-plans` — **hidden** from Master IA | **REUSE** + **RECOMPOSE** | Bring under **Test**. Keep URL.                  |
| Verification workbench           | `/workspace/qep/verification` — hidden                       | **REUSE** + **RECOMPOSE** | Test destination, not a second noun. Keep URL.   |
| Verification Design              | `/workspace/qep/verification-design` — hidden                | **REUSE** + **RECOMPOSE** | Test authoring. Deep UX Phase D.                 |
| Verification Library alias       | `/workspace/qep/verification-library`                        | **REUSE**                 | Alias onto Suites. Do not add a leaf.            |
| Execution alias                  | `/workspace/qep/execution`                                   | **REUSE**                 | Alias onto test-execution.                       |
| QXT / quality-execution dispatch | Out of process                                               | **REUSE** machinery       | **Never** a Test leaf. Never customer nav.       |

---

### 3.4 Issues

**Lifecycle:** Assure (problems and risk). Not all of Assure — Evidence and gates leave this heading.

| Capability   | Today                                    | Class                     | Programme treatment  |
| ------------ | ---------------------------------------- | ------------------------- | -------------------- |
| Defects      | `/workspace/qep/defects` · `qep-defects` | **REUSE** + **EXTEND**    | Primary Issues work. |
| Quality Risk | `/workspace/qep/risk` · `qep-assurance`  | **REUSE** + **RECOMPOSE** | Issues child.        |

Do not fold Evidence or Gates into Issues.

---

### 3.5 Evidence

**Lifecycle:** Assure (proof). First-class customer heading so proof is not a defect sub-tab.

| Capability   | Today                                      | Class                  | Programme treatment                |
| ------------ | ------------------------------------------ | ---------------------- | ---------------------------------- |
| Evidence SoR | `/workspace/qep/evidence` · `qep-evidence` | **REUSE** + **EXTEND** | Sole primary Evidence destination. |

Related proof (trace links, coverage, audit excerpts) may _link here_. They are not Evidence leaves.

---

### 3.6 Release

**Lifecycle:** Release + hidden Engineer (change-quality). **Changes** belongs here.

| Capability                  | Today                                         | Class                       | Programme treatment                                                                                                |
| --------------------------- | --------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Quality Gates               | `/workspace/qep/quality-gates` (Assure today) | **REUSE** + **RECOMPOSE**   | Release child.                                                                                                     |
| Readiness                   | `/workspace/qep/release-readiness`            | **REUSE** + **EXTEND**      | Release child.                                                                                                     |
| Certification               | `/workspace/qep/certification`                | **REUSE** + **EXTEND**      | Human decision. Deep UX Phase D. AI cannot certify.                                                                |
| RC alias                    | `/workspace/qep/rc`                           | **REUSE**                   | Alias; not a leaf.                                                                                                 |
| Quality Journey             | `/workspace/qep/quality-journey` — hidden     | **REUSE** + **RECOMPOSE**   | **Release → Changes**. Keep URL. Do not build a new engine.                                                        |
| Early Check                 | `/workspace/qep/early-check` — hidden         | **REUSE** + **RECOMPOSE**   | Release → Changes. Advisory; `autoCertified: false`.                                                               |
| PR Quality                  | `/workspace/qep/pr-quality` — hidden          | **REUSE** + **RECOMPOSE**   | Release → Changes.                                                                                                 |
| Quality Graph               | `/workspace/qep/quality-graph` — hidden       | **REUSE** + **RECOMPOSE**   | Release → Changes. Change-path impact — **not** code↔docs analysis (**QEP-AB-05** is that gap). Deep UX QEP-UX-09. |
| Quality Flows               | `/workspace/qep/quality-flows` — hidden       | **REUSE** + **RECOMPOSE**   | Release → Changes (orchestration).                                                                                 |
| Builds & CI / SCM           | `/workspace/qep/scm` (Engineering today)      | **REUSE** + **RECOMPOSE**   | Release → Changes (or Release supporting).                                                                         |
| Source workspace            | `/workspace/source` if `source.read`          | **REUSE**                   | Independent entitlement. Link + live proxy today. Acquisition/snapshot is **QEP-AB-04**. Not a QUALITY tab.        |
| Release aggregate           | Does not exist                                | **MISSING**                 | Still out. Overview/Release may show **gate / readiness / certification** state. Do not invent a Release object.   |
| Production execution policy | Environment `category` is a **label**         | **MISSING** → **QEP-AB-06** | Planned. QEP-UX-01 PRODUCTION cue remains visual-only until AB-06.                                                 |

---

## 4. Overflow — not primary IA

These remain product. They are not the six headings.

| Capability                                  | Today                                 | Class                     | Programme treatment                                         |
| ------------------------------------------- | ------------------------------------- | ------------------------- | ----------------------------------------------------------- |
| AI Companion / Generate / Review / Analysis | Insights leaves                       | **REUSE** + **RECOMPOSE** | Overflow. AI remains non-authoritative. Human review stays. |
| Quality Intelligence                        | `/workspace/qep/quality-intelligence` | **REUSE** + **RECOMPOSE** | Overflow. May feed Overview later; no invented scores.      |
| Reports                                     | `/workspace/qep/enterprise-reporting` | **REUSE** + **RECOMPOSE** | Overflow.                                                   |
| Dashboards                                  | `/workspace/qep/dashboards` — hidden  | **REUSE** + **RECOMPOSE** | Overflow. Not a Master IA leaf unless entitled and needed.  |
| Learning / knowledge                        | `/workspace/qep/learning`             | **REUSE**                 | Overflow / specialist. LEARN is not a tab.                  |
| Search                                      | `/workspace/qep/search`               | **REUSE**                 | Platform/workspace search, not a heading.                   |
| Domains                                     | `/workspace/qep/domains`              | **REUSE**                 | Specialist. Not a primary leaf.                             |
| Settings / Integrations / Audit             | Administration leaves                 | **REUSE** + **RECOMPOSE** | Settings overflow. Audit stays investigation machinery.     |
| MCP / DX                                    | `/workspace/qep/mcp-dx`               | **REUSE**                 | Specialist / superseded. Not customer IA.                   |
| QXT                                         | Frozen toolchain                      | **REUSE**                 | Invisible.                                                  |

---

## 5. Gaps — now in QEP-AB vs still out

Fundamental Understand gaps are **planned** in [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md). They are **not** implemented. They are **not** QEP-UX-01.

| Gap                                                                                                           | Programme     |
| ------------------------------------------------------------------------------------------------------------- | ------------- |
| Application Baseline authority (five facets, provenance, acceptance)                                          | **QEP-AB-01** |
| Documentation ingest (not “upload a PDF”)                                                                     | **QEP-AB-02** |
| Intent & AI-assisted documentation (AI never silent intent)                                                   | **QEP-AB-03** |
| Source acquisition (link + snapshot/upload; not an SCM product)                                               | **QEP-AB-04** |
| Application Understanding (intent ↔ docs ↔ reqs ↔ source ↔ tests ↔ behaviour); findings not silent SoR writes | **QEP-AB-05** |
| Environment intelligence & safety (Dev / Staging / Production as context; APZPEN preserved)                   | **QEP-AB-06** |
| Baseline acceptance & evolution (reuse on returning release)                                                  | **QEP-AB-07** |

Still **out** of both UX and AB programmes:

| Gap                                              | Why it stays out                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Release aggregate                                | Gates / readiness / certification **REUSE**. Do not invent a Release object here                  |
| Organisational LEARN product / LEARN tab         | QI/AI remain overflow (QEP-UX-08)                                                                 |
| New Engineer engine                              | Journey / Early Check / PR Quality / Graph / Flows / SCM **already exist** (QEP-UX-07 recomposes) |
| QXT programme changes                            | **CLOSED · ACCEPTED · FROZEN**                                                                    |
| Pretending Quality Graph is a code↔docs analyser | Forbidden; AB-05 is the real gap                                                                  |

Customer maturity (**Greenfield · Documented existing · Partially documented · Undocumented existing · Legacy · Returning / new release / retest**) is fundamental. Do not force one onboarding wizard.

---

## 6. Delivery programme (finite slices)

Authorise **one slice at a time**. Do not start Wave 5. **This amendment does not authorise any slice.**

### 6.1 Sequencing (locked)

```text
QEP-UX-01 → review/freeze
    ↓
QEP-AB-01 → review/freeze → AB-02 → … → AB-07 → review/freeze
    ↓
QEP-UX-02 → QEP-UX-03–08 → QEP-UX-09 when separately authorised
```

**AUTHORISE → IMPLEMENT → TEST → OWNER REVIEW → ACCEPT/FREEZE → NEXT SLICE**

A later slice must not begin merely because the preceding implementation completed.

**Living remaining-sequence (2026-08-24):** the mechanical `QEP-UX-02 → QEP-UX-03–08 → QEP-UX-09` advice above is **superseded** by [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. QEP-UX-01 through QEP-UX-06 remainder remain frozen. Constrained Release recon is **ACCEPTED · CLOSED · FROZEN**; implementation not authorised. Capability-gap sequencing is **ACCEPTED · CLOSED · FROZEN**. Quality Context Binding: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not implement AB-07-B from this inventory. Do not treat seven remaining UX numbers as seven remaining implementation slices. This inventory stays **LOCKED**; its IA mapping in §§3–4 is not reopened.

QEP-UX-02 must **not** implement a fake Application Baseline before QEP-AB-01–07 provide authority.

### 6.2 Customer UX slices (preserved)

| Slice         | Name                       | Surfaces                | Class                      | In scope                                                                                                                                                                                                                                                | Out of scope                                                                                                                                          |
| ------------- | -------------------------- | ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **QEP-UX-00** | IA vocabulary + Visual 01  | —                       | Done                       | Locked IA; Visual 01 **ACCEPTED · FROZEN** with three amendments                                                                                                                                                                                        | Code                                                                                                                                                  |
| **QEP-UX-01** | Workspace IA recomposition | All six (nav only)      | **RECOMPOSE**              | `compose-qep-sidebars.ts` → Overview · Define · Test · Issues · Evidence · Release. Application as context. Environment control in chrome with PRODUCTION **visual** cue. Map leaves per §§3–4. Keep every specialist URL. Permission filter unchanged. | Restyle working screens; delete routes; QXT; Baseline SoR; AB-01–07; fake accepted facets                                                             |
| **QEP-UX-02** | Overview composition       | Overview                | **EXTEND**                 | Visual 01 layout. **Depends on QEP-AB-01–07** for Baseline authority. Continue work. Omit missing signals. Honest scoped authority.                                                                                                                     | Fake intent; work lock; new KPIs; completeness %; traffic-light facets; “quality passed” covering unknown dimensions; implementing AB inside Overview |
| **QEP-UX-03** | Define surface             | Define                  | **RECOMPOSE** + **EXTEND** | Thin adapter for Requirements. Nested baselines/relationships. Rehome Traceability + Coverage as Define children. Same APIs.                                                                                                                            | Doc ingest (AB-02); Application Baseline SoR                                                                                                          |
| **QEP-UX-04** | Test surface               | Test                    | **RECOMPOSE** + **EXTEND** | Collapse Verify into Test. Rehome execution-plans + verification (+ design) as Test destinations. Mask automation engines.                                                                                                                              | QXT UI; designer/session deep UX                                                                                                                      |
| **QEP-UX-05** | Issues surface             | Issues                  | **RECOMPOSE** + **EXTEND** | Defects + Quality Risk. Thin Visual 01 adapter.                                                                                                                                                                                                         | Evidence, gates                                                                                                                                       |
| **QEP-UX-06** | Evidence surface           | Evidence                | **EXTEND**                 | Evidence SoR as its own heading. Thin adapter.                                                                                                                                                                                                          | New evidence engine; documentation library                                                                                                            |
| **QEP-UX-07** | Release + Changes          | Release                 | **RECOMPOSE** + **EXTEND** | Gates + Readiness + Certification. Rehome Journey / Early Check / PR Quality / Graph / Flows / SCM under **Release → Changes**.                                                                                                                         | New Engineer engine; Release aggregate; Graph-as-docs-analyser; production policy (AB-06)                                                             |
| **QEP-UX-08** | Overflow                   | Insights · Settings     | **RECOMPOSE**              | AI / QI / Reports / Dashboards as overflow. Settings / Integrations / Audit. AI non-authoritative.                                                                                                                                                      | QXT; LEARN tab                                                                                                                                        |
| **QEP-UX-09** | Deep work surfaces         | Test · Define · Release | Deferred                   | Manual session, specification/verification designer, traceability matrix, certification decision, Quality Graph. **Requires Owner visual layouts after QEP-UX-01–08.**                                                                                  | Domain rewrite                                                                                                                                        |

### 6.3 Application Understanding & Baseline slices (added)

Detail: [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md). **QEP-AB-01 DOMAIN MODEL ACCEPTED · FROZEN**. **QEP-AB-02 DOMAIN MODEL ACCEPTED · FROZEN**. Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. AB-FND-01–04 **CLOSED · ACCEPTED · FROZEN**. AB-02.2 **COMPLETE · ACCEPTED · CLOSED · FROZEN**. AB-02.3 **DOMAIN MODEL ACCEPTED · FROZEN**; inventory **ACCEPTED · LOCKED**; **AB-02.3-A CLOSED · ACCEPTED · FROZEN**; **AB-02.3-B CLOSED · ACCEPTED · FROZEN**; **AB-02.3-C CLOSED · ACCEPTED · FROZEN**. **AB-03-I-A CLOSED · ACCEPTED · FROZEN**. **AB-03-I-B CLOSED · ACCEPTED · FROZEN**. **QEP-AB-03-R and AB-04–07** remain **NOT STARTED**. Do not implement from this inventory.

| Slice         | Name                               | Class                                                                                                                                                                                                     |
| ------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **QEP-AB-01** | Application Baseline Authority     | **DOMAIN MODEL ACCEPTED · FROZEN**. Minimum SoR delivered in AB-FND-01–04. Ceremony remains AB-07                                                                                                         |
| **QEP-AB-02** | Documentation Authority & Ingest   | **DOMAIN MODEL ACCEPTED · FROZEN**. AB-02.1 in foundation. AB-02.2 acquisition complete. AB-02.3 domain frozen; **AB-02.3-A CLOSED · ACCEPTED · FROZEN**. Platform Documents = machinery; QEP = authority |
| **QEP-AB-03** | Intent & AI-Assisted Documentation | Human accept only; AI never silent intent                                                                                                                                                                 |
| **QEP-AB-04** | Source Acquisition                 | Connected SCM + snapshot/upload; not an SCM product                                                                                                                                                       |
| **QEP-AB-05** | Application Understanding          | Findings/proposals; Graph is not this analyser                                                                                                                                                            |
| **QEP-AB-06** | Environment Intelligence & Safety  | Dev / Staging / Production as context; APZPEN preserved; QXT not reopened                                                                                                                                 |
| **QEP-AB-07** | Baseline Acceptance & Evolution    | Review, accept, version, reuse on returning release                                                                                                                                                       |

Package-local sidebars in `qep-*` must not become a second APZHUB frame. Wave 4 composition stands: **APZHUB owns the frame. APZQEP owns the workspace.**

---

## 7. Slice status

- QEP-UX-00: done
- **QEP-UX-01: ACCEPTED · FROZEN**
- **QEP-AB-01 DOMAIN MODEL: ACCEPTED · FROZEN** (minimum SoR delivered in foundation; AB-07 ceremony not started)
- **QEP-AB-02 DOMAIN MODEL: ACCEPTED · FROZEN** (AB-02.1 delivered in foundation; AB-02.2 acquisition complete; AB-02.3 domain model frozen; AB-02.3-A implemented awaiting Owner review; AB-03 not started)
- **MINIMUM BASELINE FOUNDATION PLAN: ACCEPTED · LOCKED**
- **AB-FND-01: CLOSED · ACCEPTED · FROZEN**
- **AB-FND-02: CLOSED · ACCEPTED · FROZEN**
- **AB-FND-03: CLOSED · ACCEPTED · FROZEN**
- **AB-FND-04: CLOSED · ACCEPTED · FROZEN**
- **MINIMUM APPLICATION BASELINE FOUNDATION: COMPLETE · ACCEPTED · CLOSED · FROZEN**
- **AB-02.2 DOMAIN DESIGN: ACCEPTED · FROZEN**
- **AB-02.2-A: CLOSED · ACCEPTED · FROZEN**
- **AB-02.2-B: CLOSED · ACCEPTED · FROZEN**
- **AB-02.2-C: CLOSED · ACCEPTED · FROZEN**
- **AB-02.2-D: CLOSED · ACCEPTED · FROZEN**
- **AB-02.2 GOVERNED DOCUMENT ACQUISITION: COMPLETE · ACCEPTED · CLOSED · FROZEN**
- **AB-02.3 DOMAIN MODEL: ACCEPTED · FROZEN**
- **AB-02.3-A: CLOSED · ACCEPTED · FROZEN**
- QEP-AB-03–07: planned, not authorised
- **QEP-UX-02: CLOSED · ACCEPTED · FROZEN**
- Remaining UX recon: [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- **QEP-UX-03 remainder: CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md)
- Constrained Test recon: [APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md](./APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- **QEP-UX-04 remainder: CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md)
- Constrained Issues recon: [APZQEP-QEP-UX-05-CONSTRAINED-ISSUES-RECONCILIATION.md](./APZQEP-QEP-UX-05-CONSTRAINED-ISSUES-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- **QEP-UX-05 remainder: CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md)
- Constrained Evidence recon: [APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md](./APZQEP-QEP-UX-06-CONSTRAINED-EVIDENCE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- **QEP-UX-06 remainder: CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md)
- Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- **QEP-UX-07 remainder: CLOSED · ACCEPTED · FROZEN** — [APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-07-IMPLEMENTATION-REPORT.md). Certification **ACCEPTED — 5/5 Playwright PASS**. Finite QE customer journey **COMPLETE**.
- Constrained Release authority-chain reassessment: [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **ACCEPTED · CLOSED · FROZEN**
- Capability-gap sequencing: [APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md](./APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**
- Quality Context Binding: [APZQEP-QUALITY-CONTEXT-BINDING.md](./APZQEP-QUALITY-CONTEXT-BINDING.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. QC-A: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Thin AB-07: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-04 / AB-06: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not implement AB-07-B.

**Next programme decision:** product/release completion checkpoint — not another capability slice. Do not reopen frozen slices.

---

## STOP FOR OWNER REVIEW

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

AB-02.3 IMPLEMENTATION INVENTORY:
ACCEPTED · LOCKED

AB-02.3-A:
CLOSED · ACCEPTED · FROZEN

AB-02.3-B:
CLOSED · ACCEPTED · FROZEN

AB-02.3-C:
CLOSED · ACCEPTED · FROZEN

AB-02.3-AI:
DEFERRED

UNDERSTAND CAPABILITY RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

AB-03-I DOMAIN MODEL:
ACCEPTED · FROZEN

AB-03-I-A:
CLOSED · ACCEPTED · FROZEN

AB-03-I-B:
CLOSED · ACCEPTED · FROZEN

UNDERSTAND IMPLEMENTATION CHECKPOINT:
ACCEPTED · CLOSED · FROZEN

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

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
CLOSED · ACCEPTED · FROZEN

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
CLOSED · ACCEPTED · FROZEN
CERTIFICATION: ACCEPTED — 5/5 PLAYWRIGHT PASS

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
AB-04-A CLOSED · ACCEPTED · FROZEN
AB-06-A CLOSED · ACCEPTED · FROZEN
AB-06-B CLOSED · ACCEPTED · FROZEN
CONSTRAINED RELEASE REASSESSMENT:
ACCEPTED · CLOSED · FROZEN

QEP-UX-09:
DEFERRED ENHANCEMENT

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED

NEXT: PRODUCT / RELEASE COMPLETION CHECKPOINT
NOT ANOTHER CAPABILITY SLICE

STOP
```

Implementation report: [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN**. Evidence in `docs/v3/evidence/qep-ux-01/` is navigation/composition authority. QEP-UX-02: [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Remaining UX: [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Constrained Define: [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Test recon: [APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md](./APZQEP-QEP-UX-04-CONSTRAINED-TEST-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Implementation: [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md).

AB-01 domain model: [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) — **ACCEPTED · FROZEN**.

AB-02 domain model: [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) — **ACCEPTED · FROZEN**.

Foundation plan: [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md) — **ACCEPTED · LOCKED**.

AB-FND-01: [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-FND-02: [APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-FND-03: [APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-FND-04: [APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

Foundation closure: [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) — **COMPLETE · ACCEPTED · CLOSED · FROZEN**.

Live Postgres item: [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md) — **OPEN · ENVIRONMENT LIMITATION**.

AB-02.2: [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) — **ACCEPTED · FROZEN**.

AB-02.2-A: [APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-02.2-B: [APZQEP-AB-02.2-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-02.2-C: [APZQEP-AB-02.2-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-C-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-02.2-D: [APZQEP-AB-02.2-D-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-D-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**.

AB-02.2 acquisition: [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md) — **COMPLETE · ACCEPTED · CLOSED · FROZEN**.

AB-02.3: [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. Implementation inventory: [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. AB-02.3-A: [APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-02.3-B: [APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-02.3-C: [APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not start AB-03 from this inventory.
