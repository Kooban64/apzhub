# APZ Quality Execution Toolchain — repository / domain reconciliation

> **Status:** **ACCEPTED** (Owner 2026-08-21) · D1/D2 as recommended · **D3 SUPERSEDED** — explicit `apzpen` target (not capability-implied routing)  
> **Follow-on:** [OWNER-DECISIONS](./APZ-QUALITY-EXECUTION-TOOLCHAIN-OWNER-DECISIONS.md) · [V1 IMPLEMENTATION INVENTORY](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-IMPLEMENTATION-INVENTORY.md) · [V1 CLOSURE](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md) **CLOSED · ACCEPTED · FROZEN**  
> **Kind:** Analysis only — no implementation  
> **Not:** APZQEP Phase 8 · not a QEP product redesign  
> **Programme:** APZ Quality Execution Toolchain (platform infrastructure under APZQEP)

APZQEP remains **CLOSED · ACCEPTED · FROZEN**. This document inspects repository truth for a separate bounded programme: connect Test Plan / Execution Strategy → capability resolution → external runner / CI / APZPEN → normalised ingest → existing QEP Execution / Evidence / Defect / Risk / Gate chain.

Inspected: `packages/qep-test-management`, `packages/qep-test-execution`, `packages/platform-automation`, `packages/qep-automation`, `packages/qep-applications`, `apps/web/lib/qep/*`, `apps/web/lib/apzpen/runner-dispatch.ts`, SPR-BRIDGE-001, F9/F10/F11, `integrations/*.yaml`, `infrastructure/docker/clusters`, `docs/026`, `~/apztools` profiles.

---

```text
APZ QUALITY EXECUTION TOOLCHAIN RECONCILIATION:
ACCEPTED

CONTROL PLANE:
APZQEP — REUSE

EXECUTION AUTHORITY:
Existing QEP Test Execution (customer) + PresentedExecution composition.
Provider runs remain qep_automation_execution — not a second customer Execution SoR.

ORCHESTRATOR:
NEW (thin) — compose existing destinations; no class today is the orchestrator.

CAPABILITY RESOLVER:
EXTEND — StrategyGroup + Application env/target + optional mapping exist; no destination resolver.

RUNNER DISPATCH:
EXTEND — reuse APZPEN docker-exec pattern for four QA adapters; reuse PEN dispatcher for SAST/DAST/SCA; reuse F10/F11 for CI.

NORMALISED INGEST:
REUSE — platform-automation matrix + POST /api/v1/qep/automation/executions and /ci-ingest + correlateAutomation.

PLAYWRIGHT:
EXTEND

NEWMAN:
GAP (runner + REST ingest exist; no Newman provider; no live dispatch)

AXE:
EXTEND

K6:
EXTEND

SAST:
APZPEN (live docker) / CI (F11 GHA, flag-gated)

DAST:
APZPEN (live docker) / CI (F11)

SCA:
APZPEN (live docker) / CI (F11)

UNIT_COMPONENT:
ADD CAPABILITY (catalogue only; resolve to CI and/or qep-unit)

VISUAL_REGRESSION:
DEFER

MOBILE_FUNCTIONAL:
DEFER

CI:
EXTEND (F10/F11 exist; github-actions/gitlab-ci manifests are read-only TCMS adapters; qep-github is stub)

APZPEN:
REUSE dispatcher; EXTEND a QEP→PEN call path (does not exist today)

INTEGRATION SDK:
EXTEND (026 schema + discovery exist; no execution-provider manifests for Playwright/Newman/axe/k6)

INTEGRATION.YAML REQUIRED (v1 recommended set):
playwright
newman
axe
k6
apzpen-execution   (one QEP→PEN provider boundary — not per scanner)
github-actions     (extend existing; F10 currently bypasses the adapter)
gitlab-ci          (keep/extend as CI target; same pattern)

THIRD EXECUTION SOR:
NOT REQUIRED

GENERIC WORKFLOW ENGINE:
NOT REQUIRED

NEW SECURITY RUNNER ESTATE:
NO

TENANT ISOLATION:
GAP (PEN jobs filter by tenantId on a shared host dir; QEP automation has tenantId; no authenticated runner-callback contract for QA docker yet)

APPLICATION ISOLATION:
GAP (Plan start asserts Application on env/target; automation executions use optional projectId, not qep_application)

AUTHZ:
REUSE (qep.execution.create + qep.automation.operate + apzpen.test) / EXTEND (orchestrator start must compose these; do not invent a role system)

SECRET HANDLING:
REUSE (credentialRef + assertNoRawSecrets on Plan/target config)

IDEMPOTENCY:
EXTEND (F9/F10 skip duplicates; CI ingest has no duplicate guard; PEN findings fingerprint)

OBSERVABILITY:
EXTEND (F10/F11 structured console + API tracing; PEN dispatch has no metrics channel; no new stack)
```

