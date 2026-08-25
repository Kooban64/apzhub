# APZQEP Quality Engineering Vision Reconciliation

| Field                   | Value                                                                                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date                    | 2026-08-23                                                                                                                                                                                   |
| Status                  | **ACCEPTED** — Owner decision 2026-08-23. Product model: [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md)                                                                                |
| Authority               | Owner brief 2026-08-23 — _APZQEP QUALITY ENGINEERING VISION RECONCILIATION_                                                                                                                  |
| Mode                    | **RECONCILIATION ONLY**                                                                                                                                                                      |
| Implementation          | **DO NOT IMPLEMENT**                                                                                                                                                                         |
| Six-section customer IA | **LOCKED** — Overview · Define · Test · Issues · Evidence · Release                                                                                                                          |
| Visual 01               | **ACCEPTED · FROZEN** — [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md). Workspace visual precedent. Not implementation.                                                      |
| UX inventory            | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **AMENDED · AWAITING OWNER REVIEW**. Not a build order.                                                   |
| Baseline programme      | [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md) — **PLANNED · NOT STARTED**. Converts UNDERSTAND gaps into finite slices. |
| Prior UX recon          | [APZQEP-PRODUCT-UX-RECONCILIATION.md](./APZQEP-PRODUCT-UX-RECONCILIATION.md) — **ACCEPTED · IA LOCKED**                                                                                      |
| Product definition      | [APZQEP-DEF-002](../products/apzqep/product-definition/README.md)                                                                                                                            |
| QXT                     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                               |
| Wave 5                  | **NOT STARTED**                                                                                                                                                                              |

This document determines **what APZQEP actually is** against the Owner thesis, the original DEF-002 Quality Engineering identity, and the implemented repository.

It does **not** authorise UI, schemas, APIs, AI workflows, upload logic, navigation changes, Overview implementation, screen redesign, QXT reopening, or Wave 5.

Conceptual domains used below (**UNDERSTAND → DEFINE → ENGINEER → TEST → ASSURE → RELEASE → LEARN**) are **reconciliation vocabulary**. They are **not** authorised customer navigation labels.

Classification: **EXISTS** · **PARTIAL** · **MISSING** · **EXISTS BUT HIDDEN**.

Existence is taken from code, schemas, APIs, and routes. Documentation is cited only as supporting context. A permission name or DEF-002 module without an HTTP/SoR path is **not** treated as EXISTS.

---

```text
DO NOT IMPLEMENT
DO NOT ALTER THE SIX-SECTION IA
DO NOT PROPAGATE VISUAL 01
DO NOT REOPEN QXT
DO NOT START WAVE 5
DO NOT INVENT CAPABILITIES
```

---

## 1. Executive finding

**The repository is a Quality Engineering Platform in SoR terms. It is not yet one in customer experience. UNDERSTAND — establishing intent, documentation authority, and what actually exists — is the weakest domain relative to the thesis.**

DEF-002 already states the identity: APZQEP is an **Enterprise Quality Engineering Platform**, not a test-case manager, not an ALM tool, and not an automation runner. Testing is one capability. The central question is _Can this software be released with sufficient confidence?_ ([PRODUCT-OVERVIEW.md](../products/apzqep/product-definition/PRODUCT-OVERVIEW.md), [PRODUCT-DEFINITION.md](../products/apzqep/product-definition/PRODUCT-DEFINITION.md)).

The implemented closed loop matches that identity **from definition onward**:

**Application context → requirements / AC / baselines → test assets → manual / automated / exploratory execution → defects / risk / evidence → gates / readiness → human certification.**

Evidence: `packages/qep-applications`, `qep-requirements`, `qep-definition`, `qep-test-*`, `qep-execution-workspace`, `qep-automation`, `qep-experience`, `qep-defects`, `qep-assurance`, `qep-evidence`, `packages/quality-execution` (machinery).

The Owner thesis adds two things the current product does **not** yet do as a governed whole:

1. **UNDERSTAND** — what the Application is, what it is intended to do, what actually exists (docs + source + environments), and what is missing, as an accepted **Application Baseline**.
2. **ENGINEER as a customer journey** — Quality Journey, Early Check, PR Quality, Quality Graph, and change-aware quality **exist in code** and operate before formal execution, but they are **hidden** from Master IA (`compose-qep-sidebars.ts` has 10 sections / 31 leaves; those routes are not among them).

So:

| Question                                                          | Answer                                                                                                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is APZQEP merely QA / test-management / test-execution?           | **No.** The SoR is already broader.                                                                                                                                       |
| Is testing the whole product?                                     | **No.** It is overexposed in the live nav.                                                                                                                                |
| Does the repository already contain a Quality Engineering loop?   | **Yes**, from Define through Release.                                                                                                                                     |
| Does it already fulfil “understand what we intend / what exists”? | **No as a product.** Application + authored requirements + repo **links** exist. Documentation ingest, source understanding, and a named Application Baseline do **not**. |
| Should every discussed idea become a feature?                     | **No.** Several desired experiences are genuine gaps. Several ENGINEER capabilities already exist and are merely hidden.                                                  |

The current 10 sections / 31 leaves are an **engineering catalogue**, not the intended product. The six-tab IA is a **provisional customer compression**. This recon does not change either. It recommends that the Owner lock a **permanent commercial product model** (one sentence + 5–7 lifecycle concepts) **before** amending that IA.

---

## 2. UNDERSTAND capability matrix

Thesis questions: _What is this Application? What is it intended to do? What actually exists? Where does it run? What do we know and what is missing?_

