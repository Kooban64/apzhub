# APZ Quality Execution Toolchain v1 — implementation report

> **Status:** **CLOSED · ACCEPTED · FROZEN** · Owner 2026-08-21  
> **Certification record** — do not treat as an open implementation programme  
> **Inventory:** [QXT-001 → QXT-026](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-IMPLEMENTATION-INVENTORY.md)  
> **Closure:** [V1 CLOSURE](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md)  
> **Evidence:** [evidence/v1/](./evidence/v1/)  
> **Accepted debt (not cert gaps):** [ENGINEERING-DEBT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-ENGINEERING-DEBT.md)

APZQEP remains **CLOSED · ACCEPTED · FROZEN**. Customer historical authority remains existing QEP Test Execution. Infrastructure dispatch is `qep_quality_execution_dispatch` — not a third customer Execution SoR.

---

## QXT-001 → QXT-026

| ID      | Title                       | Result   | Evidence                                                                                                                                                                                                                                       |
| ------- | --------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QXT-001 | Orchestrator                | **PASS** | `packages/quality-execution/src/orchestrator/orchestrator.ts`; Plan start wired in `handleStartPlanExecution`; live fan-out `evidence/v1/fanout.json`                                                                                          |
| QXT-002 | Capability resolver         | **PASS** | `capability-resolver.test.ts` — `dast` does not imply PEN; explicit `apzpen` required                                                                                                                                                          |
| QXT-003 | Multi-group fan-out         | **PASS** | Orchestrator unit test fans out 5 groups; live Newman+k6 fan-out; `listStrategy()[0]` removed from freeze/start                                                                                                                                |
| QXT-004 | `apzpen` target             | **PASS** | Catalogue + CHECK migration `0163`; Application target type accepted                                                                                                                                                                           |
| QXT-005 | `unit_component`            | **PASS** | Catalogue + Plan strategy test; live Vitest on `qep-unit`                                                                                                                                                                                      |
| QXT-006 | `sca`                       | **PASS** | Catalogue kept distinct from SAST; resolver primary `apzpen`                                                                                                                                                                                   |
| QXT-007 | Playwright adapter          | **PASS** | Out-of-process docker exec; `page.png` + `trace.zip` + `result.json`; in-process `chromium.launch` removed from provider                                                                                                                       |
| QXT-008 | Newman adapter              | **PASS** | Live collection against Environment URL; `newman-report.json`                                                                                                                                                                                  |
| QXT-009 | axe adapter                 | **PASS** | Live axe-core in Playwright runner; 2 landmark violations on example.com (quality **fail**, dispatch **completed**)                                                                                                                            |
| QXT-010 | k6 adapter                  | **PASS** | Live `grafana/k6:2.1.0`; thresholds executed                                                                                                                                                                                                   |
| QXT-011 | APZPEN adapter              | **PASS** | Live ZAP dispatch 42s; fail-closed without RoE / `apzpen.test` / out-of-scope                                                                                                                                                                  |
| QXT-012 | GitHub/GitLab CI            | **PASS** | Plan identity in `buildPlanWorkflowDispatchInputs` / GitLab variables; no `changeEventId`-only correlation; missing CI config fail-closes (`invalid_configuration`) — not a silent PEN fallback                                                |
| QXT-013 | 026 manifests               | **PASS** | `integrations/{playwright,newman,axe,k6,apzpen-execution}/integration.yaml`; GHA/GitLab extended                                                                                                                                               |
| QXT-014 | Application binding         | **PASS** | Orchestrator rejects missing/mismatched Environment and target; PEN requires `engagementId` on `apzpen` target                                                                                                                                 |
| QXT-015 | Tenant isolation            | **PASS** | Callback guard rejects cross-tenant, cross-Application, unknown correlation, token mismatch                                                                                                                                                    |
| QXT-016 | Correlation                 | **PASS** | Plan → group → TE → dispatch → provider → evidence; live `corr_live_fanout`                                                                                                                                                                    |
| QXT-017 | Idempotency                 | **PASS** | Same start key returns the same dispatch id                                                                                                                                                                                                    |
| QXT-018 | Secrets                     | **PASS** | `assertNoRawSecretsInRecord` on target config and provenance; `credentialRef` only                                                                                                                                                             |
| QXT-019 | Version provenance          | **PASS** | Playwright `v1.62.1-jammy`; k6 `2.1.0`; Newman `6-alpine` (**accepted engineering debt**); axe-core `4.10.3`; PEN `version_unknown` (**accepted provenance debt**) — [ENGINEERING-DEBT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-ENGINEERING-DEBT.md) |
| QXT-020 | Health                      | **PASS** | Docker inspect; `RUNNER_HEALTHY=true` is not authority                                                                                                                                                                                         |
| QXT-021 | Timeouts / failure taxonomy | **PASS** | `FAILURE_CLASSES` used on reject/fail paths; RoE → `roe_rejected`; missing runner → `runner_unavailable`                                                                                                                                       |
| QXT-022 | Normalised ingest           | **PASS** | Adapter results map to dispatch status **and** separate quality result; provider-native refs retained                                                                                                                                          |
| QXT-023 | Evidence                    | **PASS** | Existing Evidence SoR wired from orchestrator (`gateway.qep.evidence.capture` + associate to Test Execution); live artefacts under `evidence/v1/`                                                                                              |
| QXT-024 | Observability               | **PASS** | Structured `quality-execution` logs with correlationId, dispatchId, capability, target, status, result                                                                                                                                         |
| QXT-025 | Migration / compatibility   | **PASS** | Additive `0163`/`0164`; original three target values remain valid; `[0]` start-path break is intentional                                                                                                                                       |
| QXT-026 | Live certification          | **PASS** | See matrix below. Live means live runners, not fixtures.                                                                                                                                                                                       |