---

## Headline answer

**There is no common execution orchestrator today.** Three parallel fabrics exist:

| Fabric                       | What it does                                                                                                     | Invoked from QEP Plan start?                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **APZPEN `runner-dispatch`** | `docker compose exec` into `apzqep-pentest` services; file jobs; artefact ingest into PEN findings               | **No**                                                |
| **F10 / F11**                | SCM (or self-serve pack) → GitHub `workflow_dispatch` or webhook; ledger; results expected via automation ingest | **No** (change-driven, not Plan-driven)               |
| **QEP AutomationEngine**     | Enqueue provider by `providerId`; Playwright **in-process** Chromium; others **ingest-only**                     | **No** (separate `/api/v1/qep/automation/executions`) |

Starting a Test Plan (`handleStartPlanExecution`) creates customer **Test Executions**, freezes the **first** strategy group as a snapshot, and stops. Mode is `"automated"` when capability ≠ `manual_verification`, but **no runner is called**.

A thin orchestrator is **genuinely required**. It should **not** be a generic workflow engine. It should **delegate** to the three fabrics above (plus QA docker-exec modeled on PEN).

---

## 1. Core architectural rule (confirmed)

APZQEP is the quality control plane. Engines must stay outside Next.js.

Violation already present: Playwright `executeLive` does `import("playwright")` + `chromium.launch` in the web process (`packages/platform-automation/src/providers/playwright/playwright-provider.ts`). F9 on SCM change uses that same path when `APZHUB_AUTOMATION_ON_CHANGE` is on.

Target model in the instruction is correct and **not implemented as a single path**.

---

## 2. Repository areas inspected (truth)

### APZQEP Plan / strategy / execution

- Capabilities: `VERIFICATION_CAPABILITIES` in `packages/qep-test-management/src/domain/types.ts` — `browser_automation`, `api_verification`, `accessibility`, `sast`, `dast`, `performance`, `manual_verification`.
- Surfaces (product, not infrastructure): `web | api | repository | manual`.
- Infrastructure targets (Phase 1E): `ci_pipeline | managed_runner | remote_host`.
- Plan strategy groups: Postgres `qep_test_plan_strategy_group` (capability, surface, environmentId, infrastructure target, optional `automationMappingId`, `testDataRef`).
- Test Case mappings: Postgres `AutomationMapping` (`verificationCapability`, optional `providerId`, `assetRef`) — separate from JSON flaky ledger `apps/web/lib/qep/automation-mapping-store.ts`.
- Start: `apps/web/lib/api/v1/handlers/qep-phase4-executions.ts` `handleStartPlanExecution` → `resolvePlanExecutionScope` uses **`listStrategy()[0]` only**.
- Customer authority: `@apzhub/qep-test-execution` + PresentedExecution. Provider runs: `qep_automation_execution`. Link: `correlateAutomation` / `qep_test_execution_automation_link` (optional, not automatic on start).
- Application: `qep_application_environment` (baseUrl), `qep_application_execution_target`, repository links to SCM. `credentialRef` allowed; raw secrets rejected (`assertNoRawSecrets`). Remote host: **configuration only — no SSH**.

### Runner estate (`~/apztools` + compose profiles)

| Profile           | Services                      | Role              |
| ----------------- | ----------------------------- | ----------------- |
| `qep-e2e`         | playwright, cypress, selenium | Browser           |
| `qep-api`         | newman                        | API collections   |
| `qep-a11y`        | axe, pa11y, lighthouse        | A11y              |
| `qep-perf`        | k6, jmeter                    | Performance       |
| `qep-unit`        | vitest (Node host)            | Unit              |
| `qep-reporting`   | allure                        | Reporting utility |
| `qep-codequality` | sonar (optional, not running) | Optional          |

Compat aliases `runners` / `selenium` / `reporting` remain. Security tools live under `apzqep-pentest` (`pen-*`), not quality.

### APZPEN

- Live dispatch: `apps/web/lib/apzpen/runner-dispatch.ts` — `docker compose … exec -T {service}`; statuses `queued | running | succeeded | failed | skipped` (`running` typed but not written); jobs JSON under `~/apztools/security/jobs/`.
- Tools: ZAP, Nuclei, Semgrep, Trivy, Gitleaks, Syft, Grype, OSV, Checkov, Nmap, testssl, Prowler, kube-bench, Schemathesis, MobSF. Greenbone/Faraday: artefact ingest, not this dispatcher.
- RoE + `assertTargetInScope` required for live scan.
- **QEP cannot invoke this from Plan.** SPR-BRIDGE-001 is **GET summary only** (`GET /api/v1/qep/security-assurance`) — posture counts, `reviewClear`, href. No findings blob, no dispatch, no auto-certify.

### CI

