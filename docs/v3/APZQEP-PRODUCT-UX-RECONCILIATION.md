# APZQEP Product UX — reconciliation and design preparation

| Field           | Value                                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date            | 2026-08-22                                                                                                                                                |
| Status          | **RECONCILIATION ACCEPTED · IA LOCKED · OVERVIEW VISUAL AWAITING OWNER REVIEW**                                                                           |
| Authority       | Owner brief 2026-08-22 — _APZQEP PRODUCT UX — RECONCILIATION AND DESIGN PREPARATION_; Owner acceptance 2026-08-22 (locked IA); Overview visual 2026-08-23 |
| Wave 4          | Authenticated composition only — **APZHUB owns the frame. APZQEP owns the workspace.**                                                                    |
| Wave 5          | **NOT STARTED** — APZQEP UX is a **separate product design programme**, not Wave 5                                                                        |
| Implementation  | **DO NOT IMPLEMENT**                                                                                                                                      |
| Overview visual | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **AWAITING OWNER REVIEW**                                                                |
| QXT             | **CLOSED · ACCEPTED · FROZEN** — not reopened                                                                                                             |

This document records **what APZQEP actually contains today**, how that maps to three customer journeys, and the **accepted** human information architecture.

Owner accepted this reconciliation on 2026-08-22. The IA below is **locked**. The Overview visual is the next design precedent. It does **not** redesign working surfaces in code. It does **not** change domain behaviour.

Product definition pack [APZQEP-DEF-002](../products/apzqep/product-definition/README.md) remains authoritative for _what the product is_. This reconciliation is against the **implemented** workspace (`/workspace/qep`), packages `qep-*`, and the live Master IA in `apps/web/lib/workbench/compose-qep-sidebars.ts`.

Where DEF-002 describes role workspaces, executive scorecards, or widgets that the current UI does not render, they are marked **definition, not implemented UI**.

---

```text
DO NOT IMPLEMENT
DO NOT START WAVE 5
DO NOT CHANGE QEP DOMAIN BEHAVIOUR
DO NOT REOPEN THE QUALITY EXECUTION TOOLCHAIN
DO NOT DELETE EXISTING CAPABILITY
```

## Owner locked decisions (2026-08-22)

- **Application is the context**, not another permanent navigation section.
- **Overview · Define · Test · Issues · Evidence · Release** is the primary customer IA.
- **Quality Command Centre survives** as the new Overview, not as an engineering-style dashboard.
- **Changes** belongs under Release.
- **Insights** is secondary/overflow.
- **Settings** contains QEP-specific administration / integrations / audit where authorised.
- **QXT remains completely invisible** as customer navigation.
- Journeys: **New Application / Existing Application / New Release or Retest**.
- Recorded gaps are accepted. In particular, do **not** pretend QEP currently analyses source code against documentation automatically.
- Customer noun is **“Test”**. Do not expose the internal Test/Verification split to ordinary users.

Visual precedent: [APZQEP Visual 01 — Overview](./APZQEP-VISUAL-01-OVERVIEW.md). **Not implementation authority.**

---

## Executive finding

APZQEP is a **complete quality-engineering platform in the repository**, not a thin test-case manager. The backend loop is real:

**Application / project context → requirements → verification assets → execution (manual, automated, exploratory) → defects / risk / evidence → readiness → human certification.**

The customer problem is not missing sophistication. It is that the **implemented UX exposes that loop as 10 navigation sections and 31 Master IA destinations**, plus a second set of specialist routes the router still serves that are **not** in the Master IA (search, learning, verification, dashboards, execution-plans, quality-flows, PR quality, quality-graph, domains, quality-journey, early-check, MCP, and catalogue aliases).

Wave 4 correctly stopped at composition. The Quality Command Centre, Application detail, and every working module remain **engineering-shaped screens**. They have not been designed as a commercial SaaS product.

**Application is already the intended working context in code** (session-selected application, `projectRefs`, environments and repositories on Application detail). Most list/work screens are still **global module UIs** that optionally _filter_ by that context. They are not yet an Application workspace.

---

## 1. Existing capability / screen inventory

