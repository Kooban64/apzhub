# APZ Quality Execution Toolchain — Owner decisions and domain lock

> **Status:** **LOCKED** · programme **CLOSED · ACCEPTED · FROZEN** · 2026-08-21  
> **Closure:** [V1 CLOSURE](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-CLOSURE.md)  
> **Prerequisite:** [Reconciliation](./APZ-QUALITY-EXECUTION-TOOLCHAIN-RECONCILIATION.md) **ACCEPTED**  
> **Inventory:** [V1 implementation inventory](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-IMPLEMENTATION-INVENTORY.md) — QXT-001 → QXT-026 **CLOSED · ACCEPTED**  
> **Not:** APZQEP Phase 8

APZQEP remains **CLOSED · ACCEPTED · FROZEN**. This programme is **APZ Quality Execution Toolchain** — platform infrastructure underneath the control plane.

---

```text
APZ QUALITY EXECUTION TOOLCHAIN RECONCILIATION:
ACCEPTED

D1 SECURITY EXECUTION:
APZPEN WITH ENGAGEMENT + APPROVED ROE — APPROVED

D2 PLAN CAPABILITIES:
ADD unit_component + sca — APPROVED

D3 APZPEN TARGET:
ADD EXPLICIT apzpen TARGET TYPE — APPROVED
(Owner rejected capability-implied routing)

CONTROL PLANE:
APZQEP

CUSTOMER EXECUTION SOR:
EXISTING QEP TEST EXECUTION

THIRD EXECUTION SOR:
PROHIBITED

GENERIC WORKFLOW ENGINE:
PROHIBITED

NEW SECURITY RUNNER ESTATE:
PROHIBITED

PHASE 8:
NOT REQUIRED · NOT STARTED
```

---

## D1 — Security execution

SAST / DAST / SCA on a Test Plan resolve to **APZPEN** when a bound engagement and **approved RoE** exist for the Application.

Path: Plan Strategy → Orchestrator → APZPEN execution provider → Engagement → RoE/scope → existing dispatcher → engine → PEN findings/artefacts → existing QEP assurance/evidence path → quality chain.

QEP `execution.create` alone **must not** permit PEN execution. Additive: pentest entitlement + `apzpen.test` (or manage) + engagement + scope + RoE.

**Absent conditions: FAIL CLOSED.** Do not skip, mark Passed, or pretend verification occurred. Plan/Execution must show **that** it could not execute and **why**.

`ci_pipeline` remains allowed only when the Plan **explicitly** chooses it. CI is not a silent PEN fallback.

No second copies of ZAP, Nuclei, Semgrep, Trivy, Gitleaks, OSV, Grype, Syft, Checkov in the QEP QA runner estate.

## D2 — Capability catalogue

Add **`unit_component`** and **`sca`**. Vocabulary:

`browser_automation` · `api_verification` · `accessibility` · `unit_component` · `sast` · `dast` · `sca` · `performance` · `manual_verification`

Capability language only — no vendor names in Test Plan IA.

- **unit_component** primary: `ci_pipeline` (reuse Vitest/CI). `qep-unit` may remain a supported provider; do not duplicate CI unnecessarily.
- **sca** primary: `apzpen`. Distinct from SAST (code weaknesses vs third-party/component exposure). Do not collapse the enum.

## D3 — Explicit `apzpen` target

Fourth infrastructure target: **`apzpen`**.

Keep: `managed_runner` · `ci_pipeline` · `remote_host`.  
Do **not** use capability-implied PEN routing.

Surfaces stay: `web` · `api` · `repository` · `manual`.  
Targets stay a different taxonomy.

`remote_host`: **configuration only**. No SSH, Terminal, shell, or arbitrary command execution.

## Quality standard

Enterprise-grade, reproducible, auditable execution. Not fewest files, not a mocked demo. Prefer correct semantics and evidence integrity.

## Execution principles (locked)

1. Out-of-process engines. Playwright live must leave Next.js.
2. All strategy groups execute (no `listStrategy()[0]`).
3. Parallelism where independent. Fan-out / fan-in.
4. Customer SoR remains QEP Test Execution. No `qep_toolchain_execution`.
5. Strategy snapshot is historical truth.
6. Tool version provenance (provider, engine, version, runner, manifest, target, times).
7. Input provenance without secrets.
8. Evidence-first (not pass/fail only). Existing Evidence SoR.
9. Normalise without information loss; retain provider-native diagnostics by reference.
10. Status ≠ result. Dispatch completed ≠ Passed.
11. Failure taxonomy (test vs runner vs config vs timeout vs ingest vs RoE).
12. Idempotent dispatch and ingest.
13. Full correlation chain, queryable.
14. Tenant + Application isolation on every hop.
15. `credentialRef` only — no raw secrets in Plan/strategy/dispatch/TE/evidence/logs.
16. Foundation 026 manifests: playwright, newman, axe, k6, apzpen-execution; extend github-actions, gitlab-ci. No per-scanner QEP manifests.
17. Pin engine versions; do not silently retag host tools.
18. Real health — not `RUNNER_HEALTHY=true` as production authority.
19. Timeouts and honest cancellation.
20. Existing observability + structured correlation. No new stack.

## v1 providers (locked)

QA: Playwright, Newman, axe, k6.  
Security: APZPEN execution provider.  
CI: GitHub Actions, GitLab CI.  
Unit: CI / existing qep-unit.

Deferred: Cypress, Selenium, Pa11y, Lighthouse, JMeter, Sonar, Appium, Maestro, visual comparison, device farm, visual regression, mobile functional.

Human workflows (manual, exploratory, UI/UX) and Phase 7 AI do **not** go through this orchestrator. AI does not execute, silently rewrite strategy, or certify.

## Programme boundary

The toolchain **v1 programme is closed**. Do **not** start Phase 8, another test-management product, a generic workflow engine, a new Execution SoR, a new PEN product, a new scanner estate, a new CI platform, a new Vault, a new observability platform, a mobile farm, a visual testing platform, SSH, Terminal, or a manufactured v1.1 backlog. Future work originates from operational learning or explicit Owner authorisation.