- F10: `verification-dispatch-on-change.ts` — flag `APZHUB_VERIFICATION_DISPATCH`; `MODE=record_only|dry` writes ledger without calling GitHub; live POSTs `workflow_dispatch` with `changeEventId`, domains, sha, branch, `correlationId`. Defaults: `vitest,accessibility,security,codequality,k6`.
- F11: same pattern for `trivy,semgrep,nuclei,zap` (`security-dispatch-on-change.ts`).
- Return path: runners POST `/api/v1/qep/automation/executions` or `/ci-ingest` (auth: `withPlatformApiAuth`). `ci-ingest` allows `ci | junit | allure | vitest` only.
- `integrations/github-actions` and `gitlab-ci`: read-only TCMS CI metadata adapters — **F10 does not use them**.
- `integrations/qep-github`: **stub**, empty capabilities.

### Integration SDK (026)

- Manifest-first; integration = adapter, **no business logic**, no UI, no permissions.
- Runtime Zod requires `kind: integration` + `integration.type`; discovery of `integrations/**/integration.yaml`.
- User-facing UI must not expose vendor names as product IA (002). Internal adapter ids may be vendor names.
- Thirteen manifests exist; **none** for Playwright, Newman, axe, k6, ZAP, Semgrep.

---

## 3. Capability inventory (current Plan catalogue)

### `browser_automation`

| Item                | Truth                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| Plan representation | `StrategyGroup.verificationCapability = browser_automation`; surface typically `web`; target `managed_runner` |
| Provider mapping    | Case `AutomationMapping.providerId` optional; matrix `playwright` (also cypress/selenium ingest)              |
| Engine              | Playwright (live in-process); Cypress/Selenium ingest only                                                    |
| Runner              | `qep-e2e` — `apzqep-testing-playwright-runner-1` **up**                                                       |
| Dispatch            | F9 SCM → AutomationEngine Playwright (in-process). Plan start: none. Docker: none                             |
| Ingest              | Provider artifacts; optional `changeEventId` → evidence link                                                  |
| Execution authority | Customer TE on Plan start; automation execution separate unless `correlateAutomation`                         |
| Evidence            | Screenshots/traces from Playwright provider; published via automation evidence sink                           |
| integration.yaml    | **Absent**                                                                                                    |
| Live dispatch       | In-process only; not managed_runner                                                                           |
| Gap                 | Docker exec + Plan→orchestrator; stop in-process Chromium                                                     |

### `api_verification`

| Item             | Truth                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| Plan             | capability `api_verification`; surface `api`                                                               |
| Provider         | matrix `rest` — **ingest** `normalizeTestSuiteReport`; `target.refs` unused by a collection runner         |
| Engine           | Newman **container exists**; no app invocation                                                             |
| Runner           | `qep-api` newman-runner **up**                                                                             |
| Dispatch         | None from Plan. F10 domains do **not** include newman                                                      |
| Ingest           | REST report JSON/base64                                                                                    |
| integration.yaml | **Absent**                                                                                                 |
| Live dispatch    | **No**                                                                                                     |
| Gap              | Newman adapter (compose exec), collection/spec ref model, env `baseUrl` from `qep_application_environment` |

### `accessibility`

| Item             | Truth                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Plan             | `accessibility`                                                               |
| Provider         | `accessibility` — axe summary ingest (`normalizeAxeSummary`)                  |
| Engine           | axe-core (ingest). Pa11y/Lighthouse: runners only, **not** matrix providers   |
| Runner           | `qep-a11y` — axe/pa11y/lighthouse **up**                                      |
| Dispatch         | F10 domain `accessibility` → CI. Plan: none. Docker: none                     |
| Ingest           | axe JSON via AutomationEngine                                                 |
| integration.yaml | **Absent**                                                                    |
| Live dispatch    | CI only (flag); not managed_runner                                            |
| Gap              | axe docker/CI from Plan. **v1 engine = axe.** Do not require Pa11y/Lighthouse |

### `performance`

| Item             | Truth                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Plan             | `performance`                                                                                    |
| Provider         | `k6` ingest (`normalizeK6Summary`). **No JMeter provider**                                       |
| Engine           | k6 runner **up**; JMeter runner **up** but not first-class                                       |
| Runner           | `qep-perf`                                                                                       |
| Dispatch         | F10 domain `k6`. Plan: none. Docker: none                                                        |
| Ingest           | k6 summary JSON                                                                                  |
| integration.yaml | **Absent**                                                                                       |
| Live dispatch    | CI flag path only                                                                                |
| Gap              | k6 script ref + env bind + docker/CI from Plan. **k6 sufficient for v1.** JMeter not first-class |

### `sast`