| Topic                         | Class                              | Evidence                                                                                                                                                                            | Honest answer today                                                                            |
| ----------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Application identity          | **EXISTS**                         | `packages/qep-applications` · `qep_application` (`key`, `name`, `description`, `status` setup/active/archived, `ownerUserId`) · `/api/v1/qep/applications`                          | A named Application can be registered. Description is free text, not a governed intent object. |
| Business / product intent     | **PARTIAL**                        | Application `description`; requirements after authoring                                                                                                                             | Intent is not a first-class accepted artefact. No “owner intent” SoR.                          |
| Users / actors                | **PARTIAL**                        | Single `ownerUserId` + `ownerDisplayName`. People & Access tab is explanatory (`qep-application-detail-view.tsx`). Org IAM is the access authority.                                 | Not an Application team directory.                                                             |
| Existing documentation        | **MISSING**                        | No documentation-ingest SoR. UX recon already recorded this.                                                                                                                        | Docs are not acquired as quality authority.                                                    |
| Requirements                  | **EXISTS**                         | `qep-requirements` + `qep-definition` (stories, AC)                                                                                                                                 | Authored (and API). Bound via `projectId` / `projectRefs`, not a hard FK on every row.         |
| Repositories                  | **EXISTS**                         | `qep_application_repository.scmRepositoryId`                                                                                                                                        | Link IDs only.                                                                                 |
| Source code (contents)        | **PARTIAL**                        | Source workspace proxies tree/file/diff/PR live (`apps/web/lib/api/v1/handlers/source-workspace.ts`, `packages/platform-scm`). Default GitHub `forceOffline: true` uses seed files. | **Referenced on demand, not stored or indexed as QEP SoR.**                                    |
| Architecture / context        | **MISSING**                        | No architecture/context SoR on Application                                                                                                                                          | —                                                                                              |
| Dependencies                  | **MISSING**                        | Lockfiles may exist in a live tree fetch; QEP does not ingest or reason about them                                                                                                  | —                                                                                              |
| Environments                  | **EXISTS**                         | `ENVIRONMENT_CATEGORIES`: development / test / staging / production / custom (`packages/qep-applications/src/domain/types.ts`)                                                      | Labels + `baseUrl`. See §14.                                                                   |
| Execution targets             | **EXISTS**                         | `ci_pipeline` · `managed_runner` · `apzpen` · `remote_host`                                                                                                                         | Config, including `credentialRef` on remote host.                                              |
| Existing tests                | **PARTIAL**                        | Test specification SoR if authored/imported as QEP assets. No universal importer of repo tests.                                                                                     | What exists in git is not automatically the Test library.                                      |
| Existing releases             | **MISSING** as Application history | DEF-002 mentions a Release record. No `qep_release` aggregate found. Certification is keyed by change event + Application + Environment.                                            | Past releases are not a timeline on Application.                                               |
| Ownership / people            | **PARTIAL**                        | One owner. Not a people SoR.                                                                                                                                                        | —                                                                                              |
| Historical quality            | **PARTIAL**                        | Overview counts (requirements / defects / evidence via `projectRefs`). Test-case count still `"Unavailable"` on Application detail. Executions/certs exist as other SoRs.           | History exists **as modules**, not as an Application understanding surface.                    |
| Gap report “what is missing?” | **PARTIAL**                        | Coverage (uncovered AC/requirements); Application `setup.{repositories,environments,executionTargets}`                                                                              | No single UNDERSTAND gap report. No docs-vs-code gaps.                                         |

**UNDERSTAND verdict:** APZQEP can **register** an Application and attach environments, repo links, and later quality objects. It cannot yet **establish** what the Application is in the thesis sense. That is the largest product-model gap.

---

## 3. DEFINE capability matrix

Thesis: _What does acceptable quality mean for this Application / change / release?_

| Topic                       | Class                        | Evidence                                                                                                                                                                                                                                           |
| --------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requirements                | **EXISTS**                   | `packages/qep-requirements`; `/workspace/qep/requirements`; `/api/v1/qep/requirements/**`. Status + approval (`not_submitted\|pending\|approved\|rejected`).                                                                                       |
| Baselines                   | **EXISTS**                   | Requirement baselines (`draft\|locked\|archived`); lock/compare/verify APIs. **Requirements-centric**, not a whole-Application snapshot.                                                                                                           |
| Acceptance criteria         | **EXISTS BUT HIDDEN** as nav | `packages/qep-definition` (`qep_user_story`, `qep_acceptance_criterion`). Nested under Requirements UI / APIs, not a Master IA leaf.                                                                                                               |
| Requirement relationships   | **EXISTS**                   | Nested `/requirements/relationships`.                                                                                                                                                                                                              |
| Traceability                | **EXISTS**                   | `qep-traceability`. Master IA places it under Assure; locked IA maps it to Define.                                                                                                                                                                 |
| Quality expectations        | **PARTIAL**                  | Encoded as AC, gate condition kinds, risk — not a named “quality expectation” object.                                                                                                                                                              |
| Quality / test strategy     | **PARTIAL**                  | Scattered: test-plan objectives, strategy groups (`qep-test-management`), quality flows (`platform-orchestration`). **No single Quality Strategy SoR.**                                                                                            |
| Risk-based quality planning | **PARTIAL**                  | Risk register EXISTS (`qep-assurance`). Change impact has `riskLevel`. No dedicated risk-based plan generator.                                                                                                                                     |
| Coverage expectations       | **PARTIAL**                  | Derived coverage (`qep-requirements-traceability`, AC verification links). Not a coverage-policy engine. Percentages must not be treated as a quality score (Visual 01 / operational guide).                                                       |
| Environment expectations    | **EXISTS**                   | Application environments + strategy-group `environmentId`.                                                                                                                                                                                         |
| Release criteria            | **PARTIAL**                  | Gate definitions + readiness posture + certification policy. Not a named “release criteria” document on Application.                                                                                                                               |
| Quality gates               | **EXISTS**                   | Definition vs evaluation separated (`qep_quality_gate_definition` / `qep_quality_gate_evaluation`). Condition kinds: unresolved blocking risks, open critical defects, open quality issues, failed customer executions, required evidence missing. |

