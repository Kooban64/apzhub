# APZ Quality Execution Toolchain — v1 implementation inventory

> **Status:** **CLOSED · ACCEPTED · FROZEN** · Owner 2026-08-21  
> **Kind:** Historical finite work catalogue — QXT-001 → QXT-026 **CLOSED · ACCEPTED**  
> **Closure:** [V1 CLOSURE](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md)  
> **Derived from:** [Reconciliation (ACCEPTED)](./APZ-QUALITY-EXECUTION-TOOLCHAIN-RECONCILIATION.md) · [Owner decisions (LOCKED)](./APZ-QUALITY-EXECUTION-TOOLCHAIN-OWNER-DECISIONS.md)  
> **Not:** APZQEP Phase 8 · not a QEP product redesign · not a third Execution SoR

APZQEP remains **CLOSED · ACCEPTED · FROZEN**. Do not reopen this inventory as a development programme.

---

## How to read this inventory

Each item is a bounded implementation slice. **Pass evidence** is what must be demonstrable before the item is done — not a mocked UI, not a green checkbox that skipped execution.

IDs are `QXT-nnn` (Quality eXecution Toolchain). They are **not** APZQEP phase numbers.

**Customer historical authority** remains existing QEP Test Execution. Provider jobs, dispatch records, and `qep_automation_execution` rows are infrastructure — they must not become a second customer Execution SoR.

**v1 providers locked:** Playwright · Newman · axe · k6 · APZPEN execution · GitHub Actions · GitLab CI · unit via CI / existing `qep-unit`. Everything else in the Owner lock is deferred or prohibited.

---

## Dependency sketch (not a schedule)

```text
QXT-004 apzpen target
QXT-005 unit_component
QXT-006 sca
        └─► QXT-002 resolver ◄─┐
QXT-013 026 manifests          │
QXT-014 Application binding    │
QXT-015 tenant isolation       │
QXT-018 secrets                │
        └─► QXT-001 orchestrator
                ├─ QXT-003 fan-out / parallelism
                ├─ QXT-007..010 QA adapters (Playwright, Newman, axe, k6)
                ├─ QXT-011 APZPEN adapter
                ├─ QXT-012 GitHub/GitLab CI extension
                ├─ QXT-016 correlation
                ├─ QXT-017 idempotency
                ├─ QXT-019 provenance
                ├─ QXT-020 health
                ├─ QXT-021 timeouts / failure taxonomy
                ├─ QXT-022 normalised ingest
                ├─ QXT-023 Evidence
                └─ QXT-024 observability
                        └─ QXT-025 migration
                                └─ QXT-026 live certification
```

Human verification (`manual_verification`), exploratory testing, UI/UX experience, visual regression, and mobile functional **are not inventory items**. They stay existing QEP / deferred work.

---

## Catalogue and control-plane contracts

### QXT-001 — Quality Execution Orchestrator

**PURPOSE.** Replace “create Test Execution and freeze `listStrategy()[0]`” with a thin platform orchestrator that reads the frozen Plan Strategy, fans out applicable groups, dispatches to the resolved destination, and fans in results onto **existing** QEP Test Execution / Evidence. The web application remains a control plane, not a test runner.

**EXISTING CAPABILITY REUSED.** `handleStartPlanExecution` in `apps/web/lib/api/v1/handlers/qep-phase4-executions.ts` (creates customer Test Execution, strategy freeze). QEP Test Execution SoR (`packages/qep-test-execution`). PresentedExecution composition. `qep_automation_execution` as provider-run history. APZPEN `runner-dispatch.ts`. F10/F11 change-event dispatchers as CI destination patterns — **not** as the Plan entry point.

**NEW/EXTENDED WORK.** New orchestrator (Platform Service, Foundation 027 `service.yaml` before code). Own: request validation, permission checks, destination selection via QXT-002, strategy snapshot (principle 5), fan-out/fan-in (QXT-003), dispatch records, correlation ids (QXT-016), fail-closed security (D1). Must **not** contain engine logic, scanner code, or a new customer Execution table. Playwright must not remain in-process in Next.js (principle 1).