| Item             | Truth                                                                                |
| ---------------- | ------------------------------------------------------------------------------------ |
| Plan             | capability `sast`; surface often `repository`; target `ci_pipeline`                  |
| Provider (QEP)   | generic `security` SARIF ingest                                                      |
| Engine           | Semgrep — **APZPEN live**. Not in quality cluster                                    |
| Dispatch         | PEN `pen-sast` / F11 GHA. Plan: none. Bridge: read-only                              |
| Ingest           | PEN findings SoR; QEP security ingest if CI posts SARIF; bridge summary to readiness |
| integration.yaml | none for Semgrep; Greenbone/Faraday are PEN ingest adapters                          |
| Live dispatch    | **APZPEN yes**; QEP Plan **no**                                                      |
| Gap              | Plan → PEN (or F11) **without** a second Semgrep                                     |

### `dast`

| Item     | Truth                                          |
| -------- | ---------------------------------------------- |
| Plan     | `dast`; needs environment URL                  |
| Engine   | ZAP + Nuclei — APZPEN `pen-dast` live          |
| Dispatch | PEN + F11. Plan: none                          |
| Bridge   | Summary only                                   |
| Gap      | Plan → PEN with RoE/scope. **No ZAP in qep-*** |

### `performance` vs `manual_verification`

`manual_verification`: Plan start creates **manual** TEs; human workspace. **Do not orchestrate.** Exploratory and UI/UX experience (`packages/qep-experience`) are separate SoRs — **do not route through orchestrator**.

### Proposed (not in enum — not added)

**`unit_component`:** Vitest ingest + F10 domain `vitest` + `qep-unit` runner. Meaningful Plan intent: “run unit on this change/application”. Recommend **ADD** as catalogue extension resolving to `ci_pipeline` (primary) and optionally `managed_runner`/`qep-unit`.

**`sca`:** Trivy/OSV/Grype live in PEN `pen-sca`. Screen 4 listed Dependency Analysis separately from SAST. Recommend **ADD** as Plan capability resolving to **APZPEN**, not QEP quality runners. Grouping only under `sast` would hide SCA as operator intent.

---

## 4. Playwright (complete path)

1. Matrix registers `createPlaywrightProvider`.
2. Runtime forces dry-run unless `APZHUB_AUTOMATION_LIVE=true` (`automation-runtime.ts`).
3. Health is **env snapshot** `APZHUB_PLAYWRIGHT_RUNNER_HEALTHY` — no docker inspect.
4. Live: in-process Chromium; artifacts in temp dir then evidence publish.
5. F9 enqueues Playwright smoke on commit/PR (`providerId: "playwright"`, `target.kind: url`).
6. `qep-e2e` container is idle relative to the provider.

**Can it become managed_runner using existing runner infrastructure?** Yes. Same pattern as PEN: `docker compose -f docker-compose.testing-cluster.yml -p apzqep-testing exec -T playwright-runner …` writing to `quality/out/playwright`, then ingest/normalize into AutomationEngine **or** attach artifacts to the already-created TE.

**Missing between Plan Strategy and qep-e2e:** (1) orchestrator on Plan start/run-automated; (2) capability→provider resolution (Playwright not hardcoded in IA); (3) docker-exec adapter; (4) correlation TE ↔ automation execution ↔ job id; (5) `integration.yaml`. **Do not create the dispatcher in this reconciliation.**

---

## 5. Newman — what prevents Plan → api_verification → managed_runner → Newman

1. No `newman` in `AutomationProviderId`.
2. `rest` provider only normalises an already-produced report.
3. No compose exec of `newman-runner`.
4. Plan start does not call automation.
5. Collection/spec: `assetRef` / `target.refs` exist as strings; no Newman collection SoR.
6. Environment URL: `qep_application_environment.baseUrl` exists but is not passed into Newman.

Runner and REST ingest **are** reusable once an adapter exists.

---

## 6. Accessibility — v1 engine

**axe.** First-class ingest provider exists. F10 already names the domain. Pa11y/Lighthouse are extra host binaries without matrix providers — **not v1**.

Gap: Plan/orchestrator → axe run (docker or CI) → existing `accessibility` ingest.

---

## 7. Performance — k6 vs JMeter

**k6 alone is sufficient for v1.** Ingest + F10 domain + runner exist. JMeter has no provider and no Plan requirement in repository. Keep JMeter as an unexposed host utility.

---

## 8. SAST / DAST / SCA → APZPEN (critical)

**Preferred architecture is supported by repository truth:** QEP must not own Semgrep/ZAP/Trivy routing.

Exact chain **today (broken at the first hop):**

```text
QEP Plan Strategy (sast|dast|sca)
  → [MISSING: orchestrator + PEN request]
  → APZPEN engagement + RoE + scope
  → runner-dispatch
  → engine
  → PEN findings / artefacts
  → SPR-BRIDGE-001 GET summary → QEP readiness/RC
  → [MISSING: Plan-scoped TE / evidence correlation]
```

F11 is a **parallel** hop: SCM change → GHA security domains → ingest. Not Plan-driven.

**Do not** copy ZAP/Semgrep/Trivy/Nuclei into `~/apztools/quality`.