**DEFINE verdict:** Yes — APZQEP can govern a definition of acceptable quality **as distributed artefacts** (approved requirements, AC, traces, gate policy). No — it does not present one accepted “this is our quality bar” object. That is a naming/composition gap, not a missing engine.

---

## 4. ENGINEER capability matrix

This domain distinguishes a Quality Engineering Platform from a test-management system. Most of it **already exists** and is **hidden**.

| Topic                         | Class                 | Evidence                                                                                                                                     | Before formal execution?                     |
| ----------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Quality Journey               | **EXISTS BUT HIDDEN** | `/workspace/qep/quality-journey`; `apps/web/lib/qep/change-quality-journey.ts`; `GET /api/v1/qep/quality-journey/by-change/{id}`             | Yes. Advisory overlay. Does not certify.     |
| Early Check                   | **EXISTS BUT HIDDEN** | `/workspace/qep/early-check`; `run-early-check.ts`; `POST …/early-check/by-change/{id}/run`                                                  | Yes. Advisory packs; `autoCertified: false`. |
| PR Quality                    | **EXISTS BUT HIDDEN** | `/workspace/qep/pr-quality`                                                                                                                  | Yes. PR/change as quality object.            |
| Quality Graph                 | **EXISTS BUT HIDDEN** | `/workspace/qep/quality-graph`; `apps/web/lib/qep/scm-impact.ts`                                                                             | Yes. Impact graph / suite matching.          |
| Change-event quality          | **EXISTS**            | `qep-scm` + `platform-scm` change events, webhooks                                                                                           | Substrate for the four above.                |
| Shift-left                    | **PARTIAL**           | Early Check + verification dispatches + design assist                                                                                        | Real, change-event scoped.                   |
| Verification / test design    | **EXISTS BUT HIDDEN** | `/workspace/qep/verification`, `/verification-design`; `test-design-assist.ts`                                                               | Yes. Drafts accepted into Spec SoR.          |
| Coverage engineering          | **PARTIAL**           | Uncovered AC/requirements + graph suite matching                                                                                             | Gap finding before runs.                     |
| Automation strategy           | **EXISTS**            | Plan strategy groups: browser_automation, api_verification, accessibility, unit_component, sast, dast, sca, performance, manual_verification | Planning before dispatch.                    |
| Quality flows                 | **EXISTS BUT HIDDEN** | `/workspace/qep/quality-flows`; `platform-orchestration`                                                                                     | Can precede full TE.                         |
| Quality risk identification   | **EXISTS**            | Risk SoR + impact `riskLevel`                                                                                                                | Before / during.                             |
| Source / change-aware quality | **EXISTS**            | SCM change events + graph inference from **paths and change text**, not source semantics                                                     | Yes.                                         |
| CI relationships              | **EXISTS**            | Execution target `ci_pipeline`; QXT CI adapter (machinery)                                                                                   | Yes.                                         |
| Continuous quality            | **PARTIAL**           | Change-triggered packs + automation ingest                                                                                                   | Not a customer “always-on quality” product.  |
| Code ↔ documentation analyser | **MISSING**           | Verified in `scm-impact.ts`: path roots, text-inferred REQ/DEF ids, suite↔path matches, SCM trace links. **No doc corpus. No AST-vs-spec.**  | —                                            |

**ENGINEER verdict:** APZQEP **can** work before formal test execution. Customers mostly cannot **see** that. Do not invent a new ENGINEER product. Expose (later, if Owner amends IA) what already exists under Release → Changes.

---

## 5. TEST capability matrix

Testing is a major capability. It is not the whole product. QXT is infrastructure underneath this domain and **must not** appear as customer IA.

