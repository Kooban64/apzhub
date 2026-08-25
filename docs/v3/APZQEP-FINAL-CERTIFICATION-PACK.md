# APZQEP Final Certification Pack

| Field              | Value                                                                                                                                                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status             | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                        |
| Date               | 2026-08-25                                                                                                                                                                                                                                            |
| Mode               | **CERTIFY ONLY COMPLETE.** No product capability implementation from this freeze. Living successor: Finite Integrity Remediation Pack RB-01 + RB-02 only.                                                                                             |
| Owner decision     | **ACCEPTED · CLOSED · FROZEN** — Release recommendation **REMEDIATION REQUIRED BEFORE RELEASE** retained. Authorised product scope remains complete and frozen. Production Ready not declared because RB-01 and RB-02 fail mandatory integrity gates. |
| Authority          | Owner instruction 2026-08-25 — **AUTHORISE APZQEP FINAL CERTIFICATION PACK — CERTIFY ONLY**; Owner acceptance 2026-08-25.                                                                                                                             |
| Living successor   | [APZQEP-INTEGRITY-REMEDIATION-PACK-RB-01-RB-02.md](./APZQEP-INTEGRITY-REMEDIATION-PACK-RB-01-RB-02.md)                                                                                                                                                |
| Checkpoint         | [APZQEP-PRODUCT-RELEASE-COMPLETION-CHECKPOINT.md](./APZQEP-PRODUCT-RELEASE-COMPLETION-CHECKPOINT.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                 |
| Delivery Standard  | [APZHUB Delivery Standard v1.0](../products/APZHUB-DELIVERY-STANDARD.md) — Production Readiness → Hardening → RC → Owner G5                                                                                                                           |
| Live Postgres item | [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md)                                                                                                                                      |
| QXT                | **CLOSED · ACCEPTED · FROZEN · UNCHANGED**                                                                                                                                                                                                            |
| Wave 5             | **NOT STARTED**                                                                                                                                                                                                                                       |

**Certify the product that was deliberately built. Do not design APZQEP while certifying it.**

---

```text
FINAL CERTIFICATION PACK:
ACCEPTED · CLOSED · FROZEN

RECOMMENDATION:
REMEDIATION REQUIRED BEFORE RELEASE

AUTHORISED PRODUCT SCOPE:
COMPLETE · FROZEN

PRODUCTION READY:
NOT DECLARED (RB-01 · RB-02)

LIVING SUCCESSOR:
INTEGRITY REMEDIATION PACK — ACCEPTED · CLOSED · FROZEN
G5 PRODUCTION READY CLOSURE — APPROVED
RELEASE: release-qe-journey-1.0 / apzqep-qe-journey-1.0
OPERATIONAL LEARNING

STOP
```

---

## 1. Owner freeze retained

| Premise                                                             | Status                                                          |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Product delivery complete within authorised denominator             | **Retained**                                                    |
| Release certification not yet complete (entering this pack)         | **Addressed — pack COMPLETE · AWAITING OWNER RELEASE DECISION** |
| Deferred inventory outside denominator                              | **Retained — not promoted**                                     |
| Production Ready not declared by checkpoint                         | **Retained**                                                    |
| No product modification to make obsolete tests pass                 | **Retained — KL-01 classified stale coverage only**             |
| Genuine current-contract failure → stop and report; do not auto-fix | **Retained — RB-01 / RB-02 reported; no remediation executed**  |

---

## 2. Pack scope executed

| Gate                            | Method                                                                         | Result class                                            |
| ------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- |
| A. Build integrity              | `pnpm --filter @apzhub/web build`                                              | **RELEASE BLOCKER**                                     |
| A. Type integrity               | `pnpm --filter @apzhub/web typecheck`                                          | **RELEASE BLOCKER**                                     |
| A. Lint (journey paths)         | ESLint `apps/web/lib/qep` + `components/qep`                                   | **PASS**                                                |
| A. Lint (baseline ingest)       | ESLint `external-reference.ts`                                                 | **KNOWN LIMITATION / RESIDUAL RISK**                    |
| B. Journey regression           | Playwright UX-01–07 (integrated + cooldown re-runs)                            | **PASS** (with classified residuals below)              |
| C. Authority-chain regression   | Vitest baseline service + persistence + API handlers + release/overview models | **PASS** (102 tests)                                    |
| D. AuthZ / tenant / fail-closed | Handler suite (401 / 403 / cross-tenant) inside Vitest batch                   | **PASS**                                                |
| E. A11y / responsive            | Covered in UX-02–07 Playwright where executed                                  | **PASS** (reuse accepted freezes where 429 interrupted) |
| F. Live Postgres                | `AB-FND-02 postgres repository` contract with `DATABASE_URL`                   | **PASS**                                                |
| G. Authority distinction audit  | UX-07 ready-posture + release model unit tests                                 | **PASS**                                                |

### Explicitly out of pack (not certification requirements)

Source accept · Environments accept · AB-07-B · AB-04-B/U · AB-03-R · AB-02.3-AI · AB-05 · QXT reopen · Wave 5 — **DEFERRED / OUT OF SCOPE**.

---

## 3. Finding inventory

### RELEASE BLOCKER

| ID    | Finding                                         | Evidence                                                                                                                                                                                                                                                                | Notes                                                                                                                                                                                                             |
| ----- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RB-01 | `@apzhub/web` production build fails TypeScript | `next build` → `marketing-route-shell.tsx:44` — `"--font-display"` not in `Properties<>`                                                                                                                                                                                | Outside APZQEP journey code. Still blocks the product build gate defined by CI (`pnpm build`). Do **not** reopen Foundation or frozen UX/AB slices to fix marketing. Do **not** implement around it in this pack. |
| RB-02 | `@apzhub/web` typecheck fails                   | `tsc --noEmit` — **24** errors including platform (`platformVersion`, `desktop-shell`), QEP Phase 4 (`assertQepHttpEnabled`), QC/source lookup, and `qep-release-model.ts` TS2459 (`ApplicationBaselineVersion` imported but not re-exported from `qep-overview-model`) | Blocks CI `pnpm typecheck`. Mixed pre-existing platform debt and increment-adjacent typing. Certify-only: do not remediate here.                                                                                  |

### PASS

| ID   | Finding                                                      | Evidence                                                                                                                                                                         |
| ---- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-01 | Authority-chain + AuthZ/tenant Vitest                        | 5 files · **102/102 PASS** — `application-baseline-service`, `application-baseline-persistence`, `qep-application-baselines` handlers, `qep-release-model`, `qep-overview-model` |
| P-02 | Live Postgres Application Baseline repository contract       | `applies the repository contract against Postgres when available` — **PASS** (executed with `.env` `DATABASE_URL`; health OK; not skipped)                                       |
| P-03 | In-memory persistence + SQL/RLS migration assertions         | Covered in persistence suite — **PASS**                                                                                                                                          |
| P-04 | Baseline package typecheck                                   | `@apzhub/qep-application-baseline` typecheck — **PASS**                                                                                                                          |
| P-05 | Journey lint (constrained adapters)                          | ESLint QEP lib/components — **PASS**                                                                                                                                             |
| P-06 | Constrained Overview                                         | UX-02 — **4/4 PASS** (this pack)                                                                                                                                                 |
| P-07 | Constrained Issues                                           | UX-05 — **4/4 PASS** (this pack)                                                                                                                                                 |
| P-08 | Constrained Release + authority distinctions                 | UX-07 — **5/5 PASS** (this pack); seeded `ready` remains gate-derived only; no Ready-to-release manufacture                                                                      |
| P-09 | Constrained Define / Test / Evidence core product assertions | UX-03/04/06 primary + responsive cases **PASS** on cooldown re-run                                                                                                               |
| P-10 | Freeze register                                              | UX-01–07 · QC-A · AB-03-I-A/B · AB-07-A · AB-04-A · AB-06-A · AB-06-B remain **CLOSED · ACCEPTED · FROZEN**                                                                      |

### KNOWN LIMITATION / RESIDUAL RISK

| ID    | Finding                                                                        | Class treatment                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KL-01 | UX-01 desktop IA asserts `qep-composition-landing` on `/workspace/qep/release` | **Stale certification coverage — not a product defect.** Reconciled against the **current frozen product contract** (UX-07 Constrained Release). That freeze deliberately replaced the old composition landing; the obsolete UX-01 probe was not revised. Snapshot shows current Release (`qep-release`, question, distinction). Do **not** modify the frozen product to satisfy the obsolete assertion. Do **not** reopen UX-07. |
| KL-02 | Sign-in **429** during dense Playwright batches                                | **Certification-environment failure — not APZQEP functional failure.** Better Auth rate limit under host coexistence interrupted some auth/a11y cases in UX-03/04/06. Reuse prior Owner-accepted slice freezes. Sequential cooldown re-runs used where practical.                                                                                                                                                                 |
| KL-03 | ESLint `no-control-regex` on baseline ingest `external-reference.ts`           | Intentional control-character rejection in frozen ingest; residual lint noise — not a journey defect.                                                                                                                                                                                                                                                                                                                             |
| KL-04 | AB-06-B residual PEN/CI/F9–F15                                                 | Unchanged residual operational risk — named on Release boundary.                                                                                                                                                                                                                                                                                                                                                                  |
| KL-05 | Newman `6-alpine` / APZPEN `version_unknown`                                   | Accepted QXT debt — QXT frozen.                                                                                                                                                                                                                                                                                                                                                                                                   |
| KL-06 | Turbopack NFT warnings during build                                            | Build noise; not classified as product defect.                                                                                                                                                                                                                                                                                                                                                                                    |

### DEFERRED / OUT OF SCOPE

| ID   | Item                                                       |
| ---- | ---------------------------------------------------------- |
| D-01 | Source named-facet accept                                  |
| D-02 | Environments named-facet accept                            |
| D-03 | AB-07-B · AB-04-B/U · AB-03-R · AB-02.3-AI · AB-05         |
| D-04 | Wave 5                                                     |
| D-05 | QXT reopen                                                 |
| D-06 | Release aggregate / Ready–Not Ready Application conclusion |

---

## 4. Live Postgres vs release gate

| Question                                                                      | Answer                                                         |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Does Delivery Standard Production Readiness require durability certification? | **Yes** — durability · migration · certification · fail-closed |
| Was the recorded OPEN item only an environment skip?                          | **Yes** — `DATABASE_URL` historically unset                    |
| Did this pack execute the live contract without reopening Foundation?         | **Yes** — Vitest postgres repository contract **PASS**         |
| Does live Postgres remain a release blocker?                                  | **No** — executed and passed in this pack                      |

Update to the living certification item: see §8.

---

## 5. Authority distinction audit (Gate G)

| Distinction                                                                                    | Result                                    |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Gate-derived `ready` ≠ Ready to release / Production-ready / certification / authority to ship | **PASS** (UX-07 seeded case + unit tests) |
| Human certification ≠ Production authorisation ≠ authority to ship                             | **PASS** (Release boundary copy + freeze) |
| Production authorisation ≠ release readiness ≠ quality conclusion                              | **PASS**                                  |
| Bound facet ≠ accepted facet ≠ complete Application                                            | **PASS** (Overview / Release cues)        |
| Absence ≠ Not Ready                                                                            | **PASS** (Release distinction line)       |
| No synthetic Ready/Not Ready Application verdict                                               | **PASS**                                  |

---

## 6. Delivery Standard mapping

| Stage                                                            | Status after this pack                                                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Assess / Finite inventory / Engineering (authorised denominator) | Closed per checkpoint freeze                                                                      |
| Production Readiness (durability)                                | Live Postgres **PASS**; fail-closed AuthZ **PASS**                                                |
| Hardening                                                        | Journey product assertions largely **PASS**; a11y/responsive **PASS** where executed              |
| Build / type CI integrity                                        | **FAIL** — RB-01 · RB-02                                                                          |
| Release Candidate                                                | Evidence pack = this document — **published for Owner**                                           |
| Production Ready (G5)                                            | **Not recommended** until RB-01 and RB-02 are remediable under a finite Owner-authorised fix pack |

---

## 7. Recommendation (exactly one)

# REMEDIATION REQUIRED BEFORE RELEASE

**Why not Production Ready — Recommend Owner Approval**

Finite certification blockers remain on the product integrity gates:

1. **RB-01** — `pnpm --filter @apzhub/web build` fails TypeScript on marketing `--font-display`.
2. **RB-02** — `pnpm --filter @apzhub/web typecheck` fails (24 errors).

Under the Delivery Standard and CI definition of integrity, Production Ready cannot be recommended while those gates fail.

**Why not Certification Incomplete**

The pack completed its gates with conclusive classifications. Live Postgres was executed. Authority-chain and Constrained Release distinctions pass. Deferred inventory was not promoted. Remaining Playwright 429 interruptions are classified environment residuals with reuse of prior accepted freezes — they do not leave the certification outcome undecidable.

**What remediation is (and is not)**

- **Is:** a finite integrity fix pack for RB-01 / RB-02 (and only those), Owner-authorised separately — certify-only does not start it.
- **Is not:** reopening QEP-UX-01–07, Foundation, AB slices, QXT, Wave 5, or deferred accepts.
- **Is not:** treating KL-01 (**stale certification coverage**) as authority to redesign Constrained Release or change the frozen product so an obsolete test passes.

---

## 8. Live Postgres certification item update

The OPEN environment limitation is **satisfied for this release gate** by execution in this pack:

| Gate                              | Prior          | This pack        |
| --------------------------------- | -------------- | ---------------- |
| Live Postgres repository contract | Skipped / OPEN | **PASS**         |
| Foundation reopen                 | Forbidden      | **Not reopened** |

Living pointer: [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md) updated to record execution result.

---

## 9. Evidence reuse register

| Artefact                                                                           | Treatment                                    |
| ---------------------------------------------------------------------------------- | -------------------------------------------- |
| Owner freezes UX-01–07 · QC-A · Intent A/B · AB-07-A · AB-04-A · AB-06-A · AB-06-B | Reused as delivery completeness              |
| `docs/v3/evidence/qep-ux-01` … `07`                                                | Reused visual freezes                        |
| Fresh UX-02 · UX-05 · UX-07 Playwright this pack                                   | Integrated regression evidence               |
| Fresh UX-03/04/06 core cases this pack                                             | Integrated regression evidence               |
| Auth/a11y cases interrupted by 429                                                 | Reuse prior accepted freezes; classify KL-02 |
| Vitest 102 authority/AuthZ/persistence                                             | Fresh pack evidence                          |
| Live Postgres contract PASS                                                        | Fresh pack evidence                          |

---

## STOP

**CERTIFY ONLY COMPLETE. DO NOT IMPLEMENT. DO NOT REMEDIATE AUTOMATICALLY. DO NOT START ANOTHER CAPABILITY SLICE.**

```text
FINAL CERTIFICATION PACK:
COMPLETE · AWAITING OWNER RELEASE DECISION

RECOMMENDATION:
REMEDIATION REQUIRED BEFORE RELEASE

RELEASE BLOCKERS:
RB-01 WEB BUILD TYPESCRIPT (MARKETING --font-display)
RB-02 WEB TYPECHECK (24 ERRORS)

LIVE POSTGRES:
EXECUTED · PASS — NO LONGER A RELEASE BLOCKER

JOURNEY / AUTHORITY / DISTINCTIONS:
PASS (WITH CLASSIFIED RESIDUALS)

DEFERRED INVENTORY:
OUT OF SCOPE — NOT PROMOTED

QXT:
CLOSED · ACCEPTED · FROZEN · UNCHANGED

WAVE 5:
NOT STARTED

NEXT (ONLY IF OWNER AUTHORISES):
FINITE INTEGRITY REMEDIATION PACK FOR RB-01 / RB-02 ONLY
THEN RE-CERTIFY THOSE GATES
THEN OWNER G5 RELEASE DECISION

STOP FOR OWNER RELEASE DECISION
```