**Prove:** PEN `provider-catalogue` + `runnerServiceName` already choose engines. QEP Plan should resolve capability → **APZPEN execution provider**, not to a QEP Semgrep adapter.

**Reject:** QEP-side `integration.yaml` per scanner.

---

## 9. CI execution

| Question              | Answer                                                                                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Already live?         | Code paths exist. Host typically `record_only` unless flags set.                                                                                                      |
| record_only?          | `APZHUB_VERIFICATION_DISPATCH_MODE=record_only\|dry` — ledger `dispatched` without GitHub call                                                                        |
| Feature flags         | `APZHUB_VERIFICATION_DISPATCH`, `_MODE`, `_OWNER/_REPO/_WORKFLOW/_REF`, `_WEBHOOK_URL`, `_DOMAINS`                                                                    |
| workflow_dispatch     | GitHub REST `…/actions/workflows/{workflow}/dispatches` with `inputs` (no token in inputs)                                                                            |
| Correlate back        | `changeEventId` + `correlationId` on payload; ingest metadata `changeEventId`; **not** Plan id / Application id today                                                 |
| Unit/SAST/codequality | F10 domains cover vitest, security, codequality. `ci-ingest` whitelist is vitest/junit/allure/ci — **not** k6/axe/security SARIF (those use `/automation/executions`) |

CI **can** be one target path (`ci_pipeline`) for unit, SAST, code quality. Plan does not yet select it as a destination.

---

## 10. Orchestrator — reuse, extend, or new?

Search found: PEN `dispatchSecurityTool`, F10 `triggerVerificationDispatch…`, AutomationEngine `enqueueAndRun`, F9 `triggerAutomationForPersistedChanges`, platform `ProviderResolver` (Plane/Zammad — **unrelated**), notification/search orchestrators (**unrelated**).

**Cannot compose “one existing class” into the fabric.**  
**Can compose destinations** behind a **new thin** Quality Execution Orchestrator (Platform Service, 027):

- Input: Plan + strategy group(s) + Application + actor
- Output: dispatch records + correlation to existing TEs
- Destinations: QA docker-exec (new, clone PEN pattern), PEN `dispatchSecurityTool` (reuse), F10/F11 GHA (reuse), AutomationEngine ingest (reuse)

Not n8n. Not a second job platform beyond what PEN file-jobs / F10 ledger already are.

---

## 11. Capability resolution (conceptual minimum)

```text
verificationCapability
+ Application
+ Environment (baseUrl / context)
+ repository (when surface = repository / SAST / SCA / unit)
+ execution target type (managed_runner | ci_pipeline | remote_host)
+ configured provider (mapping.providerId or Application default — not IA)
= dispatch destination
```

Example: `browser_automation` + App A + QA + `managed_runner` + Playwright → `qep-e2e`.

**Where provider configuration should live:** Application-scoped defaults + optional Plan `automationMappingId` / case mapping `providerId`. **Not** a Playwright Test Plan type. JSON flaky ledger is governance, not routing SoR.

`remote_host` v1: **configuration only** (existing lock). No SSH.

---

## 12. Execution target semantics

Preserve `managed_runner | ci_pipeline | remote_host`. Do not treat Web/API/Repository as infrastructure (those are `EXECUTION_SURFACES`).

| Capability                                                       | Typical target v1                                                           |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| browser_automation, api_verification, accessibility, performance | `managed_runner`                                                            |
| unit_component, sast, codequality                                | `ci_pipeline`                                                               |
| sast/dast/sca                                                    | PEN (not a 1E type — destination class **apzpen**) or `ci_pipeline` via F11 |
| manual_*                                                         | none                                                                        |

Gap: 1E types have **no `apzpen` target**. Resolution can be capability-driven (sast→PEN) without a new 1E enum if Owner accepts that. If Owner wants an explicit target type, that is a catalogue extension — see Owner decisions.

---

## 13. Normalised execution contract

Reuse `AutomationExecutionRequest` / `ExecutionLifecycleState` (`queued…interrupted`) plus customer TE statuses. Minimum dispatch correlation fields (conceptual — **not a new SoR**):

- `dispatchId` (F10 already has; PEN `jobId`)
- `providerExecutionId` (automation `executionId`)
- `qepExecutionId` (TE id — create first as today, then dispatch)
- Application, Plan, strategy group id
- suite/case scope already on TE
- status/result mapped onto existing TE outcomes
- log/artifact URIs as evidence refs

Do **not** add `qep_toolchain_execution`.

---

## 14. Correlation

| Question                   | Today                                                              |
| -------------------------- | ------------------------------------------------------------------ |
| Which Plan caused this TE? | Yes — TE + strategy snapshot `planId`                              |
| Which runner?              | PEN job has tool + artefact path. QEP automation: **no runner id** |
| Which provider execution?  | After `correlateAutomation`                                        |
| Customer history?          | PresentedExecution / TE                                            |