| Topic                       | Class                                             | Evidence                                                                                                                                                 |
| --------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test design                 | **EXISTS**                                        | Spec designer + hidden verification-design + F7 design assist (propose/accept)                                                                           |
| Test cases / specifications | **EXISTS**                                        | `qep-test-specifications`; Master IA “Test Cases”                                                                                                        |
| Suites / plans              | **EXISTS**                                        | `qep-suites`, `qep-test-plans`, `qep-test-management` façade                                                                                             |
| Execution plans             | **EXISTS BUT HIDDEN**                             | `qep-execution-plans`                                                                                                                                    |
| Manual testing              | **EXISTS**                                        | `qep-execution-workspace`                                                                                                                                |
| Automated testing           | **EXISTS**                                        | `qep-automation` + QXT adapters (Playwright, Newman, axe, k6, Vitest)                                                                                    |
| Exploratory                 | **EXISTS**                                        | `qep-experience` sessions                                                                                                                                |
| UX / experience             | **EXISTS**                                        | Experience plans (functional_ux, responsive, usability, accessibility, visual)                                                                           |
| Unit / component            | **EXISTS** as strategy/QXT                        | `unit_component` → Vitest. Not a customer “unit testing product”.                                                                                        |
| Browser                     | **EXISTS** as strategy/QXT                        | Playwright                                                                                                                                               |
| API                         | **PARTIAL**                                       | Spec type + Newman. Not a standalone API-testing product.                                                                                                |
| Accessibility               | **PARTIAL**                                       | Spec type + experience discipline + axe                                                                                                                  |
| Performance                 | **PARTIAL**                                       | Spec types + k6                                                                                                                                          |
| Security execution          | **EXISTS** via APZPEN relationship                | Target `apzpen`; fail-closed RoE/scope/entitlement. Lives under APZHUB **SECURITY**, not QUALITY rail.                                                   |
| CI execution                | **EXISTS**                                        | Target `ci_pipeline` only                                                                                                                                |
| Environments / targets      | **EXISTS**                                        | Application SoR                                                                                                                                          |
| Retesting                   | **EXISTS**                                        | Defect `ready_for_retest`; new execution; original remains                                                                                               |
| Regression                  | **PARTIAL**                                       | Spec type `regression`; QI may recommend `run_regression`; **no named release regression pack**                                                          |
| Execution history           | **EXISTS**                                        | Test-execution history SoR                                                                                                                               |
| QXT                         | **EXISTS** as machinery · **HIDDEN** · **FROZEN** | `packages/quality-execution`; `qep_quality_execution_dispatch`. Closure: `docs/platform/quality-execution/APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md` |

**TEST verdict:** Strong. Overexposed in live nav (Test + Verify as peer areas). Locked customer noun **Test** is the correct compression. Do not add engine names to the UI.

---

## 6. ASSURE capability matrix

Thesis: _What evidence do we have? What remains uncertain? What quality risk remains?_

| Topic                         | Class                      | Evidence                                                                                                                   |
| ----------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Defects                       | **EXISTS**                 | `qep-defects` including `ready_for_retest`                                                                                 |
| Risk                          | **EXISTS**                 | `qep-assurance` Quality Risk. Human-created; failed tests are not automatically risks.                                     |
| Requirement coverage          | **EXISTS**                 | Enterprise coverage dashboard                                                                                              |
| Traceability                  | **EXISTS**                 | `qep-traceability`                                                                                                         |
| Evidence                      | **EXISTS**                 | `qep-evidence` (lifecycle, integrity, provenance history API)                                                              |
| Execution evidence            | **EXISTS**                 | Attached from executions; Evidence SoR                                                                                     |
| Provider-native evidence refs | **EXISTS** on QXT dispatch | `providerNativeRef`. Partial as a customer Evidence UX of runner artefacts.                                                |
| Quality findings              | **PARTIAL**                | Observation / Issue (experience) ≠ Defect ≠ Risk. No unified “findings” product (by design).                               |
| Exceptions                    | **EXISTS**                 | Risk `waived` + certification exception (authorised/revoked). Never silent GO.                                             |
| Quality intelligence          | **EXISTS BUT** Insights    | Signals/recommendations/scores with explanations. Cannot certify.                                                          |
| Reporting                     | **EXISTS**                 | `qep-reporting` / enterprise-reporting                                                                                     |
| Dashboards                    | **EXISTS BUT HIDDEN**      | `/workspace/qep/dashboards` not a Master IA leaf                                                                           |
| Quality posture               | **EXISTS**                 | Current Readiness Posture: `ready` / `at_risk` / `not_ready` / `insufficient_data` — **not** a score or a decision         |
| Unresolved concerns           | **EXISTS**                 | Defects + risks + failed executions + missing evidence as **gate facts**                                                   |
| APZPEN findings relationship  | **PARTIAL**                | Security assurance advisory + QXT `apzpen` target. Not merged into QEP Defect SoR. Hand-off: APZPEN is security authority. |

**ASSURE verdict:** Strong SoR. Live nav overexposes Assure as six peer destinations. Locked IA (Issues + Evidence, gates under Release) is a better customer split.

---

## 7. RELEASE capability matrix

Thesis chain: **Intent → Requirement → Quality activity → Execution → Evidence → Risk → Gate → Human decision**.

| Topic                      | Class                 | Evidence                                                                                                                                                         |
| -------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Change / release context   | **EXISTS BUT HIDDEN** | Journey / Early Check / PR Quality / Graph / Flows / SCM. Context = Application + Environment + change-event id. **No Release aggregate.**                       |
| Quality gates              | **EXISTS**            | Definition + immutable evaluation                                                                                                                                |
| Readiness                  | **EXISTS**            | `/workspace/qep/release-readiness`                                                                                                                               |
| Evidence completeness      | **PARTIAL**           | Gate condition `required_evidence_missing`                                                                                                                       |
| Unresolved defects / risks | **EXISTS**            | Fact snapshot + gate conditions                                                                                                                                  |
| Exceptions / waivers       | **EXISTS**            | Certification exception → CONDITIONAL_GO only                                                                                                                    |
| Certification              | **EXISTS**            | GO / CONDITIONAL_GO / NO_GO / DEFER; dual authority for GO / CONDITIONAL_GO                                                                                      |
| Human approval             | **EXISTS**            | Humans only                                                                                                                                                      |
| AI certification           | **PROHIBITED**        | `packages/qep-ai/src/domain/guards.ts` — `certification` destination permission `null` → `forbidden`. Policy: not a certification decision. Phase 6 domain lock. |
| Certification history      | **PARTIAL**           | Evaluations exist; not an Application “past releases” timeline                                                                                                   |
| Release history            | **MISSING** as SoR    | DEF-002 lists a Release record. No `qep_release` table found.                                                                                                    |
| Auditability               | **EXISTS**            | `/workspace/qep/audit` + immutable gate/cert records                                                                                                             |