Classification: **P** primary work · **S** supporting · **C** configuration · **M** system machinery.

### 1.1 Current Master IA (what the entitled user is offered)

Implemented in `compose-qep-sidebars.ts`. **10 sections, 31 leaves.** Wave 4 presents this **inside the APZHUB workspace** (grouped nav). Destinations are existing Product IA — not a new QEP layout. Environments are **not** a leaf; they live on Application Detail.

| Area (today)      | Destination          | Route                                             | Purpose                                                         | Class |
| ----------------- | -------------------- | ------------------------------------------------- | --------------------------------------------------------------- | ----- |
| Home              | Overview             | `/workspace/qep` · `/workspace/qep/home`          | Quality Command Centre                                          | P     |
| Home              | My Work              | `/workspace/qep/my-work`                          | Assigned executions / work queue                                | P     |
| Portfolio         | Applications         | `/workspace/qep/applications`                     | Application list (alias `/workspace/qep/portfolio`)             | P     |
| Define            | Requirements         | `/workspace/qep/requirements`                     | Author / approve requirements; nested baselines & relationships | P     |
| Test              | Test Cases           | `/workspace/qep/test-specifications`              | Verification / test-case library and designer                   | P     |
| Test              | Test Suites          | `/workspace/qep/suites`                           | Suite composition                                               | P     |
| Test              | Test Plans           | `/workspace/qep/test-plans`                       | Planning                                                        | P     |
| Test              | Executions           | `/workspace/qep/test-execution`                   | Planned/recorded runs                                           | P     |
| Verify            | Manual Execution     | `/workspace/qep/execution-workspace`              | First-class manual sessions                                     | P     |
| Verify            | Automation           | `/workspace/qep/automation`                       | Automation management / ingest                                  | P     |
| Verify            | Exploratory Sessions | `/workspace/qep/exploratory-sessions`             | Exploratory testing                                             | P     |
| Verify            | UI / UX Plans        | `/workspace/qep/ui-ux-plans`                      | Experience verification plans                                   | P     |
| Assure            | Defects              | `/workspace/qep/defects`                          | Defect SoR                                                      | P     |
| Assure            | Evidence             | `/workspace/qep/evidence`                         | Evidence SoR                                                    | P     |
| Assure            | Traceability         | `/workspace/qep/traceability`                     | Req ↔ verify ↔ run ↔ defect links                               | S     |
| Assure            | Coverage             | `/workspace/qep/enterprise-requirements/coverage` | Uncovered / coverage dashboard                                  | S     |
| Assure            | Quality Risk         | `/workspace/qep/risk`                             | Risk register                                                   | P     |
| Assure            | Quality Gates        | `/workspace/qep/quality-gates`                    | Gate evaluation                                                 | P     |
| Engineering       | Builds & CI          | `/workspace/qep/scm`                              | CI / build association                                          | S     |
| Engineering       | Source               | `/workspace/source`                               | Repositories — **only if independent `source.read`**            | S     |
| Release Assurance | Readiness            | `/workspace/qep/release-readiness`                | Pre-cert aggregation                                            | P     |
| Release Assurance | Certification        | `/workspace/qep/certification`                    | Human certification decision                                    | P     |
| Insights          | AI Quality Companion | `/workspace/qep/ai-companion`                     | Assistive AI (non-authoritative)                                | S     |
| Insights          | Generate & Analyse   | `/workspace/qep/ai-generate`                      | Assistive generation                                            | S     |
| Insights          | AI Review Queue      | `/workspace/qep/ai-review`                        | Human review of AI output                                       | S     |
| Insights          | AI Analysis          | `/workspace/qep/ai-analysis`                      | Assistive analysis                                              | S     |
| Insights          | Quality Intelligence | `/workspace/qep/quality-intelligence`             | Explainable quality signals                                     | S     |
| Insights          | Reports              | `/workspace/qep/enterprise-reporting`             | Reporting packs                                                 | S     |
| Administration    | Settings             | `/workspace/qep/administration`                   | QEP administration                                              | C     |
| Administration    | Integrations         | `/workspace/qep/integrations`                     | Connectors                                                      | C     |
| Administration    | Audit                | `/workspace/qep/audit`                            | Immutable investigation                                         | M     |