Missing: Plan start → automation execution → docker/PEN/F10 job **in one correlation set**. `changeEventId` correlates SCM↔ingest, not Plan.

---

## 15. Dispatch lifecycle

Reuse infrastructure statuses:

- PEN: queued / succeeded / failed / skipped (+ unused `running`)
- F10: queued / dispatched / failed / skipped
- AutomationEngine: queued → running → completed/failed/cancelled/timed_out

Customer TE remains `not_started | in_progress | completed | …`. Dispatch lifecycle must not replace TE.

---

## 16. Runner security / secrets

- Plan `testDataRef` and target `config` reject raw passwords/tokens (`assertNoRawSecrets`).
- `credentialRef` is the allowed pointer.
- PEN job JSON has no tokens; docker child inherits **process.env** (host secret surface — existing).
- F10 does not put PAT in workflow inputs.

**v1:** do not persist secrets on dispatch records. Do not create a Vault. Reuse `credentialRef`. Orchestrator must not copy env secrets into TE history or evidence metadata.

---

## 17. Application environment

`qep_application_environment` is authority (`baseUrl`, category, status). Plan strategy already binds `environmentId` and checks Application match. Orchestrator must resolve URL/context from that row. No engine-specific env stores.

---

## 18. Repository / SCM

Application repository links + SCM change events exist. F9/F10 use `changeEventId`, sha, branch. **Do not expand `source.read` / `source.write`.** Orchestration may use configured repo identity the Application already has.

---

## 19–20. Integration.yaml set and QEP→APZPEN boundary

026: an integration is a **supported adapter**, not every host binary.

**v1 recommended manifests (create later, not now):**

| id                 | Why                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `playwright`       | QA managed_runner adapter                                                                               |
| `newman`           | QA API adapter                                                                                          |
| `axe`              | QA a11y adapter                                                                                         |
| `k6`               | QA performance adapter                                                                                  |
| `apzpen-execution` | **One** QEP→PEN execution boundary (capability sast/dast/sca → PEN chooses engine)                      |
| `github-actions`   | **Extend** existing — F10 should eventually go through this adapter, not remain a one-off in `apps/web` |
| `gitlab-ci`        | Same for GitLab CI target                                                                               |

**Not v1:** cypress, selenium, jmeter, pa11y, lighthouse, sonar, appium, trivy, zap, semgrep, nuclei, gitleaks, greenbone (already PEN ingest), faraday (already PEN).

**QEP→APZPEN as one Integration SDK provider: PROVED preferable.** PEN already routes tools. Bridge is the wrong layer (read). Per-scanner QEP manifests would put vendor routing in QEP.

---

## 21–24. Catalogue / deferrals

| Topic             | Recommendation              | Basis                                                                           |
| ----------------- | --------------------------- | ------------------------------------------------------------------------------- |
| unit_component    | **ADD CAPABILITY**          | Vitest ingest + F10 + qep-unit; Plan cannot name it today                       |
| sca               | **ADD CAPABILITY** → APZPEN | Distinct PEN SCA tools; Screen 4 Dependency Analysis; do not duplicate scanners |
| visual regression | **DEFER**                   | `visual` ingest stub; no comparator; no baseline SoR                            |
| mobile functional | **DEFER**                   | Appium ingest only; no Appium/Maestro runner; MobSF is PEN security             |

---

## 25–26. Human + AI

Manual / exploratory / UI/UX stay QEP product workflows. Phase 7 Companion must **not** execute. Recommendation feature is **out of v1** (not trivial; not in-scope after this recon).

---

## 27. Observability

Reuse API tracing / correlation IDs (010). F10/F11 emit JSON `console.info` channels. PEN dispatch has job files, no metrics. **Extend** logging on the new orchestrator using existing structured logs. **No** new Prometheus/Loki programme.

---

## 28. Failure modes (fail-closed)

| Failure                                    | Honest behaviour                                                    |
| ------------------------------------------ | ------------------------------------------------------------------- |
| Runner unavailable                         | TE stays blocked/not_run; dispatch failed; do not fake pass         |
| Provider unavailable / invalid config      | Reject start; do not enqueue                                        |
| Missing environment / repo / credentialRef | 4xx; do not invent URLs                                             |
| Timeout                                    | Map to automation `timed_out`; TE failed/blocked per existing enums |
| Ingest failure                             | Dispatch succeeded ≠ TE passed; surface ingest error                |
| Duplicate / late callback                  | Ignore unknown dispatch id; idempotent attach by dispatchId+tenant  |
| Cross-tenant / Application mismatch        | **Reject** — never attach artefacts to another TE                   |

PEN already fail-closes on RoE/scope. QA docker-exec must copy that discipline (authorised env URL only).

---

## 29. Idempotency