**PASS EVIDENCE.** Starting a Plan with N applicable strategy groups creates N correlated dispatches (or explicit fail-closed records) against **one** customer Test Execution (or the existing QEP composition model — not a new SoR). `listStrategy()[0]` is gone. No `qep_toolchain_execution` / `quality_execution` / `runner_execution` customer table.

---

### QXT-002 — Capability resolver

**PURPOSE.** Authoritative mapping from Plan intent to destination. A group states **capability + surface + target + environment**. The resolver validates that combination and selects the provider/adapter. It does **not** invent a hidden `dast → PEN` convention.

**EXISTING CAPABILITY REUSED.** `VERIFICATION_CAPABILITIES`, `INFRASTRUCTURE_TARGET_TYPES`, surfaces (`web|api|repository|manual`) in `packages/qep-test-management`. Application environment + `credentialRef` in `packages/qep-applications`. Optional Application mapping. Automation provider matrix in `@apzhub/platform-automation`.

**NEW/EXTENDED WORK.** Explicit allow-matrix for v1, for example:

| Capability              | Primary target                                          | Allowed alternatives                                   |
| ----------------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| `browser_automation`    | `managed_runner` (Playwright)                           | `ci_pipeline` if Plan says so                          |
| `api_verification`      | `managed_runner` (Newman)                               | `ci_pipeline`                                          |
| `accessibility`         | `managed_runner` (axe)                                  | `ci_pipeline`                                          |
| `performance`           | `managed_runner` (k6)                                   | `ci_pipeline`                                          |
| `unit_component`        | `ci_pipeline`                                           | `managed_runner` (`qep-unit`) where appropriate        |
| `sast` / `dast` / `sca` | **`apzpen`**                                            | `ci_pipeline` **only if Plan target is `ci_pipeline`** |
| `manual_verification`   | none (orchestrator must skip — existing human workflow) | —                                                      |

Reject illegal pairs (example: `dast` + `managed_runner` on the QA estate). `remote_host` remains configuration — resolver must refuse execution, not SSH.

**PASS EVIDENCE.** Unit/contract tests: legal combinations resolve; illegal combinations fail closed with a typed reason; `ci_pipeline` is never chosen as a silent PEN fallback; `manual_verification` is never dispatched.

---

### QXT-003 — Multi-strategy-group fan-out and safe parallelism

**PURPOSE.** A Plan may contain several Strategy Groups. All applicable groups execute. Independent groups may run concurrently. Dependent groups wait. Fan-in onto the customer Test Execution.

**EXISTING CAPABILITY REUSED.** Strategy groups already exist on the Plan. Current start path only uses `listStrategy()[0]` — that behaviour is **removed**, not extended.

**NEW/EXTENDED WORK.** Orchestration model: expand groups → validate each → dispatch independent groups in parallel with bounded concurrency → join. Define what “dependency” means in v1 (default: none; groups are independent unless a later explicit dependency field is added — **do not invent a workflow engine**). Partial completion is first-class: one group fail-closed (missing RoE) must not erase other groups’ evidence.

**PASS EVIDENCE.** A Plan with Browser + API + Accessibility + Unit + SAST + SCA produces six destination attempts (or explicit fail-closed records), not one. Concurrent independent groups are observable. Serialisation is only used where a real dependency or resource limit exists.

---

### QXT-004 — Explicit `apzpen` infrastructure target type

**PURPOSE.** Execution destination is part of authoritative Plan intent. A QA lead must be able to read `dast` + `apzpen` + `QA` five years later without reverse-engineering resolver code.

**EXISTING CAPABILITY REUSED.** Three-value catalogue today: `ci_pipeline | managed_runner | remote_host` (`packages/qep-test-management`, `packages/qep-applications`, Drizzle `0153_apz_qep_test_management_sor.sql` CHECK, Application handlers, Phase 1E Playwright tests). Experience-plan forbidden aliases in `packages/qep-experience` (must **not** treat `apzpen` as a device class).

**NEW/EXTENDED WORK.** Add `apzpen` to the target enum, DB CHECK, Application target types, Plan Strategy UI/IA (capability language stays vendor-free), validation guards, and tests. Semantics:

- `managed_runner` — APZ-managed QA runner
- `ci_pipeline` — repository/CI-side execution
- `apzpen` — specialist APZ penetration/security execution estate
- `remote_host` — registered remote **configuration** only

Do not confuse with surfaces. Do not add SSH.

**PASS EVIDENCE.** Schema + types + UI accept `apzpen`. Historical rows with the three original values still load. Experience plans cannot select `apzpen` as a device. A stored Plan shows capability **and** target independently.

---

### QXT-005 — `unit_component` capability

**PURPOSE.** Plans can state unit/component verification as a first-class capability, resolved primarily to CI.

**EXISTING CAPABILITY REUSED.** Vitest / F10 CI ingest (`POST /api/v1/qep/automation/ci-ingest`, whitelist `ci|junit|allure|vitest`). Optional `qep-unit` runner profile in the quality cluster. No new unit product.

**NEW/EXTENDED WORK.** Add `unit_component` to `VERIFICATION_CAPABILITIES` and all catalogue consumers (guards, Plan wizard, docs). Resolver default: `ci_pipeline`. `managed_runner` + `qep-unit` only where that provider is bound. Do not stand up a second Vitest estate.

**PASS EVIDENCE.** Plan can include `unit_component`. Start-plan with that group dispatches CI (or documented `qep-unit`) and correlating ingest lands on the QEP Test Execution. Vendor names do not appear in Plan IA.

---

### QXT-006 — `sca` capability

**PURPOSE.** SCA is a distinct verification intent from SAST (third-party/component exposure vs application/source weaknesses). Keep the enum; do not collapse it.

**EXISTING CAPABILITY REUSED.** APZPEN SCA engines (Trivy, OSV, Grype, Syft, Gitleaks as applicable) via existing PEN dispatcher and `~/apztools/security` profiles. F11 CI security dispatch as an **explicit** `ci_pipeline` alternative. SPR-BRIDGE-001 `GET /api/v1/qep/security-assurance` as the read path into QEP — extend write/dispatch, do not replace the bridge with a new security product.

**NEW/EXTENDED WORK.** Add `sca` to the Plan catalogue. Primary target `apzpen` (D1 + D3). Fail closed without engagement + approved RoE. No Trivy/OSV/Grype/Syft/Gitleaks copies in the QA runner estate.

**PASS EVIDENCE.** Plan can include `sca` separately from `sast`. `apzpen` path requires RoE. `ci_pipeline` path only when the group target is `ci_pipeline`. QA compose profiles still do not start those scanners.

---

## Execution adapters (Foundation 026)

### QXT-007 — Playwright adapter (out of process)

**PURPOSE.** Browser automation executes on the **browser runner**, not inside Next.js. The adapter translates Plan/Environment/scope into a runner job and returns evidence.

**EXISTING CAPABILITY REUSED.** `PlaywrightAutomationProvider` contract and ingest/normalisation in `@apzhub/platform-automation`. Quality cluster `qep-e2e` profile / Playwright image. Screenshot/trace artefacts already produced by Playwright itself. Evidence SoR.

**NEW/EXTENDED WORK.** Stop `executeLive` in-process Chromium in the web app as the production path. Adapter: dispatch to managed Playwright runner, pin engine version (QXT-019), return traces/screenshots/report references, map runner status ≠ quality result. `integration.yaml` for `playwright` (QXT-013). No Cypress/Selenium.

**PASS EVIDENCE.** Starting `browser_automation` + `managed_runner` does not launch Chromium in the Next.js process. Runner job, engine version, traces/screenshots, and QEP Evidence are correlated. Killing the web process after dispatch does not abort an already-started runner job (or failure is classified as cancellation/timeout, not “test failed”).

---

### QXT-008 — Newman adapter

**PURPOSE.** API verification via Newman on the managed API runner. Collection/environment references — not pasted secrets.

**EXISTING CAPABILITY REUSED.** Newman runner profile (`qep-api`). REST/API ingest path in the automation matrix (today ingest-oriented; `rest` is not live Newman). Application `baseUrl` + `credentialRef`.