Dependencies: Product Access SoR (`qep`) + QEP permissions. Source is never implied from QEP entitlement.

Nested screens under those bases (same modules, not extra top-level nav): requirements new/edit/baselines/relationships; test-specifications explorer/review/search/designer; test-plans explorer/review/items; test-execution assigned/review/history; suites `/:id`; execution-workspace `/:sessionId`; automation queue/providers/history/flaky; defects/evidence/traceability/risk/gates detail paths; SCM providers/repositories/webhooks; QI recommendations/signals/scores; certification `/:evaluationId`; AI review `/:proposalId`. Source also has `/workspace/source/repositories` and `/workspace/source/changes` (not Master IA).

### 1.2 Application workspace (not a top-level IA leaf beyond the list)

Route: `/workspace/qep/applications/{id}`

Tabs in the **existing** Application detail (not redesigned): Overview · Repositories · Environments · Execution Targets · Integrations · People & Access.

| Object                     | Relation today                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application                | Tenant-scoped SoR (`qep-applications`). Status: setup / active / archived.                                                                                    |
| Repositories               | Linked SCM repository ids on the Application.                                                                                                                 |
| Environments               | Bound to Application (dev / test / staging / production / custom).                                                                                            |
| Execution targets          | Bound to Application + environment; types include `ci_pipeline`, `managed_runner`, `apzpen`, `remote_host`.                                                   |
| Project refs               | Applications resolve quality objects via `projectRefs` / association resolver — **not every quality table has `applicationId`**.                              |
| Selection                  | Session storage `apzqep.selectedApplicationId`; header/workspace selector. Opening Application detail selects it.                                             |
| Certification              | Evaluations require an **Application Environment** (`environmentId`) and snapshot the environment into the evaluation record.                                 |
| Execution plans / sessions | Carry soft `environmentReferences` / `environmentLabels`. Application Environment is the structured registry; plan/session labels are operational references. |

**Class:** Application setup is **C** (foundation) plus **P** (the context for all subsequent work).

### 1.3 Routed capabilities that exist but are **not** Master IA leaves

The workspace router still serves these. They are real product, currently **specialist / alias / machinery** rather than customer navigation.

| Capability                 | Route family                                | Class | Note                                                                               |
| -------------------------- | ------------------------------------------- | ----- | ---------------------------------------------------------------------------------- |
| Quality Flows              | `/workspace/qep/quality-flows`              | S / M | Orchestrated quality flow instances, waiting, exceptions, decisions                |
| Quality Journey            | `/workspace/qep/quality-journey`            | S     | Change-event journey overlay                                                       |
| Early Check                | `/workspace/qep/early-check`                | S     | Change-event early quality check                                                   |
| PR Quality                 | `/workspace/qep/pr-quality`                 | S     | Pull-request / change quality                                                      |
| Quality Graph              | `/workspace/qep/quality-graph`              | S     | Change-impact graph over quality assets                                            |
| Domains                    | `/workspace/qep/domains`                    | S     | Quality domain map                                                                 |
| Dashboards                 | `/workspace/qep/dashboards`                 | S     | Audience dashboards (not a Master IA leaf)                                         |
| Verification workbench     | `/workspace/qep/verification`               | P     | Governed verification queue — **not** in Master IA; overlaps Test Cases vocabulary |
| Verification Design        | `/workspace/qep/verification-design`        | P     | Authoring workflow (DEF M05)                                                       |
| Verification Library alias | `/workspace/qep/verification-library`       | P     | Alias onto Suites                                                                  |
| Execution plans            | `/workspace/qep/execution-plans`            | P     | Planning sibling of test-execution — **not** a Master IA leaf                      |
| Execution alias            | `/workspace/qep/execution`                  | P     | Alias onto test-execution (not workspace/plans)                                    |
| Requirement baselines      | `/workspace/qep/requirements/baselines`     | S     | Nested under Requirements                                                          |
| Requirement relationships  | `/workspace/qep/requirements/relationships` | S     | Nested under Requirements                                                          |
| Search                     | `/workspace/qep/search`                     | S     | In-product search                                                                  |
| Learning / knowledge       | `/workspace/qep/learning`                   | S     | Knowledge reuse (DEF M16)                                                          |
| MCP / DX                   | `/workspace/qep/mcp-dx`                     | M     | Shown as superseded / specialist                                                   |
| AI workspace (legacy)      | `/workspace/qep/ai-workspace`               | S     | Routed with Phase 7 AI                                                             |
| RC alias                   | `/workspace/qep/rc`                         | P     | Certification / release-control alias                                              |
| Reporting alias            | `/workspace/qep/reporting`                  | S     | Alias onto enterprise-reporting                                                    |

