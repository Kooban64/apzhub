# APZQEP Integrity Remediation Pack — RB-01 + RB-02 ONLY

| Field                    | Value                                                                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                   | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                          |
| Date                     | 2026-08-25                                                                                                                                                                              |
| Mode                     | **FINITE INTEGRITY REMEDIATION COMPLETE.** No journey/authority/capability work.                                                                                                        |
| Authority                | Owner decision 2026-08-25 — Final Certification Pack **ACCEPTED · CLOSED · FROZEN**; **AUTHORISE FINITE INTEGRITY REMEDIATION PACK — RB-01 + RB-02 ONLY**. Owner acceptance 2026-08-25. |
| Owner decision           | **ACCEPTED · CLOSED · FROZEN** — RB-01 **CLOSED · REMEDIATED · PASS** · RB-02 **CLOSED · REMEDIATED · PASS** · Final certification blockers **NONE** · Owner G5 **APPROVED**            |
| Certification            | [APZQEP-FINAL-CERTIFICATION-PACK.md](./APZQEP-FINAL-CERTIFICATION-PACK.md) — **ACCEPTED · CLOSED · FROZEN**                                                                             |
| G5 release               | [release-qe-journey-1.0/OWNER-RELEASE-DECISION.md](../products/apzqep/release-qe-journey-1.0/OWNER-RELEASE-DECISION.md)                                                                 |
| Recommendation at freeze | **INTEGRITY REMEDIATION PASS — READY FOR OWNER G5 RELEASE DECISION** (accepted; G5 subsequently **APPROVED**)                                                                           |
| Out of scope             | Journey · authority model · UX freezes · Foundation · QXT · AB inventory · Wave 5 · deferred · KL-01 (stale coverage) · KL-02–06 unless a fix directly proves otherwise                 |

```text
FINITE INTEGRITY REMEDIATION PACK — RB-01 + RB-02 ONLY:
ACCEPTED · CLOSED · FROZEN

RB-01: CLOSED · REMEDIATED · PASS
RB-02: CLOSED · REMEDIATED · PASS
FINAL CERTIFICATION BLOCKERS: NONE

OWNER G5: APPROVED
APZQEP QE CUSTOMER JOURNEY 1.0: PRODUCTION READY

LIVING SUCCESSOR:
RELEASE PACK release-qe-journey-1.0
OPERATIONAL LEARNING

STOP
```

---

## 1. Denominator (exact gate errors)

Captured from `pnpm --filter @apzhub/web exec tsc --noEmit` / `next build` before remediation. **Only these** were authorised.

| ID      | Error locus                                                                            | Minimum correction                                                                             |
| ------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| E01     | `marketing-route-shell.tsx` — CSS custom property `--font-display`                     | Cast style object as `CSSProperties`                                                           |
| E02     | `qep-phase4-executions.ts` — missing `assertQepHttpEnabled`                            | Import existing helper from `./qep`                                                            |
| E03     | `qep-release-model.ts` — `ApplicationBaselineVersion` not exported from overview model | Import type from `@apzhub/qep-application-baseline`                                            |
| E04–E05 | `quality-context-object-lookup.ts` — switch `kind` not narrowed                        | Narrow with case-local casts to existing function param unions                                 |
| E06     | `source-context-repository-lookup.ts` — `repository` possibly undefined                | Optional chain `repository?.defaultBranch`                                                     |
| E07     | `qep-define-view.tsx` — `selectedId` null under enabled query                          | Non-null assertion inside `enabled: Boolean(selectedId)` path                                  |
| E08–E09 | `qep-issues-view.test.tsx` — severity `"high"` invalid for defects                     | Use existing SoR severity `"major"`                                                            |
| E10     | `qep-define-model.test.ts` — readonly cast                                             | Cast via `unknown`                                                                             |
| E11     | `iam-lifecycle.ts` — missing `listOrgProductSubscriptions` import                      | Import existing symbol from product-access                                                     |
| E12     | `desktop-shell.tsx` — duplicate JSX attributes                                         | Remove duplicate `railVariant` / `railSections`                                                |
| E13–E16 | platform-runtime `compatibility.platformVersion` on `{}`                               | Safe cast of `compatibility` object (registry / validate / pipeline)                           |
| E17     | `workbench-hydration.ts` — `"activity"` vs navigation levels                           | Map alias `"activity"` → `"activity-bar"` before DTO map                                       |
| E18–E19 | `qep-release-model.test.ts` — fixture drift after E03                                  | Align fixture with package `ApplicationBaselineVersion` shape (same pattern as overview tests) |

No error required architectural redesign, new capability, or frozen-boundary reopen.

---

## 2. What was not touched

- APZQEP customer journey adapters (UX-01–07 product behaviour)
- Authority model / AB programme / Foundation / QXT / Wave 5 / deferred accepts
- KL-01 stale UX-01 composition-landing coverage (left as classified residual)
- KL-02–KL-06 residuals
- Broader TypeScript debt outside the failing gate list

---

## 3. Affected-gate re-certification

| Gate                                                   | Command / suite                                                           | Result              |
| ------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------- |
| RB-02 typecheck                                        | `pnpm --filter @apzhub/web exec tsc --noEmit -p tsconfig.json`            | **PASS** (0 errors) |
| RB-01 production build                                 | `pnpm --filter @apzhub/web build` (`NODE_ENV=production`)                 | **PASS** (exit 0)   |
| Min Vitest regression (touched QEP/integrity surfaces) | release/overview/define models · issues view test · baseline API handlers | **54/54 PASS**      |
| Min product regression (authority distinctions)        | Playwright `apzqep-qep-ux-07-release.spec.ts`                             | **5/5 PASS**        |

Full Final Certification Pack was **not** repeated — no evidence it was necessary after these integrity-only fixes.

---

## 4. Residual register (unchanged unless noted)

| ID                                          | Status after remediation                       |
| ------------------------------------------- | ---------------------------------------------- |
| KL-01 stale UX-01 Release composition probe | **Unchanged** — not remediation authority      |
| KL-02 Playwright sign-in 429                | **Unchanged** — environment residual           |
| KL-03 ingest `no-control-regex`             | **Unchanged** — not in RB-01/RB-02 denominator |
| KL-04 AB-06-B PEN/CI residuals              | **Unchanged**                                  |
| KL-05 QXT accepted debt                     | **Unchanged**                                  |
| KL-06 Turbopack NFT warnings                | **Unchanged** — build still succeeded          |

---

## 5. Owner acceptance (2026-08-25)

Integrity remediation result accepted. RB-01 and RB-02 closed. Final certification blockers: **NONE**. Owner G5 Release Decision: **APPROVED**. APZQEP QE Customer Journey 1.0: **PRODUCTION READY**.

---

## STOP

```text
FINITE INTEGRITY REMEDIATION PACK — RB-01 + RB-02 ONLY:
ACCEPTED · CLOSED · FROZEN

RB-01: CLOSED · REMEDIATED · PASS
RB-02: CLOSED · REMEDIATED · PASS

OWNER G5: APPROVED
PRODUCTION READY: DECLARED (QE CUSTOMER JOURNEY 1.0)

OPERATIONAL LEARNING: ENTERED
NO FURTHER CAPABILITY IMPLEMENTATION AUTHORISED BY G5

STOP
```