**NEW/EXTENDED WORK.** First-class `newman` provider/adapter. Dispatch collection + environment refs to the existing Newman runner. Return collection report / failed request details. Do not treat generic `rest` ingest as “we ran Newman”. `integration.yaml` for `newman`.

**PASS EVIDENCE.** `api_verification` + `managed_runner` produces a Newman job on the API runner, a collection report artefact, and normalised QEP results with request-level failure detail retained by reference. Raw tokens never stored on Plan/dispatch/Evidence.

---

### QXT-009 — axe adapter

**PURPOSE.** Accessibility verification via axe on the managed a11y runner. Pa11y/Lighthouse remain deferred.

**EXISTING CAPABILITY REUSED.** axe as a first-class automation ingest provider. `qep-a11y` runner profile. Existing a11y result shape (violations + rule ids).

**NEW/EXTENDED WORK.** Live dispatch adapter (not ingest-only). Return violations and rule references as Evidence, not a boolean. `integration.yaml` for `axe`. Do not add Pa11y/Lighthouse to v1.

**PASS EVIDENCE.** `accessibility` + `managed_runner` runs axe out of process. Evidence lists rule ids / impact. Dispatch `completed` with violations maps to a quality Result other than automatic Passed.

---

### QXT-010 — k6 adapter

**PURPOSE.** Performance verification via k6 on the managed perf runner. JMeter remains deferred.

**EXISTING CAPABILITY REUSED.** k6 ingest + F10 performance domain. `qep-perf` runner profile. Threshold/metric summary in k6 output.

**NEW/EXTENDED WORK.** Live dispatch adapter. Pin k6 version. Ingest thresholds/metrics summary into Evidence. `integration.yaml` for `k6`. No JMeter/Lighthouse performance substitute.

**PASS EVIDENCE.** `performance` + `managed_runner` runs k6 out of process. Evidence includes threshold outcomes, not only Passed/Failed. Engine version is recorded.

---

### QXT-011 — APZPEN execution adapter

**PURPOSE.** The **only** v1 security execution provider. QEP never owns ZAP/Nuclei/Semgrep/Trivy/etc. The adapter binds a Plan group to an existing PEN engagement and the existing dispatcher.

**EXISTING CAPABILITY REUSED.** `apps/web/lib/apzpen/runner-dispatch.ts` (`docker compose exec`, jobs under `~/apztools/security/jobs/`). Engagement, scope, approved RoE, pentest entitlement, `apzpen.test` AuthZ. PEN findings/artefacts. SPR-BRIDGE-001 read path into QEP assurance/evidence.

**NEW/EXTENDED WORK.** QEP→PEN **write** path that: (1) requires target `apzpen`, (2) requires bound Application→Engagement, (3) requires approved RoE covering the Environment/scope, (4) requires additive permissions (QEP execution authority is insufficient), (5) calls the **existing** dispatcher, (6) fails closed with a typed reason when any of those are missing, (7) never marks Passed on skip. `integration.yaml` for `apzpen-execution` — **not** per-scanner QEP manifests. Capability (`sast`/`dast`/`sca`) selects PEN specialist engine **inside PEN**, not a new QEP scanner catalogue.

**PASS EVIDENCE.**

- Happy path: `dast` + `apzpen` + QA env + engagement + approved RoE → PEN job → findings/artefacts → QEP Evidence/assurance. QEP user without `apzpen.test` cannot dispatch.
- Fail closed: missing RoE / missing engagement / QEP-only permission → Execution shows **not executed** and **why**; Result is not Passed.
- No ZAP/Nuclei/Semgrep processes appear in the quality compose cluster as a result of Plan start.

---

### QXT-012 — GitHub Actions / GitLab CI adapter extension

**PURPOSE.** When the Plan **explicitly** targets `ci_pipeline`, reuse CI as a destination. Do not use F10/F11 change-event correlation as the Plan execution path. Do not make CI a silent PEN fallback.