Unknown `/workspace/qep/...` paths render `QepUnavailableModuleView` rather than falling into Requirements.

Finite counts from the live catalogue: **10 Master IA sections, 31 leaves**, Application environments as **detail tabs only**, plus ~15 additional top-level `/workspace/qep/*` bases that the router serves outside Master IA. `qep-definition` and `qep-test-management` are API-centric, not workspace destinations. Package-local sidebars exist in several `qep-*` presentation packages; they must not become a second APZHUB frame.

### 1.4 Packages (domain SoR — do not delete)

| Package                                                | Capability                                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `qep-applications`                                     | Applications, environments, repos, execution targets, context resolver                                                         |
| `qep-requirements`                                     | Requirements, versions, baselines, relationships                                                                               |
| `qep-traceability`                                     | Trace links, matrix, taxonomy                                                                                                  |
| `qep-requirements-traceability`                        | Enterprise coverage                                                                                                            |
| `qep-verification`                                     | Verification records / queues                                                                                                  |
| `qep-test-specifications`                              | Test cases / specifications                                                                                                    |
| `qep-suites`                                           | Suites                                                                                                                         |
| `qep-test-plans`                                       | Test plans                                                                                                                     |
| `qep-test-execution`                                   | Executions                                                                                                                     |
| `qep-execution-plans`                                  | Execution plans                                                                                                                |
| `qep-execution-workspace`                              | Manual execution sessions                                                                                                      |
| `qep-automation`                                       | Automation                                                                                                                     |
| `qep-experience`                                       | Exploratory sessions + experience/UX plans                                                                                     |
| `qep-defects`                                          | Defects                                                                                                                        |
| `qep-evidence`                                         | Evidence, collections, audit                                                                                                   |
| `qep-assurance`                                        | Quality risk + quality gates                                                                                                   |
| `qep-scm`                                              | Builds / CI / SCM association                                                                                                  |
| `qep-reporting`                                        | Enterprise reporting                                                                                                           |
| `qep-quality-intelligence`                             | QI                                                                                                                             |
| `qep-dashboards`                                       | Dashboard projections                                                                                                          |
| `qep-ai`                                               | Companion / generate / review / analysis                                                                                       |
| `qep-command`                                          | Command-centre composition helpers                                                                                             |
| `qep-knowledge-index`                                  | Knowledge index                                                                                                                |
| `qep-notification`                                     | QEP notification bindings (platform delivers)                                                                                  |
| `qep-mcp-server`                                       | MCP tools                                                                                                                      |
| `quality-execution` + `qep_quality_execution_dispatch` | **Quality Execution Toolchain dispatch SoR** — out-of-process execution machinery. **FROZEN. Not a customer navigation item.** |

### 1.5 Quality Command Centre (current Home)

Implemented in `qep-home-views.tsx`. It already tries to answer attention — **using real APIs**, not invented KPIs:

| Signal                    | Source                           | Honest behaviour today                               |
| ------------------------- | -------------------------------- | ---------------------------------------------------- |
| Critical / retest defects | Defects API                      | Empty or “unavailable” if denied/error               |
| Assigned executions       | Test-execution assigned          | Empty or unavailable                                 |
| Assigned defects          | Defects by assignee              | Empty or unavailable                                 |
| Coverage / uncovered      | Enterprise requirements coverage | Empty or unavailable                                 |
| Recent quality activity   | QEP audit, filtered              | “No recent activity” if none                         |
| Application context       | Selected application             | “Not selected” / counts associated via `projectRefs` |
| Helpful links             | Static create links              | Requirements, test case, plan, defect, evidence      |

