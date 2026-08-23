# APZ Quality Execution Toolchain v1 — Owner acceptance and freeze

> **Date:** 2026-08-21  
> **Owner review:** **ACCEPTED**  
> **Programme:** **CLOSED · ACCEPTED · FROZEN**  
> **Product state:** **OPERATIONAL LEARNING**  
> **Certification record:** [V1 REPORT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-V1-REPORT.md) · [evidence/v1/](./evidence/v1/)  
> **Engineering debt (not certification gaps):** [ENGINEERING-DEBT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-ENGINEERING-DEBT.md)

APZQEP remains **CLOSED · ACCEPTED · FROZEN**. Phase 8 is **NOT REQUIRED · NOT STARTED**. QXT-001 → QXT-026 are **CLOSED · ACCEPTED**. Do not reopen them to improve style or clear unrelated repository debt.

---

```text
APZ QUALITY EXECUTION TOOLCHAIN V1
OWNER ACCEPTANCE AND FREEZE

OWNER REVIEW:
ACCEPTED

APZ QUALITY EXECUTION TOOLCHAIN V1:
CLOSED · ACCEPTED · FROZEN

QXT-001 → QXT-026:
CLOSED · ACCEPTED

APZQEP:
CLOSED · ACCEPTED · FROZEN

PHASE 8:
NOT REQUIRED · NOT STARTED

PRODUCT STATE:
OPERATIONAL LEARNING

NEXT PROGRAMME:
NONE ASSUMED
```

---

## Closure record

| Item                       | Status                                       |
| -------------------------- | -------------------------------------------- |
| QXT-001 → QXT-026          | **CLOSED · ACCEPTED**                        |
| MULTI-STRATEGY FAN-OUT     | **CERTIFIED**                                |
| OUT-OF-PROCESS EXECUTION   | **CERTIFIED**                                |
| PLAYWRIGHT                 | **CERTIFIED**                                |
| NEWMAN                     | **CERTIFIED**                                |
| AXE                        | **CERTIFIED**                                |
| K6                         | **CERTIFIED**                                |
| UNIT_COMPONENT             | **CERTIFIED**                                |
| APZPEN                     | **CERTIFIED**                                |
| APZPEN FAIL-CLOSED         | **CERTIFIED**                                |
| CI PLAN CORRELATION        | **CERTIFIED**                                |
| TENANT ISOLATION           | **CERTIFIED**                                |
| APPLICATION ISOLATION      | **CERTIFIED**                                |
| IDEMPOTENCY                | **CERTIFIED**                                |
| SECRET SAFETY              | **CERTIFIED**                                |
| VERSION PROVENANCE         | **CERTIFIED WITH RECORDED ENGINEERING DEBT** |
| FULL CORRELATION           | **CERTIFIED**                                |
| EVIDENCE ROUND TRIP        | **CERTIFIED**                                |
| STATUS ≠ RESULT            | **CERTIFIED**                                |
| THIRD EXECUTION SOR        | **NOT CREATED**                              |
| NEW SECURITY RUNNER ESTATE | **NOT CREATED**                              |
| APZQEP                     | **REMAINS CLOSED**                           |
| PHASE 8                    | **NOT STARTED**                              |
| PRODUCT STATE              | **OPERATIONAL LEARNING**                     |

---

## Frozen architecture (v1 invariants)

These are product/platform invariants. Future work must not weaken them.

| Concern                                 | Frozen truth                                                               |
| --------------------------------------- | -------------------------------------------------------------------------- |
| Control plane                           | APZQEP                                                                     |
| Customer historical execution authority | Existing QEP Test Execution                                                |
| Infrastructure dispatch                 | `qep_quality_execution_dispatch`                                           |
| Third customer Execution SoR            | **NO**                                                                     |
| Orchestration                           | Thin quality execution orchestrator                                        |
| Execution                               | Out of process                                                             |
| Plan execution                          | All applicable Strategy Groups                                             |
| Security execution                      | Explicit `target = apzpen`                                                 |
| APZPEN preconditions                    | Entitlement + AuthZ + Engagement + approved RoE + scope                    |
| CI                                      | Explicit `target = ci_pipeline` only                                       |
| Evidence                                | Existing QEP Evidence SoR                                                  |
| Status / result                         | **SEPARATE**                                                               |
| Tenant isolation                        | Enforced                                                                   |
| Application isolation                   | Enforced                                                                   |
| Secrets                                 | Credential references only                                                 |
| Correlation                             | Plan → Strategy → Test Execution → Dispatch → Provider → Result → Evidence |

### Status ≠ result (certified invariant)

The axe live proof is the platform demonstration:

**Infrastructure completed does not mean quality passed.**

Preserve permanently:

- runner available ≠ test passed
- dispatch successful ≠ test passed
- provider completed ≠ test passed
- ingest successful ≠ test passed

Quality Result derives from the actual verification outcome.

### Security (certified invariant)

APZPEN execution remains **fail closed**. Missing approved RoE, required PEN authority, valid Engagement, or scope authority must never become execution pretending to occur, silent CI fallback, Passed, or successful security verification.

### Reproducibility (certified invariant)

Historical provenance must remain sufficient to reconstruct, where applicable: Application, Environment, Plan, Strategy Group, Test scope, repository, SCM identity, execution target, provider, runner, engine, engine version, timestamps, quality result, failure reason, Evidence.

---

## Certified v1 providers

**Managed QA:** Playwright · Newman · axe · k6  
**Unit / component:** Vitest / existing `qep-unit` and CI path  
**Security:** APZPEN execution provider  
**CI:** GitHub Actions · GitLab CI

Certification of these providers is **not** authority to add others automatically.

---

## Accepted engineering debt

Recorded **separately** from certification. **Do not reopen v1** solely for either item.

1. **Newman image pinning** — `postman/newman:6-alpine` is a floating tag. Future: exact tested image or immutable digest. Do not fabricate a pin.
2. **APZPEN engine version** — `version_unknown` where the existing dispatcher does not expose scanner version. Future: return actual engine/version where technically available. Do not fabricate versions.

See [ENGINEERING-DEBT](./APZ-QUALITY-EXECUTION-TOOLCHAIN-ENGINEERING-DEBT.md).

---

## Not debt / not gaps

Do not create backlog because these are absent: Phase 8, visual regression, mobile functional testing, device farm, Cypress, Selenium, Pa11y, Lighthouse, JMeter, Sonar, Appium, Maestro, generic workflow engine, new Execution SoR, second security scanner estate, new Vault, new observability platform, SSH, Terminal, AI execution, AI Certification.

They remain outside the product unless real operational use creates a business requirement.

---

## Operational learning

The combined system is now the source of the next useful information: people creating Plans, running strategies against Environments, seeing which group failed, and using Evidence.

Future work must originate from real executions, operator friction, runner/provider failures, security findings, audit requirements, reproducibility findings, performance evidence, customer/product requirements, measurable operational need, or explicit Owner-authorised expansion.

**Do not manufacture a v1.1 backlog now.**

```text
APZQEP:
COMPLETE · CLOSED · ACCEPTED · FROZEN

APZ QUALITY EXECUTION TOOLCHAIN V1:
COMPLETE · CLOSED · ACCEPTED · FROZEN

QUALITY EXECUTION TOOLCHAIN STATE:
OPERATIONAL LEARNING

NEXT PROGRAMME:
NONE ASSUMED

STOP.
```