**RELEASE verdict:** The **defensible chain from Requirement onward is real**. The chain from **Intent** is weak (no accepted intent/baseline). Human certification remains authoritative. Do not invent a Release aggregate in this pass.

---

## 8. LEARN capability matrix

Distinguish **learning** (patterns, recommendations, reuse) from **storing history**.

| Topic                           | Class                 | Stores history?               | Learns?                                     | Evidence                                                                                                                                                                        |
| ------------------------------- | --------------------- | ----------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality Intelligence            | **EXISTS**            | Uses observations             | **PARTIAL**                                 | Rules / statistical / historical providers. Defect recurrence, `run_regression`. Live LLM placeholders only. `qep-quality-intelligence`, `platform-quality-intelligence`.       |
| AI Quality Companion            | **EXISTS**            | Proposals                     | **PARTIAL**                                 | Propose user_story, AC, test_case, suite, plan, charter, UX criteria, trace_link. Accept writes destination SoR. Cannot accept defect / risk / gate_evaluation / certification. |
| Reusable quality knowledge      | **PARTIAL**           | Yes                           | Thin                                        | M16 catalogue is rich; UI is a small article KB at `/workspace/qep/learning` (**HIDDEN**). `qep-knowledge-index` is an event-projected read model.                              |
| Historical patterns             | **PARTIAL**           | Execution/cert/audit history  | QI rules only                               | No dedicated lessons-learned SoR beyond articles + QI.                                                                                                                          |
| Previous release learning       | **MISSING**           | Cert records exist            | No reuse UX                                 | —                                                                                                                                                                               |
| Defect recurrence               | **PARTIAL**           | Defect SoR                    | QI rule                                     | Not a productised recurrence engine.                                                                                                                                            |
| Test effectiveness              | **MISSING / PARTIAL** | Runs exist                    | No dedicated aggregate                      | Reporting may derive metrics.                                                                                                                                                   |
| Organisational quality learning | **PARTIAL**           | Knowledge articles            | Not operationalised                         | —                                                                                                                                                                               |
| Recommendations                 | **EXISTS**            | —                             | Yes, bounded                                | QI recommendation lifecycle; AI proposals. Human action required.                                                                                                               |
| Continuous improvement          | **PARTIAL**           | DEF-002 lifecycle includes it | Feedback is not a closed product loop in UX | —                                                                                                                                                                               |

QXT programme state **OPERATIONAL LEARNING** is **not** this domain.

**LEARN verdict:** APZQEP **stores** rich history. It **partially learns** via QI rules and AI proposals. It does **not** yet learn as a customer product (“what did the last release teach us?”). Do not equate LLM presence with learning.

---

## 9. Application Baseline reconciliation

**Proposed governing requirement:** every Application must ultimately have an accepted Application Baseline (Intent · Documentation · Source · Environments · Quality context), proportionate to maturity.

**Named Application Baseline object:** **MISSING.**

What already exists as pieces:

| Baseline facet  | Exists as                                                | Gap                                               |
| --------------- | -------------------------------------------------------- | ------------------------------------------------- |
| Intent          | Application `description`                                | Not accepted, versioned, or authoritative         |
| Documentation   | Authored requirements if the user writes them            | No doc ingest; no accepted documentation set      |
| Source          | Repository **links**                                     | No acquired/understood source snapshot            |
| Environments    | Environment records + categories                         | Label, not policy (see §14)                       |
| Quality context | `projectRefs`, later requirements/tests/defects/evidence | Assembled after the fact, not a baseline ceremony |

### Seven arrival shapes (do not force identical onboarding)

| Arrival                                 | What exists                                                   | What is missing                                                                    | Do not force                                      |
| --------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------- |
| 1. New, little/no code, little/no docs  | Create Application `setup`                                    | Intent acceptance, docs, source, envs                                              | Do not invent a fake library                      |
| 2. New with documentation               | Create Application                                            | **Doc → requirements ingest**                                                      | Do not retype a spec unless that is the only path |
| 3. Existing, source + complete docs     | Repo link + authored/imported requirements                    | Ingest + “this is the accepted baseline”                                           | Do not recreate history                           |
| 4. Existing, partial docs               | Same                                                          | Honest gaps; no fake completeness                                                  | Record gaps                                       |
| 5. Existing, outdated docs              | Same                                                          | **No drift analyser**                                                              | Do not pretend Graph is drift                     |
| 6. Existing, source, no meaningful docs | Repo link                                                     | Intent + proportionate docs; desired AI-assisted draft is **MISSING** as a product | Do not auto-generate authority                    |
| 7. Already governed, new release/retest | Application, envs, repos, assets, executions, evidence, certs | UX reuse of “this release”; change cluster **HIDDEN**                              | Do not repeat onboarding                          |

**Baseline verdict:** The requirement is **new and justified**. The repository has **context objects**, not a Baseline. Solving it is Owner-authorised future work — not this pass.

---

## 10. Documentation / intent reconciliation

Owner direction: every Application must have **sufficient accepted documentation**, proportionate, as quality authority.