It does **not** currently surface as first-class cards: Applications list, releases awaiting certification, blocked executions as a dedicated queue, or incomplete quality gates. Those APIs exist elsewhere.

No quality _score_ is invented on this page. Coverage summary is a real derived count, not a marketing KPI.

### 1.6 RBAC (existing — do not invent a model)

Commercial Product Access: **Person → APZQEP → Product-specific role** (Wave 4). Implemented product role includes **QEP Engineer** (`product-qep-engineer`) with reader + operate permissions. Platform also seeds `role-qep-operator` / `role-qep-reader`.

Nav visibility is permission-filtered (`canShowQepNavItem`). Server remains authoritative.

DEF-002 lists **21 personas and role workspaces**. That catalogue is **product definition**. The implemented V3 workspace is **one APZQEP workspace** with permission-aware destinations — not 21 separate products or Home layouts.

---

## 2. Journey A — New Application

Desired path:

**Application → context/source → documentation/requirements → quality strategy → testing → defects/risk → evidence → readiness → certification.**

| Stage                        | Existing support                                                                           | Genuine gap                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create Application           | Applications list + detail; status `setup`                                                 | No guided “new application” wizard in the current UX                                                                                                              |
| Context / source             | Application Repositories; Source (if entitled); SCM / Builds & CI                          | Source is a separate APZHUB product-internal surface, not Hub                                                                                                     |
| Environments                 | Application Environments + execution targets                                               | Customer still sees target types including runner/engine names (`ci_pipeline`, `apzpen`)                                                                          |
| Documentation / requirements | Requirements (+ baselines, relationships). Knowledge/learning exists as a specialist route | **No documentation-ingest SoR that becomes requirements.** User authors or imports through existing requirement APIs — not an automatic “upload the spec” product |
| Quality strategy             | Test plans, suites, quality flows, quality journey, gates                                  | Strategy is **scattered** across plans / flows / gates — no single “quality strategy” object the user names                                                       |
| Testing                      | Specs, suites, plans, executions, manual workspace, automation, exploratory, UX plans      | Vocabulary split: Verification vs Test Cases vs Executions vs Manual Execution                                                                                    |
| Defects / risk               | Defects + Quality Risk                                                                     | Dual “issues” concepts                                                                                                                                            |
| Evidence                     | Evidence module                                                                            | Linked from execution but UX is a separate top-level area                                                                                                         |
| Readiness                    | Release readiness                                                                          | Requires prior artefacts; empty is honest                                                                                                                         |
| Certification                | Certification (human decision; AI cannot certify)                                          | Correctly human — must stay                                                                                                                                       |

**Journey A is supported end-to-end by existing SoRs**, but only if the user already knows the module map. The missing piece is a **guided Application setup path**, not new engines.

---

## 3. Journey B — Existing Application

Customer brings code, docs (complete / incomplete / outdated / none), tests (or none), defects, previous releases.

| Need                                | Existing support                                                                                                               | Genuine gap — **do not invent**                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Attach source                       | Application repositories + Source                                                                                              | —                                                                                                                                           |
| Understand current state            | Application overview counts (requirements/defects/evidence via project refs); QI; coverage; quality graph on **change events** | No “application health score”. Do not add one.                                                                                              |
| Documentation vs code discrepancies | Quality Graph / Early Check / PR Quality operate on **change events and quality assets**                                       | **No implemented automatic code↔documentation discrepancy analyser.** Treat as a **gap**, not a promised feature.                           |
| Missing quality artefacts           | Coverage (uncovered requirements); Command Centre uncovered; empty states on modules                                           | No single “baseline gap report” object                                                                                                      |
| Establish baseline                  | Requirement **baselines**; evidence packs; certification history if any                                                        | Baseline is requirements-centric, not “whole application snapshot”                                                                          |
| Import existing tests               | Test specifications / suites / automation ingest                                                                               | Depends on automation/integrations; not a universal importer UX                                                                             |
| Existing defects                    | Defects SoR; integrations to external trackers (optional)                                                                      | —                                                                                                                                           |
| Previous releases                   | Readiness + certification history                                                                                              | Release _record_ exists in the lifecycle model; UX is certification/readiness modules, not a simple “past releases” timeline on Application |