Reuse F9 `alreadyTriggeredForChange`, F10 `hasDispatchForChange`. **Extend** CI ingest (currently always `enqueueAndRun`). PEN finding fingerprint for security. v1 orchestrator should key: `tenantId + planId + strategyGroupId + executionId + capability` (or dispatchId).

---

## 30. AuthZ

| Action                   | Existing permission                                     |
| ------------------------ | ------------------------------------------------------- |
| Start customer execution | `qep.execution.create`                                  |
| View                     | `qep.execution.read`                                    |
| Run provider / ingest    | `qep.automation.operate`                                |
| Configure mappings       | `qep.automation.operate`                                |
| PEN dispatch             | `apzpen.test` / `apzpen.manage` (+ pentest entitlement) |
| Bridge read              | QEP read perms **and** dual qep∧pentest entitlement     |

Orchestrator start should require **execution.create + automation.operate**; SAST/DAST/SCA additionally **apzpen.test** (or fail-closed “PEN not entitled”). No new role catalogue.

---

## 31. Tenant / Application isolation

| Layer                | Today                                         | v1 need                                                                                                          |
| -------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Plan env/target      | Application match **PASS**                    | Keep                                                                                                             |
| PEN jobs             | tenantId+engagementId filter; **shared disk** | Keep filters; do not weaken                                                                                      |
| Automation           | `tenantId` required; `projectId` optional     | Bind **applicationId**; reject mismatch on ingest                                                                |
| F10 ledger           | has `tenantId`                                | Keep                                                                                                             |
| Runner HTTP callback | **Not designed** (PEN uses in-process exec)   | Prefer orchestrator-side ingest (no anonymous callback). If CI callbacks remain, they stay `withPlatformApiAuth` |

Verdict: **GAP** until orchestrator enforces Application on automation/PEN hops. Not a reason to block the programme — it is a v1 requirement.

---

## 32. Finite v1 (assessed, not assumed)

**Include:**

|     | Item                                      | Verdict                                     |
| --- | ----------------------------------------- | ------------------------------------------- |
| A   | Common execution orchestration            | **Yes — NEW thin service**                  |
| B   | Playwright live dispatch (out-of-process) | **Yes — EXTEND**                            |
| C   | Newman live dispatch                      | **Yes — GAP to close**                      |
| D   | axe live dispatch                         | **Yes — EXTEND**                            |
| E   | k6 live dispatch                          | **Yes — EXTEND**                            |
| F   | APZPEN resolution for SAST/DAST/SCA       | **Yes — EXTEND call path; REUSE engines**   |
| G   | CI resolution for unit/repo checks        | **Yes — EXTEND F10; bind Plan/Application** |
| H   | Integration SDK manifests (set in §19)    | **Yes**                                     |
| I   | Normalised correlation/ingest             | **Yes — REUSE + correlate on start**        |
| J   | Focused certification                     | **Yes — after A–I, not a product phase**    |

**Nothing more in v1.** Multi-strategy-group fan-out (today only `[0]`) should be in v1 orchestration if a Plan has several capabilities — otherwise “Browser + API + a11y” cannot run. That is a **bug in start-scope**, not a new product.

---

## 33. Not implemented (this document)

No orchestrator, APIs, adapters, manifests, schemas, UI, jobs, queues, callbacks, runner profiles, or scanners were created.

---

## Required lists

### 1. Packages / services to reuse

- `@apzhub/qep-test-management` (strategy, snapshots, correlateAutomation)
- `@apzhub/qep-test-execution` (customer TE)
- `@apzhub/qep-applications` (env, targets, repos, credentialRef)
- `@apzhub/platform-automation` + `@apzhub/qep-automation` (ingest matrix, lifecycle)
- `apps/web/lib/apzpen/runner-dispatch.ts` + `service.ts` `dispatchSecurityTool`
- `apps/web/lib/qep/verification-dispatch-on-change.ts` + `security-dispatch-on-change.ts`
- `apps/web/lib/qep/ci-result-ingest.ts`
- `packages/platform-services` security-assurance **read** bridge (not dispatch)
- Integration SDK / platform-runtime discovery
- `packages/platform-authorization` QEP + APZPEN permissions

### 2. Runner profiles

`qep-e2e`, `qep-api`, `qep-a11y`, `qep-perf`, `qep-unit` (unit); PEN `pen-sast`, `pen-dast`, `pen-sca`; CI via F10/F11. Not: `qep-reporting`, sonar, kali, pa11y/lighthouse/jmeter as first-class.

### 3. Dispatch mechanisms

PEN docker exec; F10/F11 GHA/webhook; F9 in-process Playwright (must not remain the Playwright production path).

### 4. Ingest mechanisms

`POST /api/v1/qep/automation/executions`, `POST /api/v1/qep/automation/ci-ingest`, PEN `ingestProviderArtefact`, evidence publish + optional `linkEvidenceToChange`.

### 5. Missing orchestration pieces