**EXISTING CAPABILITY REUSED.** `integrations/github-actions/integration.yaml`, `integrations/gitlab-ci/integration.yaml` (today largely read-only / TCMS-oriented). F10 `verification-dispatch-on-change.ts` and F11 `security-dispatch-on-change.ts` (`workflow_dispatch` / webhook; often `record_only`; keyed by `changeEventId`). `qep-github` stub. CI ingest whitelist.

**NEW/EXTENDED WORK.** Extend those adapters (Foundation 026) so a **Plan-scoped** dispatch can trigger a named workflow/pipeline with correlation payload (Plan, Strategy Group, Test Execution, Application, SCM ref). Ingest results back via existing `/ci-ingest` (or equivalent) **idempotently**. Do not correlate by `changeEventId` alone. `unit_component` primary. Security CI only when target is `ci_pipeline`. Leave F10/F11 change-driven paths intact; do not replace them with a generic workflow engine.

**PASS EVIDENCE.** Plan group with `unit_component` + `ci_pipeline` triggers a real workflow (or documented sandbox) whose callback attaches to **that** Test Execution. A security group with target `apzpen` never silently fires GHA. Duplicate workflow callbacks do not create duplicate customer executions.

---

### QXT-013 — Integration SDK manifests

**PURPOSE.** Every supported execution adapter is a Foundation 026 integration. Manifests exist **before** adapter code is treated as complete.

**EXISTING CAPABILITY REUSED.** `docs/026` schema, Integration Registry / discovery, existing `integrations/*/integration.yaml` set (including github-actions, gitlab-ci).

**NEW/EXTENDED WORK.** Add manifests: `playwright`, `newman`, `axe`, `k6`, `apzpen-execution`. Extend: `github-actions`, `gitlab-ci`. Capabilities, health, error translation, CE/self-hosted first. **Do not** add QEP manifests for ZAP, Nuclei, Semgrep, Trivy, Gitleaks, OSV, Grype, Syft, Checkov. `qep-github` stub must not be the production GitHub adapter.

**PASS EVIDENCE.** Registry discovery lists the v1 set. Contract tests fail if an orchestrator destination has no manifest. No per-scanner QEP yaml files exist for PEN-owned tools.

---

## Integrity, evidence, and operations

### QXT-014 — Application binding

**PURPOSE.** Every hop knows which Application and Environment the Plan is verifying. PEN engagement binding is per Application. CI repository identity is per Application. `baseUrl` comes from `qep_application_environment`, not from a free-typed Plan URL.

**EXISTING CAPABILITY REUSED.** `packages/qep-applications` (Application, Environment, `baseUrl`, `credentialRef`, infrastructure target). Plan already references Application. PEN engagements already bind assets/applications in the PEN domain.

**NEW/EXTENDED WORK.** Orchestrator refuses dispatch without a bound Application + Environment appropriate to the group. For `apzpen`, require the PEN engagement that covers **that** Application (not “any engagement in the tenant”). For `ci_pipeline`, require repository identity / workflow mapping on the Application. Snapshot Application/Environment identifiers onto the execution (QXT-016) without copying secrets.

**PASS EVIDENCE.** Dispatch to a different Application’s engagement or repo is rejected. Historical execution still names the Application/Environment used, even if the Application mapping later changes.

---

### QXT-015 — Tenant isolation

**PURPOSE.** No callback, runner result, or PEN artefact may attach because it merely knows an Execution id. Every hop re-validates tenant + Application + Plan + execution relationship.

**EXISTING CAPABILITY REUSED.** Tenant on QEP tables, RLS patterns (`qep_automation_execution` RLS), BetterAuth session, APZPEN tenant/engagement AuthZ.

**NEW/EXTENDED WORK.** Signed or server-issued correlation tokens for callbacks (not guessable Execution ids). Provider result ingest verifies tenant, Application, Plan, Strategy Group, and dispatch identity together. Cross-tenant replay fails closed. Superadmin is an audited tier, not a bypass of tenant checks on ingest.

**PASS EVIDENCE.** Cross-tenant callback with a valid-looking Execution id is rejected. Same-tenant but wrong Application is rejected. Tests cover both.

---

### QXT-016 — Correlation chain

**PURPOSE.** Queryable, auditable chain:

Plan → Strategy Group → QEP Test Execution → Dispatch → Runner Job → Provider Execution → Result → Evidence

**EXISTING CAPABILITY REUSED.** Correlation ids in platform APIs (Foundation 010). `qep_automation_execution.correlation_id`. `correlateAutomation` / `qep_test_execution_automation_link`. PEN job ids. F10 `changeEventId` (must **not** be the Plan chain).

**NEW/EXTENDED WORK.** One correlation identifier (plus causation) on every hop of a Plan-started run. Persist strategy snapshot (principle 5) and input provenance (principle 7): Application, Environment, Plan, group, case/suite scope, repo identity, SCM SHA/tag/ref, asset/script/collection ref — **no secrets**. Query API or documented admin query that reconstructs the chain. Later Plan/provider/Environment/target/mapping edits must not rewrite the snapshot.

**PASS EVIDENCE.** Given a Test Execution id, an operator can retrieve the full chain including strategy snapshot and SCM ref (when applicable). Editing the Plan afterwards does not mutate that snapshot.

---

### QXT-017 — Idempotency

**PURPOSE.** Duplicate callback, retry, or double-click Start must never create duplicate customer Test Executions or duplicate Evidence.

**EXISTING CAPABILITY REUSED.** Existing ingest endpoints; any current idempotency keys on automation/CI ingest (inventory must prove what exists vs what is missing).

**NEW/EXTENDED WORK.** Idempotency keys on: Plan start (per Plan revision / user intent), dispatch create, runner callback, CI callback, PEN result ingest, Evidence insert. Retries return the original records. Define behaviour of a genuine second Start (new customer execution vs reject-in-flight) — choose one, document it, test it. No “start always inserts”.

**PASS EVIDENCE.** Replay of the same callback yields one Evidence set and one customer execution. Concurrent double-start does not create two in-flight executions for the same intent (or the documented alternative is enforced).

---

### QXT-018 — Secret handling

**PURPOSE.** Plans and execution history never become a secret store.

**EXISTING CAPABILITY REUSED.** `credentialRef` + `assertNoRawSecrets` on Applications/Environments. Approved platform secret mechanisms (no new Vault).

**NEW/EXTENDED WORK.** Orchestrator and adapters pass `credentialRef` only. Dispatch records, runner job history, Test Execution, Evidence metadata, and structured logs must be scanned/tested to reject raw credentials. Newman environment files and Playwright storage state must not be persisted into QEP tables. PEN already has its own secret rules — do not duplicate secrets into QEP.

**PASS EVIDENCE.** Contract tests fail if a Plan/strategy/dispatch/Evidence payload contains password/token/cookie material. Logs for a live Newman/Playwright run do not print secrets.

---

### QXT-019 — Tool version provenance and pinning

**PURPOSE.** Reproducibility differentiator: every automated result can name provider, engine, engine version, runner profile/version, integration manifest version, execution target, started/completed time — when the runner can provide them.

**EXISTING CAPABILITY REUSED.** Docker image tags in quality/PEN compose profiles. Integration manifest `version`. Runner probe scripts. **Do not** silently retag host tools to `latest` as part of this programme.

**NEW/EXTENDED WORK.** Inventory actual image tags/pins during implementation (read-only first). Adapters persist returned engine version onto provider execution + Evidence metadata. Production engines should be pinned. If a runner cannot report a version, record `version_unknown` explicitly — do not omit the field and pretend it was known.

**PASS EVIDENCE.** A completed Playwright/Newman/axe/k6/PEN/CI run shows engine identity + version (or explicit unknown). Compose files are not wholesale-moved to floating `latest` by this programme. Implementation notes list current pins.

---

### QXT-020 — Health

**PURPOSE.** Orchestrator uses a real, bounded health check for the destination. Environment variable `RUNNER_HEALTHY=true` is not production authority.

**EXISTING CAPABILITY REUSED.** Compose healthchecks, `probe-component-runners.sh`, APZPEN dispatcher/job status, Foundation 014 platform health patterns. Administration surfaces already exist — do not build a giant health platform.