**Trustworthy baseline today** = human: attach Application + repos + environments, capture or import requirements, record what tests exist, file known defects, take a requirements baseline, then use coverage to see holes.

That is honest. It is not automatic archaeology.

---

## 4. Journey C — Retest / New Release

Application already exists. User must **not** repeat onboarding.

| Need                        | Existing support                                                            | Gap                                                                                                               |
| --------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Stay in Application         | Session-selected application; detail page re-selects                        | Most module URLs are **not** `/applications/{id}/...` — easy to lose the sense of “I am still in this app”        |
| Change / release            | Quality Journey, Early Check, PR Quality, Quality Graph, SCM, quality flows | Powerful but **not** in Master IA — invisible to the ordinary customer                                            |
| Affected scope              | Quality Graph impact bundle; coverage; traceability                         | Specialist                                                                                                        |
| Regression strategy         | Test plans, suites, execution plans                                         | User must assemble; no “this release’s regression pack” as a named first-class UX                                 |
| Execution / failures        | Executions, manual workspace, automation, defects `ready_for_retest`        | Command Centre already lists retest defects                                                                       |
| Remediation / retest        | Defects → retest status → execution                                         | —                                                                                                                 |
| Evidence → readiness → cert | Evidence, gates, readiness, certification                                   | Historical cert/evidence **can be reused** as records; UX does not present “reuse last release pack” as a journey |

**Reuse already in the SoR:** Application, environments, repos, requirements (and baselines), test assets, prior executions, evidence, defects, certification decisions, audit.

**Not reused well in UX:** a release/change as the thing you open, with affected tests and last evidence pack beside it.

---

## 5. Accepted information architecture

**LOCKED 2026-08-22.** Customer top level:

**Overview · Define · Test · Issues · Evidence · Release**

**Application is context, not a seventh peer of Test.** Once selected, Overview–Release operate _on that Application_. Switching Application is a workspace control, not a nav item competing with Defects.

**Customer noun is “Test” throughout the UI.** Do not expose the internal Test/Verification vocabulary split to ordinary users. “Verification” may remain technically accurate underneath.

Add **Application** only as the place you **choose or set up** context (list + setup). After selection, it collapses to the context control.

**Changes** belongs under **Release** (Quality Journey, Early Check, PR Quality, Quality Graph). **Insights** is secondary/overflow (Quality Intelligence, Reports, Dashboards, AI). **Settings** holds QEP administration/integrations/audit where authorised. **QXT is never customer navigation.**

The three UX journeys are **New Application / Existing Application / New Release or Retest**. Recorded capability gaps are accepted; in particular APZQEP does **not** currently analyse source code against documentation automatically.

### Accepted top level (six + context)

| Nav          | Customer meaning                     | Holds (existing capability, not new product)                                                               |
| ------------ | ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Overview** | Where am I, what needs me, what next | Command Centre, My Work, Application picker, recent Application                                            |
| **Define**   | What must be true                    | Requirements, baselines, relationships, traceability, coverage; verification design as detail              |
| **Test**     | How we prove it                      | Cases, suites, plans, executions, **manual**, automation, exploratory, UX plans; execution plans as detail |
| **Issues**   | What is wrong or uncertain           | Defects + quality risk                                                                                     |
| **Evidence** | What we can show                     | Evidence (packs, audit of evidence)                                                                        |
| **Release**  | Can we ship                          | Gates, readiness, certification                                                                            |

### Progressive disclosure (not top-level)

| Layer                        | Examples                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| When Application needs setup | Repositories, environments, execution targets, people — **on Application**, as today                 |
| When change is in flight     | Quality Journey, Early Check, PR Quality, Quality Graph, Builds & CI — **Release or Test → Changes** |
| When entitled / specialist   | QI, Reports, Dashboards, AI Companion, Learning                                                      |
| Configuration / machinery    | Settings, Integrations, Audit, MCP, QXT dispatch (**never** a customer tab)                          |