| Capability                   | Class                  | Evidence                                                                                                                                                          |
| ---------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uploaded documents           | **MISSING**            | No QEP upload → documentation/requirements pipeline                                                                                                               |
| Imported requirements        | **HIDDEN**             | Permission `qep.requirements.import` in `qep-requirements` presentation / contracts. **No** `/api/v1/qep/requirements/import` route found.                        |
| Authored requirements        | **EXISTS**             | `POST /api/v1/qep/requirements`                                                                                                                                   |
| Document storage / reference | **MISSING** as QEP SoR | Platform Documents may exist elsewhere; not Application quality authority                                                                                         |
| Baselines                    | **EXISTS**             | Requirement baselines only                                                                                                                                        |
| Approval / acceptance        | **EXISTS**             | Requirement `approvalState`                                                                                                                                       |
| Versioning                   | **EXISTS**             | Requirement content versions                                                                                                                                      |
| AI document generation       | **MISSING**            | No proposal type for a documentation pack. AI types are story/AC/test/suite/plan/charter/UX/trace (`packages/qep-ai/src/domain/types.ts`).                        |
| AI requirement generation    | **PARTIAL**            | Can **propose** `user_story` and `acceptance_criterion`; human Accept writes SoR. Does **not** produce an accepted documentation baseline from a one-line intent. |
| Gap identification           | **PARTIAL**            | Uncovered AC/requirements. Not “docs missing vs source”.                                                                                                          |
| Human review                 | **EXISTS**             | Requirement approval; AI review queue                                                                                                                             |
| Provenance                   | **PARTIAL**            | Definition origin includes `human`, `import`, `migration`, `api`, `ai_accepted` (`qep-definition`)                                                                |

**Desired future:** _simple description → authorised AI proposes docs/requirements → human amends → human accepts → accepted baseline is quality authority._

**How much exists:** the **human-accept gate** and **AC/story proposals** exist. The **documentation artefact**, **ingest**, and **intent-to-baseline workflow** do **not**. An LLM integration does not make this real.

---

## 11. Source acquisition reconciliation

| Path                      | Class       | What is stored                                                                                                                                                                                             | What is analysed                                                                   |
| ------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Connected repository      | **EXISTS**  | `scmRepositoryId` on Application                                                                                                                                                                           | Nothing at Application layer                                                       |
| GitHub / GitLab           | **EXISTS**  | Registration metadata, webhooks, change events (`qep-scm` / `platform-scm`)                                                                                                                                | Live tree/file/diff/PR via provider (or offline seed)                              |
| Other SCM                 | **PARTIAL** | Placeholders for azure_devops / bitbucket / gitea / forgejo                                                                                                                                                | Not first-class                                                                    |
| Source upload / archive   | **MISSING** | —                                                                                                                                                                                                          | —                                                                                  |
| Source workspace          | **EXISTS**  | Metadata; content **not** mirrored as SoR                                                                                                                                                                  | On-demand proxy. `SOURCE_SLICE3_READ_CONTEXT_ONLY = true` even with `source.write` |
| Repository metadata       | **EXISTS**  | `RegisteredRepository`                                                                                                                                                                                     | Health/branches                                                                    |
| Intelligent acquisition   | **MISSING** | QEP does not clone into a working tree SoR                                                                                                                                                                 | Therefore no `node_modules` / `.next` / `dist` exclusion engine in QEP             |
| Secrets in acquired trees | **PARTIAL** | Content not persisted as SoR (reduces retention risk). `secrets.ts` + Application `assertNoRawSecrets` on **configs**. Vault still platform GAP. SCM contract still allows `token?` alongside `secretRef`. | No production-data scanner                                                         |

**Desired principle** (acquire what is necessary; exclude junk; keep manifests/tests/schemas/docs; DB **structure** maybe, **contents** no): **not implemented**, because acquisition of trees into QEP does not exist.

QEP is **not** a source-control platform ([PRODUCT-BOUNDARIES.md](../products/apzqep/product-definition/PRODUCT-BOUNDARIES.md)). Linking is in-boundary. Hosting/cloning as a product is out-of-boundary unless Owner later authorises a **quality-understanding snapshot**, which would be a new programme.

---

## 12. Intent ↔ documentation ↔ source

| Relation               | Today                                | Could contribute later without pretending                                           |
| ---------------------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| Stated owner intent    | Application description (unaccepted) | —                                                                                   |
| Accepted documentation | **MISSING**                          | Requirement SoR if humans author it                                                 |
| Requirements           | **EXISTS**                           | Trace links, AC                                                                     |
| Source implementation  | **Link + live proxy**                | Quality Graph path matching; Early Check packs; Source tree view (if `source.read`) |
| Tests                  | **EXISTS** as QEP assets             | Graph suite↔path matching                                                           |
| Observed behaviour     | **PARTIAL**                          | Executions + evidence + exploratory observations                                    |

**Verified finding (unchanged):** **No automatic code ↔ documentation analyser exists.**

`scm-impact.ts` infers REQ/DEF ids from **change text**, matches **suites to changed paths**, and uses SCM traceability links. That is change-event / asset impact. It is **not** documentation archaeology and **not** “does the code implement the spec?”.

AI Companion may **talk about** gaps if context includes coverage counts (`composeDeterministicAnalysis` in `qep-ai` policy). That is coverage arithmetic, not code understanding.

**Genuine gap:** remains. Do not solve it here. Do not promise Graph / Early Check / PR Quality / AI as that analyser.

---

## 13. Provenance / human-authority reconciliation

There is **no** unified enum `USER-PROVIDED | IMPORTED | OBSERVED | INFERRED | AI-PROPOSED | HUMAN-ACCEPTED`. Do not create one in this pass.