**NEW/EXTENDED WORK.** Per-destination bounded probe: QA runner reachable, PEN dispatcher/engagement usable, CI adapter reachable. Fail closed with `runner_unavailable` / `provider_failure` (QXT-021) when unhealthy. Cache/TTL so Plan start does not wait on an unbounded probe. No new Prometheus/Grafana stack.

**PASS EVIDENCE.** Stopping the Playwright runner causes `browser_automation` dispatch to fail with runner-unavailable (not Test Failed). Setting `RUNNER_HEALTHY=true` in the web env does not override an actually down runner.

---

### QXT-021 — Timeouts, cancellation, and failure taxonomy

**PURPOSE.** Distinguish product/test failure from infrastructure failure. Status ≠ result (Phase 4 invariant). Honest cancellation.

**EXISTING CAPABILITY REUSED.** QEP Test Execution result vs state. Automation execution states. PEN job lifecycle. Do not map `dispatch completed` → Passed.

**NEW/EXTENDED WORK.** Define and persist:

- dispatch timeout
- execution timeout
- provider timeout

Cancellation only where the destination can cancel safely; otherwise record `cancellation_requested_not_supported`. Typed failure classes at minimum:

`product_or_test_failure` · `runner_unavailable` · `provider_failure` · `configuration_failure` · `environment_unavailable` · `timeout` · `ingest_failure` · `security_scope_rejected`

Do not collapse these into “Test Failed”.

**PASS EVIDENCE.** Each class is producible in tests. A timed-out k6 run is `timeout`, not Failed-as-product. Missing RoE is `security_scope_rejected`. Completed dispatch with axe violations is completed + failing quality Result, not “infrastructure failed”.

---

### QXT-022 — Normalised ingest

**PURPOSE.** Provider outcomes become APZQEP records without discarding provider-native diagnostics.

**EXISTING CAPABILITY REUSED.** `POST /api/v1/qep/automation/executions`, `/ci-ingest`, provider matrix, `correlateAutomation`. PEN artefact ingest. Do not add a parallel ingest product.

**NEW/EXTENDED WORK.** Extend normalisation for Newman reports, axe violations, k6 summaries, PEN findings, CI check references — each mapped to QEP result fields **plus** a provider-native reference. Preserve Phase 4: infrastructure status is not quality Result. Fail ingest explicitly (`ingest_failure`) rather than dropping evidence.

**PASS EVIDENCE.** A Newman failure shows request/assertion detail by reference, not only `Failed`. A PEN finding remains inspectable via the existing PEN/QEP bridge, not flattened to a boolean. Ingest retry is idempotent (QXT-017).

---

### QXT-023 — Evidence

**PURPOSE.** Automated execution returns useful quality evidence. Evidence remains the **existing** APZQEP Evidence SoR.

**EXISTING CAPABILITY REUSED.** QEP Evidence package/APIs. Playwright screenshots/traces. PEN findings/artefacts. CI workflow/check references.

**NEW/EXTENDED WORK.** Map each v1 adapter’s artefacts into Evidence with provenance (QXT-019) and correlation (QXT-016). Examples locked by Owner: Playwright screenshots/traces/report; Newman collection report; axe violations/rules; k6 thresholds/metrics; PEN findings/artefacts; CI workflow/check refs. Do not fake visual regression from screenshots. Do not create `toolchain_evidence`.

**PASS EVIDENCE.** For each v1 adapter, a live (or certified fixture-backed live) run attaches Evidence the operator can open. Screenshot-only Playwright output is not labelled “visual regression passed”.

---

### QXT-024 — Observability

**PURPOSE.** Operational diagnosis: what was requested, where it was sent, whether it started, whether it completed, whether ingest succeeded, why it failed. Use **existing** platform observability.

**EXISTING CAPABILITY REUSED.** Structured logs, correlation ids (010/014), Administration Workspace patterns. No new Loki/Tempo/Prometheus programme.

**NEW/EXTENDED WORK.** Structured fields on every dispatch: tenant, Application, Plan, group, capability, target, provider, correlation id, dispatch id, runner job id. Log failure class (QXT-021). Do not log secrets. Do not add a new observability stack.