### Mapping every Master IA leaf + hidden routes

| Existing destination                                                                              | Accepted home                                                               |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Overview, My Work                                                                                 | Overview                                                                    |
| Applications                                                                                      | Context control + Overview “Applications”                                   |
| Application detail tabs                                                                           | Application setup (not permanent shell)                                     |
| Requirements, baselines, relationships                                                            | Define                                                                      |
| Traceability, Coverage                                                                            | Define → Understanding (detail)                                             |
| Verification / verification-design / library alias                                                | Define or Test detail (same SoR family) — **pick one customer noun: Tests** |
| Test cases, suites, plans, executions, manual, automation, exploratory, UX plans, execution plans | Test                                                                        |
| Defects, Quality Risk                                                                             | Issues                                                                      |
| Evidence                                                                                          | Evidence                                                                    |
| Quality Gates, Readiness, Certification, RC alias                                                 | Release                                                                     |
| Quality Flows / Journey / Early Check / PR Quality / Graph / Domains                              | Release → Changes (or Test → Changes) — **not** deleted                     |
| Builds & CI, Source                                                                               | Application setup / Changes                                                 |
| QI, Reports, Dashboards                                                                           | Overview or a permission-gated **Insights** overflow — not six extra tabs   |
| AI companion / generate / review / analysis / ai-workspace                                        | Insights overflow; AI default remains policy-gated                          |
| Search, Learning                                                                                  | Command entry + Define/Test supporting                                      |
| Administration, Integrations, Audit                                                               | Settings (permission-gated)                                                 |
| MCP                                                                                               | Settings / specialist — do not show as Quality Companion                    |
| QXT / `qep_quality_execution_dispatch`                                                            | Machinery under Automation/execution — **frozen, not UX**                   |

This IA is **locked**. Specialist change-quality stays under Release → Changes. It is not flattened into Overview and is not deleted.

---

## 6. Accepted Overview composition

Inspected, not discarded.

**Keep** Quality Command Centre as the Overview body, but compose it as:

1. **Application** — selected or “Choose an Application” (existing selector + list). No Application → cannot pretend there is a release.
2. **Needs attention** — only genuine existing signals: assigned work, critical defects, ready-for-retest, uncovered requirements, (when wired) blocked/failed executions, incomplete gates, certifications waiting **if those list APIs are already used on those modules**.
3. **Next actions** — permission-aware: continue assigned execution, open retest defect, finish Application setup (repos/environments missing).
4. **Do not add** scores, traffic-light health, or fake activity.

Command Centre already has (1)–(2) in partial form. Gaps vs this brief: Applications as a first-class Overview region; releases awaiting decision; failed/blocked executions; incomplete gates. Those should be **wired from existing module APIs**, not invented metrics.

---

## 7. Proposed Application workspace composition

```text
[ APZHUB frame ]
[ Application: {name}     Overview  Define  Test  Issues  Evidence  Release ]
[ workspace: current destination ]
```

Setup (repos, environments, targets, people) lives **on the Application**, opened from Overview or an Application menu — **not** a second APZHUB rail.

Quality objects continue to use existing SoRs. Filtering by Application continues via `projectRefs` / resolver until/unless a later domain programme (Owner-authorised) adds `applicationId` everywhere. **This UX programme must not change that model to make the UI prettier.**

---

## 8. Different users, same product

| Customer (Owner brief)        | Closest existing                                             | What the same workspace should emphasise                                                                 |
| ----------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Tester / QA Engineer          | Manual Tester, QA Engineer, Exploratory, Automation Engineer | Overview (My Work) → Test → Issues → Evidence                                                            |
| QA Lead / Manager             | QA Manager, Release Manager                                  | Overview (attention, gates) → Test plans → Release                                                       |
| Product / Project stakeholder | Product Owner, Project Manager, Executive (read)             | Overview + Define + Issues + Release (view)                                                              |
| Organisation administrator    | Tenant Admin; QEP Settings only if entitled                  | APZHUB Organisation Admin for Product Access; QEP Settings for QEP policy — **not** a second QEP product |

Implementation today: **permission-filtered nav**, not persona Home layouts. DEF-002 role workspaces remain a later UX overlay, not a new permission model.