---

## Final certification summary

```text
QXT-001 → QXT-026:
PASS

MULTI-STRATEGY FAN-OUT:
PASS

OUT-OF-PROCESS PLAYWRIGHT:
PASS

NEWMAN LIVE:
PASS

AXE LIVE:
PASS

K6 LIVE:
PASS

APZPEN LIVE:
PASS

APZPEN ROE FAIL-CLOSED:
PASS

CI PLAN CORRELATION:
PASS

TENANT ISOLATION:
PASS

APPLICATION ISOLATION:
PASS

IDEMPOTENCY:
PASS

SECRET SAFETY:
PASS

VERSION PROVENANCE:
PASS (engineering debt recorded separately)

FULL CORRELATION:
PASS

EVIDENCE ROUND TRIP:
PASS

STATUS ≠ RESULT:
PASS

THIRD EXECUTION SOR CREATED:
NO

NEW SECURITY RUNNERS CREATED:
NO

PHASE 8:
NOT REQUIRED · NOT STARTED
```

### STATUS ≠ RESULT

axe-core against `https://example.com` completed infrastructure dispatch and returned quality **fail** (landmark/region violations). Dispatch completed ≠ Passed.

### CI

Plan/Application/Execution/correlation identity is on the workflow_dispatch inputs and GitLab variables. A GitHub-hosted workflow was **not** invoked here because owner/repo/workflow/token are absent; the adapter fail-closes with `invalid_configuration`. CI is not a silent fallback from PEN.

### Version pinning note (QXT-019)

Inspected compose pins:

| Engine            | Pin                                          | Action                                                                   |
| ----------------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| Playwright        | `mcr.microsoft.com/playwright:v1.62.1-jammy` | Kept                                                                     |
| k6                | `grafana/k6:2.1.0`                           | Kept                                                                     |
| Newman            | `postman/newman:6-alpine`                    | **Accepted engineering debt** — floating tag; do not reopen v1           |
| axe-core          | `4.10.3` (npm pin at dispatch)               | Kept                                                                     |
| ZAP / PEN engines | existing PEN images                          | **Accepted engineering debt** where dispatcher reports `version_unknown` |

---

## What was not built (frozen)

Phase 8 · third customer Execution SoR · generic workflow engine · new scanner estate · Cypress/Selenium/Pa11y/Lighthouse/JMeter/Sonar/Appium/Maestro · visual regression · device farm · Vault · new observability · SSH/Terminal · AI execution/certification.

---

```text
APZ QUALITY EXECUTION TOOLCHAIN V1:
CLOSED · ACCEPTED · FROZEN

PRODUCT STATE:
OPERATIONAL LEARNING

NEXT PROGRAMME:
NONE ASSUMED

STOP.
```