**PASS EVIDENCE.** From one correlation id, logs (or existing admin query) answer the six diagnosis questions above for a failed PEN RoE case and a failed runner-down case.

---

### QXT-025 — Migration and compatibility

**PURPOSE.** Existing Plans, Applications, executions, and 1E target values keep working. New catalogue values are additive.

**EXISTING CAPABILITY REUSED.** Current CHECK constraints and enums. Existing Test Executions with frozen first-group strategy. Experience-plan forbidden infrastructure aliases.

**NEW/EXTENDED WORK.** Additive migration: `apzpen`, `unit_component`, `sca`. Backfill none of historical executions (snapshots stay). Plans created before this programme still start — but they still only execute groups they have; they do not silently gain SCA. Document that old start behaviour (`listStrategy()[0]`) is **removed** — that is an intentional compatibility break for Plan start, with a release note. F10/F11 change dispatch unchanged. Remote host still non-executing. `qep-github` stub not promoted accidentally.

**PASS EVIDENCE.** Migration applies on a copy of current schema. Existing Application `remote_host` rows remain valid. Phase 1E tests updated, not deleted. A pre-change Plan with a single browser group still executes that group via the new orchestrator. Release note records the `[0]` removal.

---

### QXT-026 — Focused live certification

**PURPOSE.** Prove the toolchain against real destinations, not a mocked green UI. Finite, Owner-reviewable certification — not an unbounded test rewrite and not “QEP is 100% certified”.

**EXISTING CAPABILITY REUSED.** Host coexistence (`ENVIRONMENT.md`), `~/apztools` quality + security profiles, probe scripts, Playwright E2E harness, PEN live docker dispatch, existing QEP Evidence/Execution APIs.

**NEW/EXTENDED WORK.** A short live certification matrix (must all be real or explicit fail-closed):

1. Browser → Playwright runner (out of process) + traces/Evidence
2. API → Newman + report
3. Accessibility → axe + violations
4. Performance → k6 + thresholds
5. Unit → CI or `qep-unit`
6. DAST → `apzpen` + engagement + approved RoE + PEN artefacts
7. Same DAST without RoE → fail closed, not Passed
8. SCA → `apzpen` (distinct from SAST)
9. SAST → `apzpen` **or** explicit `ci_pipeline` (not silent fallback)
10. Multi-group fan-out (at least three independent groups)
11. Idempotent callback replay
12. Cross-tenant ingest rejected
13. Runner-down → `runner_unavailable`
14. Version provenance present on at least Playwright + one PEN engine

Out of certification: Cypress, visual regression, Appium/mobile farm, SSH, Phase 8, AI execution, full QEP UI certification.

**PASS EVIDENCE.** Written certification record with correlation ids, artefact locations, and fail-closed proof for item 7. Gaps labelled **not certified** — never “passed” by skip.

---

## Explicitly out of this inventory

- APZQEP Phase 8
- Third customer Execution SoR
- Generic workflow engine
- New PEN product / new scanner estate / copies of ZAP·Nuclei·Semgrep·Trivy·Gitleaks·OSV·Grype·Syft·Checkov in QA
- New CI platform, Vault, observability stack
- SSH / Terminal / `remote_host` execution
- Visual regression platform; mobile device farm
- Cypress, Selenium, Pa11y, Lighthouse, JMeter, Sonar, Appium, Maestro
- Routing human workflows (manual, exploratory, UI/UX) through the orchestrator
- Phase 7 AI as executor or certification authority
- Capability-implied PEN routing (Owner rejected)

---

## Count

26 items. Finite. Implementation **CLOSED · ACCEPTED**. Report: [V1 REPORT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-REPORT.md). Closure: [V1 CLOSURE](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md).

```text
APZ QUALITY EXECUTION TOOLCHAIN V1 IMPLEMENTATION INVENTORY:
CLOSED · ACCEPTED · FROZEN

ITEMS: QXT-001 … QXT-026
CLOSED

IMPLEMENTATION:
SEE V1 REPORT (CERTIFICATION RECORD)

PHASE 8:
NOT REQUIRED · NOT STARTED
```