1. Thin orchestrator service (Plan strategy → destination).
2. QA docker-exec adapters (Playwright, Newman, axe, k6) cloned from PEN pattern.
3. QEP→PEN dispatch invocation (engagement/RoE/application binding).
4. Correlation: TE + dispatchId + provider execution + runner job.
5. Destination resolver (capability + target + provider config).
6. Stop in-process Playwright for live.
7. Plan start using **all** strategy groups, not `[0]`.
8. ApplicationId on automation executions.
9. Idempotency on CI ingest.

### 6. Provider / adapter boundary

Capability (product) → Integration adapter (Playwright / Newman / axe / k6 / apzpen-execution / github-actions) → engine. UI shows capability names.

### 7. Manifest set

See §19.

### 8. Capability catalogue changes (recommend, do not implement)

Add `unit_component`, `sca`. Do not add visual or mobile. Do not add Pa11y/Lighthouse/JMeter/Cypress as capabilities.

### 9. Exact v1 scope

A–J in §32, plus multi-group strategy dispatch, plus fail-closed isolation.

### 10. Explicit out of scope

Phase 8; new Execution SoR; generic workflow engine; second security runner estate; in-process Playwright as the live path; visual regression platform; mobile farm; Maestro/Appium runners; JMeter/Pa11y/Lighthouse first-class; per-scanner QEP manifests; Source permission expansion; new Vault; new observability stack; new IAM roles; AI execution/certify; SSH/`remote_host` runtime.

### 11. Genuine Owner decisions

See below. Only items repository truth cannot close.

---

## 35. Owner decisions

### D1 — How Plan SAST / DAST / SCA execute in v1

**QUESTION:** QEP Plan start cannot call APZPEN today. Bridge is read-only. F11 is SCM-triggered, not Plan-triggered. RoE/engagement is a PEN product requirement.

**OPTIONS:**

1. Orchestrator calls existing `dispatchSecurityTool` when a bound PEN engagement + approved RoE exist for that Application; otherwise fail-closed.
2. Orchestrator only fires F11/CI `workflow_dispatch` for security domains (no PEN docker from QEP).
3. v1 leaves sast/dast/sca as Plan **labels**; operator runs PEN; QEP only reads the bridge.

**RECOMMENDATION:** Option 1 for Applications that already have an engagement/RoE; Option 3 behaviour (fail-closed, not silent skip-as-pass) when they do not. Option 2 stays available as `ci_pipeline` target.

**CONSEQUENCE:** Option 1 is a real QEP→PEN write path (authz: `apzpen.test` + dual entitlement). Option 3 ships QA four adapters without security execution from Plan. Option 2 never uses PEN live docker from Plan.

### D2 — Add `unit_component` and `sca` to the Plan capability enum

**QUESTION:** Catalogue extension vs keep F10/PEN-only.

**OPTIONS:** Add both / add only unit / add only sca / add neither.

**RECOMMENDATION:** Add both. They do not require new QEP products. `unit_component` → CI/`qep-unit`; `sca` → APZPEN.

**CONSEQUENCE:** Test Plan can state “Browser + API + Accessibility + SAST + SCA + unit”. Enum + resolver only in a later implementation slice.

### D3 — Explicit infrastructure target for PEN vs capability-implied routing

**QUESTION:** 1E types are only `managed_runner | ci_pipeline | remote_host`.

**OPTIONS:** (a) Capability implies PEN for sast/dast/sca without a new target type. (b) Add `apzpen` (or similar) as a fourth target type.

**RECOMMENDATION (analysis):** (a) for v1 to avoid a 1E schema change in the first toolchain slice. Document the implication.

**OWNER DECISION (2026-08-21):** **(b)** — add explicit `apzpen`. Capability-implied routing is rejected. See [OWNER-DECISIONS](./APZ-QUALITY-EXECUTION-TOOLCHAIN-OWNER-DECISIONS.md).

**CONSEQUENCE:** (b) is clearer in UI but is a QEP Application/Plan schema extension — still not Phase 8, but larger than (a). Owner accepted that cost for auditability.

No other Owner decisions are required to accept this reconciliation. Visual/mobile deferral is settled by repository evidence.

---

## 36. Stop

```text
APZQEP:
CLOSED · ACCEPTED · FROZEN

PHASE 8:
NOT STARTED

APZ QUALITY EXECUTION TOOLCHAIN:
RECONCILIATION ACCEPTED
OWNER DECISIONS LOCKED (D1, D2, D3=apzpen)
V1 IMPLEMENTATION INVENTORY: PRODUCED
IMPLEMENTATION: NOT AUTHORISED UNTIL OWNER ACCEPTS INVENTORY
```

See [OWNER-DECISIONS](./APZ-QUALITY-EXECUTION-TOOLCHAIN-OWNER-DECISIONS.md) and [V1 IMPLEMENTATION INVENTORY](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-IMPLEMENTATION-INVENTORY.md).