---

## 9. Genuine backend / capability gaps

Recorded so they are not silently promised:

1. **Automatic code ↔ documentation discrepancy analysis** — not implemented. Quality Graph/Early Check/PR Quality are change-event / asset impact, not doc archaeology.
2. **Documentation ingest that creates requirements** — no SoR for “upload the existing docs and become the baseline.”
3. **Single named Quality Strategy / Release Regression Pack object** — strategy is distributed across plans, flows, gates.
4. **URL-stable Application workspace** — selection is session-level; deep links to a requirement are not `/applications/{id}/requirements/{id}`.
5. **21 role workspaces** — defined, not implemented as distinct UIs.
6. **Universal test importer for arbitrary legacy suites** — only what automation/integrations already do.
7. **Customer-visible QXT** — must remain machinery; Newman/APZPEN version debt stays frozen.

These are **gaps**, not a backlog to invent in this pass.

---

## 10. Screens that can be replaced visually without domain changes

(Presentation adapters inside the APZHUB workspace chrome.)

- Quality Command Centre layout (same APIs).
- Applications list + Application detail tabs (same Application SoR).
- Module list/detail shells for requirements, tests, defects, evidence, readiness, certification (same APIs).
- Grouped vs compact in-workspace nav (Wave 4 already allows this).
- Hiding specialist change-quality routes behind Release → Changes.
- Permission-aware primary actions.

## 11. Screens requiring deeper UX work (still no domain rewrite)

- Manual execution session (real work surface).
- Test case designer / verification design.
- Traceability matrix.
- Certification decision (must stay legally/process-clear).
- Automation / QXT-facing operational views (mask engines; do not expose toolchain).
- Quality Graph / PR Quality / Early Check (powerful, currently specialist).

---

## 12. Finite proposed APZQEP UX implementation inventory

**Not authorised. Wave 5 not started. No code.**

| #         | Slice                                                                     | Depends on                  | Notes                                                                                                                                      |
| --------- | ------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| QEP-UX-00 | Owner accepts IA vocabulary + Application-as-context                      | This document               | **DONE 2026-08-22.** Visual: [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — awaiting Owner review. **Do not implement.** |
| QEP-UX-01 | Overview composition (Command Centre + Application + real attention only) | QEP-UX-00                   | No new KPIs                                                                                                                                |
| QEP-UX-02 | In-workspace IA: Overview · Define · Test · Issues · Evidence · Release   | QEP-UX-00                   | Map existing routes; do not delete specialist URLs                                                                                         |
| QEP-UX-03 | Application setup as contextual destination                               | Existing Application detail | Repos / envs / targets stay SoR                                                                                                            |
| QEP-UX-04 | Define / Test / Issues / Evidence / Release thin visual adapters          | QEP-UX-02                   | Same APIs                                                                                                                                  |
| QEP-UX-05 | Changes cluster (Journey, Early Check, PR, Graph) under Release or Test   | QEP-UX-02                   | Keep routes                                                                                                                                |
| QEP-UX-06 | Insights / AI / Reports overflow                                          | Entitlements                | AI remains non-authoritative                                                                                                               |
| QEP-UX-07 | Deep work-surface UX (execution, designer, cert)                          | Owner visual layouts        | Separate from shell                                                                                                                        |

The Overview visual exists. Cursor must not restyle current QEP screens until the Owner accepts that visual as the APZQEP precedent.

---

## STOP FOR OWNER REVIEW

```text
APZQEP UX RECONCILIATION: ACCEPTED · IA LOCKED
OVERVIEW VISUAL: AWAITING OWNER REVIEW
IMPLEMENTATION: NOT STARTED
WAVE 5: NOT STARTED
QUALITY EXECUTION TOOLCHAIN: CLOSED · ACCEPTED · FROZEN
```

Next Owner move: accept, amend, or reject [APZQEP Visual 01 — Overview](./APZQEP-VISUAL-01-OVERVIEW.md). Once accepted, that image is the APZQEP visual precedent for Define, Test, Issues, Evidence and Release.

Do not implement until that visual is accepted.