| Desired concept | Closest existing                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| USER-PROVIDED   | `human` / `user` / `manual_upload` (fragmented)                                                            |
| IMPORTED        | `import` / `imported` / `external_ingestion` — import **permission** for requirements is HIDDEN (no route) |
| OBSERVED        | Application legacy ref `observed` only — not general provenance                                            |
| INFERRED        | Trace **confidence** `inferred` — not origin                                                               |
| AI-PROPOSED     | AI proposal `pending` / origin `ai_suggestion`                                                             |
| HUMAN-ACCEPTED  | `ai_accepted` + `acceptedBy`; proposal `accepted`; requirement `approved`                                  |

**Governing principle already implemented for certification and AI accept:**

- AI may analyse, recommend, draft, map, propose.
- AI does **not** certify (`guards.ts`).
- AI Accept is forbidden for `quality_risk`, `defect`, `gate_evaluation`, `certification`.
- Human acceptance is identifiable on AI-accepted definition content.

**Gap:** Application intent and documentation have **no** equivalent acceptance ceremony.

---

## 14. DEV / STAGING / PROD safety reconciliation

Environment **categories exist**: `development | test | staging | production | custom`.

They are **labels**, not execution policy.

| Control                                       | Class                           | Evidence                                                                                                                                                                                                                                    |
| --------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Distinguish DEV / STAGING / PROD in the model | **EXISTS**                      | `ENVIRONMENT_CATEGORIES`                                                                                                                                                                                                                    |
| QXT refuses Production by category            | **MISSING**                     | Orchestrator matches Application + environment id; strips raw secrets from `baseUrl`; **does not read `category`** (`packages/quality-execution/src/orchestrator`)                                                                          |
| Block destructive / load tests on Production  | **MISSING** as category gate    | k6 adapter has no production check                                                                                                                                                                                                          |
| DAST / security without RoE                   | **EXISTS** (APZPEN fail-closed) | Missing RoE / PEN authority / Engagement / scope must not become Passed (`quality-execution-pen-port.ts`, QXT freeze). APZPEN `environment` is a **string**, not linked to Application category.                                            |
| Production credentials in source              | **PARTIAL**                     | No tree SoR. Config secrets: `credentialRef` + `assertNoRawSecrets`. Vault adapter still GAP.                                                                                                                                               |
| Dev config pointing at Production             | **MISSING**                     | `baseUrl` is not classified against category                                                                                                                                                                                                |
| Exposed secrets scanner estate                | **MISSING**                     | Do not create one here.                                                                                                                                                                                                                     |
| Weak environment separation as a finding type | **MISSING**                     | Prefer evidence-backed language if later authorised: potential production exposure, environment separation concern, production execution risk, credential exposure detected. **Do not** say an environment is compromised without evidence. |

**Hand-off:** security testing, RoE, DAST/SAST/SCA **authority is APZPEN**. QEP may dispatch `target = apzpen` and must remain fail-closed. Do not build a second scanner estate.

---

## 15. Journeys A / B / C — revised

### A — New Application

**Supported:** create Application (`setup`), add environments/targets, author requirements/AC, design tests, execute, evidence, risk, gates, certify.

**Not supported as a journey:** accepted intent; documentation ingest; AI-produced documentation baseline; guided “new application” UNDERSTAND path.

**Repeat work:** user must already know the module map (10/31). Visual 01 Overview is the intended orientation — **not implemented**.

### B — Existing Application

**Supported:** attach repo **link**; author or (if built later) import requirements; coverage shows holes; requirement baselines; known defects.

**Not supported:** automatic archaeology of code vs docs; universal test importer from git; “current state” as a trustworthy baseline without human work.

**Honest baseline today** = human attaches Application + repos + environments, captures what requirements/tests exist, files known defects, takes a **requirements** baseline, uses coverage for holes. That remains correct.

### C — Existing governed Application / New Release / Retest

**Reusable in SoR:** Application, environments, repos, requirements, tests, executions, evidence, defects, cert decisions, audit.

**Hidden:** change-quality cluster (Journey, Early Check, PR Quality, Graph) that should be the _change_ path.

**Repeat work:** most module URLs are not Application-scoped; easy to lose “I am still in this app”. No “this release’s regression pack”. Users reassemble plans. Onboarding is not forced by SoR, but UX does not present reuse.

---

## 16. Genuine capability gaps

This recon does not implement these. Subsequent Owner amendment (2026-08-23) placed items **1–6 and 8** into [QEP-AB-01–07](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md) as **planned slices, not started**. Items **7, 9, 10** remain outside that programme.

1. **Application Baseline** as an accepted, proportionate artefact (intent + documentation + source context + environments + quality context).
2. **Documentation ingest** and documentation as quality authority.
3. **Intent → AI-proposed docs/requirements → human accept** as a product workflow (AI story/AC proposals are not this).
4. **Automatic code ↔ documentation analyser** (confirmed still absent).
5. **Source acquisition snapshot** with sensible exclusions (and it may be out of QEP boundary — AB-04 must reconcile snapshot vs SCM product).
6. **Production environment category as execution policy** (label only today).
7. **Named Quality Strategy / Release Regression Pack / Release record**.
8. **Unified provenance model** (fragments only).
9. **Organisational learning** beyond QI rules + a thin KB.
10. **URL-stable Application workspace**.

Items 1–6 are the material UNDERSTAND / safety gaps now named as AB slices. APZPEN RoE remains the security fail-closed path.

---

## 17. Capabilities that exist but current UX hides

Do not rebuild these. They are the ENGINEER differentiator.

- Quality Journey, Early Check, PR Quality, Quality Graph, Quality Flows, Domains
- Verification workbench / verification-design
- Execution plans
- Dashboards, Learning / knowledge
- `qep-definition` stories/AC as first-class SoR (nested, not a leaf)
- Requirement import **permission** (route missing — treat as HIDDEN/incomplete, not a customer feature)
- QXT (must stay hidden)

Locked mapping: **Release → Changes** for the change cluster; **Insights** overflow for QI / Reports / Dashboards / AI; **Settings** for admin / integrations / audit.

---

## 18. Capabilities currently overexposed to customers

- Live Master IA: **10 sections / 31 leaves** (`compose-qep-sidebars.ts`).
- Test vs Verify vs Verification as peer customer nouns.
- Assure as six peer destinations (defects, evidence, trace, coverage, risk, gates).
- Insights as six extra tabs (four AI surfaces + QI + reports).
- Engineering (Builds & CI + Source) competing with the quality journey.
- Applications as a permanent Portfolio module competing with work (locked: Application is **context**).
- Engine/target type names (`ci_pipeline`, `apzpen`, Newman/Playwright/k6) in operational UI — mask in customer language; QXT never a tab.

Visual 01 already removes this overexposure **as a picture**. It is not live.

---

## 19. Recommendation on the provisional six-section customer IA

**Do not change it in this pass.**

The six tabs remain a **valid customer compression** of a larger SoR:

| Six-tab IA (provisional) | Conceptual domain                   |
| ------------------------ | ----------------------------------- |
| Overview                 | UNDERSTAND (weak today) + attention |
| Define                   | DEFINE                              |
| Test                     | TEST                                |
| Issues + Evidence        | ASSURE                              |
| Release                  | RELEASE + hidden ENGINEER (Changes) |
| _(Insights overflow)_    | LEARN                               |

**Pressure this recon puts on that IA:**

- **UNDERSTAND / Application Baseline** has no home except Overview + Application setup. If the Owner locks Baseline as governing, Overview must carry it — or a controlled seventh concept appears. That is an Owner decision **after** the commercial model, not a Cursor amendment now.
- **ENGINEER** is the differentiator and is currently invisible. Putting it only under Release → Changes is coherent for journey C. Journeys A/B may need Overview “next: understand / define” more than a seventh tab.
- **LEARN** should stay overflow. It is not strong enough to be a primary tab.

**Recommendation:** keep **Overview · Define · Test · Issues · Evidence · Release** as the provisional customer IA. Keep Visual 01 as provisional visual authority. **Do not propagate it** to other screens. Revisit the six tabs **only after** the Owner locks the commercial sentence and 5–7 lifecycle concepts in §20.

---

## 20. Recommendation for the eventual commercial APZQEP proposition

Suggested **one sentence** (for Owner to accept, amend, or replace):

> **APZQEP is the Quality Engineering Platform that helps an organisation understand what it intends to build, establish what actually exists, continuously engineer and verify quality, manage risk and evidence, and make defensible human release decisions.**

Testing is a major capability inside that sentence. Testing is not the sentence.

Suggested **5–7 lifecycle concepts** (conceptual — not nav labels until Owner says so):

| #   | Concept        | Meaning                                                                      | Repository strength            |
| --- | -------------- | ---------------------------------------------------------------------------- | ------------------------------ |
| 1   | **Understand** | Application Baseline: intent, docs, source context, environments, known gaps | Weak                           |
| 2   | **Define**     | What acceptable quality means                                                | Strong                         |
| 3   | **Engineer**   | Change-aware quality before and beside execution                             | Strong, hidden                 |
| 4   | **Test**       | Prove it (manual, automated, exploratory, experience)                        | Strong, overexposed            |
| 5   | **Assure**     | Evidence, defects, risk, uncertainty                                         | Strong                         |
| 6   | **Release**    | Gates, readiness, human certification                                        | Strong from Requirement onward |
| 7   | **Learn**      | Improve from history                                                         | Partial                        |

These seven match the reconciliation domains. They also match DEF-002’s lifecycle spine (objective → requirement → verification → execution → evidence → defect/risk → readiness → human certification → operational learning) without requiring 22 modules or 31 leaves on screen.

**Commercial implication:** sell APZQEP as **Quality Engineering**, not as test management with extra dashboards. Do not sell code↔docs analysis, documentation ingest, or Application Baseline until they exist. Do sell the loop that **does** exist: definition → verification → evidence → human certification, with shift-left change quality as a hidden strength to bring forward in UX later.

---

## Boundaries held

- Six-section IA: **locked** (subsequent Owner decision). Not seven lifecycle tabs.
- Visual 01: **ACCEPTED · FROZEN**. Design language only; not propagated as implementation.
- No schemas, APIs, AI workflows, upload logic, navigation, Overview implementation, or screen redesign from this recon.
- QXT: **not reopened**.
- Wave 5: **not started**.
- No invented capabilities. Gaps remain gaps.

---

## STOP

Subsequent Owner decisions (2026-08-23): product model **LOCKED**; Visual 01 **ACCEPTED · FROZEN**; delivery programme **AMENDED** (QEP-UX-01–09 preserved; QEP-AB-01–07 planned). This recon’s **findings** stand. Gaps in §16 items 1–6 are now named AB slices, **not** implemented.

```text
APZQEP QUALITY ENGINEERING VISION RECONCILIATION: ACCEPTED
APZQEP PRODUCT MODEL: LOCKED
APZQEP VISUAL 01: ACCEPTED · FROZEN
APZQEP DELIVERY PROGRAMME: AMENDED · AWAITING OWNER REVIEW
PRODUCT IMPLEMENTATION: NOT STARTED
QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED
```
