# QEP-UX-07 — Constrained Release Implementation Report

| Field            | Value                                                                                                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                        |
| Date             | 2026-08-25                                                                                                                                                                                                            |
| Slice            | **QEP-UX-07 remainder — Constrained Release only**                                                                                                                                                                    |
| Authority        | Owner decision 2026-08-25 — Final acceptance after Playwright certification **5/5 PASS**. Constrained Release Authority-Chain Reassessment **ACCEPTED · CLOSED · FROZEN**. Owner Decisions 1–9 **ACCEPTED · FROZEN**. |
| Reconciliation   | [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                   |
| Reassessment     | [APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md](./APZQEP-CONSTRAINED-RELEASE-AUTHORITY-CHAIN-REASSESSMENT.md) — **ACCEPTED · CLOSED · FROZEN**                                                           |
| Evidence         | [docs/v3/evidence/qep-ux-07/](./evidence/qep-ux-07/) — none / ready / tablet / mobile — **ACCEPTED**                                                                                                                  |
| Certification    | **ACCEPTED — 5/5 Playwright PASS**                                                                                                                                                                                    |
| QXT              | **CLOSED · ACCEPTED · FROZEN · UNCHANGED**                                                                                                                                                                            |
| Wave 5           | **NOT STARTED**                                                                                                                                                                                                       |
| Living successor | [APZQEP-FINAL-CERTIFICATION-PACK.md](./APZQEP-FINAL-CERTIFICATION-PACK.md) — **COMPLETE · AWAITING OWNER RELEASE DECISION** · **REMEDIATION REQUIRED BEFORE RELEASE**                                                 |

## Owner freeze (2026-08-25)

Owner accepted Constrained Release after certification evidence review. QEP-UX-07 remainder is **CLOSED · ACCEPTED · FROZEN**.

The finite Quality Engineering customer journey is **COMPLETE**:

**Overview ✅ → Define ✅ → Test ✅ → Issues ✅ → Evidence ✅ → Release ✅**

Minimum supporting authority chain is **COMPLETE**:

**QE facts ✅ → Quality Context ✅ → Human authority ✅ → Source identity ✅ → Environment identity ✅ → Production protection ✅ → Scoped Release ✅**

**Programme distinction frozen:** the finite APZQEP Quality Engineering customer journey is complete; APZQEP as an entire evolving product is **not** declared feature-complete.

Environment-only corrections used for certification support are accepted and **do not reopen or expand QEP-UX-07**.

### Frozen Release distinctions

- **gate-derived `ready` ≠ Ready to release**
- **gate-derived `ready` ≠ Production-ready**
- **gate-derived `ready` ≠ certification**
- **gate-derived `ready` ≠ authority to ship**
- **human certification ≠ Production authorisation ≠ authority to ship**
- **Production authorisation ≠ release readiness ≠ quality conclusion**

All previously frozen distinctions remain in force.

Do not reopen this slice. Do **not** start Environments accept, Source accept, AB-07-B, AB-04-B/U, AB-03-R, AB-02.3-AI, AB-05, QXT, or Wave 5 merely because QEP-UX-07 has closed.

**Next programme decision:** product/release completion checkpoint over the delivered journey — not another capability slice.

---

## Scope delivered

Replaced only the `/workspace/qep/release` heading body. Secondary navigation preserved: **Overview · Gates · Readiness · Certification · Changes**.

The surface answers:

> **What recorded release information exists for this Application, and what quality conclusion is APZQEP actually authorised to make from it?**

Composition bands:

1. **Header** — governing question, Application context, distinction sentence
2. **What APZQEP is authorised to conclude** — overall quality position cue (accepted Intent on current version only)
3. **Recorded release information** — gate definitions and evaluations as facts
4. **Derived readiness posture** — only when a snapshot exists; gate-derived; scoped away from “Ready to release”
5. **Recorded human decisions** — certification outcomes scoped to Application + Environment + change; absence ≠ NO_GO
6. **What this does not conclude** — sharper authority-chain boundaries including source/env/Production auth/residual PEN/CI
7. **Specialist Release work** — links to Gates, Readiness, Certification, Changes

## Explicit non-deliverables (frozen OUT)

- Ready / Not Ready as Application verdict or heading identity
- Production-authorisation band, grant chip, or live grant status
- Release aggregate, quality score, completeness %, traffic light, synthetic GO
- Changes to Gates, Readiness, Certification, or Changes specialist surfaces
- New backend slices, SoRs, or QXT changes

## Implementation files

| File                                                      | Role                                              |
| --------------------------------------------------------- | ------------------------------------------------- |
| `apps/web/lib/qep/qep-release-model.ts`                   | Presentation helpers and authority boundary copy  |
| `apps/web/lib/qep/qep-release-model.test.ts`              | Unit tests — posture scoping, absence ≠ Not Ready |
| `apps/web/components/qep/qep-release-view.tsx`            | Constrained Release heading adapter               |
| `apps/web/components/qep/qep-composition-landings.tsx`    | Routes Release landing to constrained view        |
| `testing/playwright/e2e/apzqep-qep-ux-07-release.spec.ts` | E2E + a11y                                        |

## Data composed (existing APIs only)

- Baseline version + Intent authority — `resolveOverviewBaselineVersion`, overview helpers
- Gates / evaluations — `listQualityGates`, `listGateEvaluations`
- Readiness snapshot — `getReadiness`
- Certification — recent SCM changes + `/api/v1/qep/certification/by-change/{id}` filtered by Application
- Source / environment context for boundary — Baseline facets + Application setup lists

## Readiness posture scoping

When the existing snapshot posture is `ready`, the UI shows **Gate-derived posture: ready** with explicit scope copy:

> This is not Ready to release, not Production-ready, not certification, and not authority to ship.

Owner accepted the seeded `ready` certification case as proof that APZQEP can expose the recorded gate-derived posture without converting it into a release recommendation or authority-to-ship statement.

## Tests

- `pnpm exec vitest run apps/web/lib/qep/qep-release-model.test.ts` — **pass**
- Playwright: `testing/playwright/e2e/apzqep-qep-ux-07-release.spec.ts` — **5 passed · ACCEPTED** (2026-08-25)

## Certification evidence (Owner accepted)

| Capture                        | File                                     | Result                                                      |
| ------------------------------ | ---------------------------------------- | ----------------------------------------------------------- |
| Application: None (desktop)    | `01-qep-ux-07-release-none-desktop.png`  | Accepted                                                    |
| Seeded ready posture (desktop) | `02-qep-ux-07-release-ready-desktop.png` | Accepted — **Gate-derived posture: ready** scoped correctly |
| Tablet                         | `03-qep-ux-07-release-tablet.png`        | Accepted                                                    |
| Mobile                         | `04-qep-ux-07-release-mobile.png`        | Accepted                                                    |

Environment-only notes (accepted as certification support; do not reopen UX-07): restored `getPlatformDocumentVersionLookup` for Next.js compile; distinction-line contrast aligned to foreground for axe AA.

## STOP

**QEP-UX-07: CLOSED · ACCEPTED · FROZEN.**

**FINITE QUALITY ENGINEERING CUSTOMER JOURNEY: COMPLETE.**

**STOP. Next decision is product/release completion, not another capability.**

Do not start Environments accept, Source accept, AB-07-B, AB-04-B, AB-04-U, AB-03-R, AB-02.3-AI, AB-05, QXT, or Wave 5.

```text
QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
CLOSED · ACCEPTED · FROZEN
CERTIFICATION: ACCEPTED — 5/5 PLAYWRIGHT PASS

FINITE QUALITY ENGINEERING CUSTOMER JOURNEY:
COMPLETE
Overview ✅ → Define ✅ → Test ✅ → Issues ✅ → Evidence ✅ → Release ✅

AUTHORITY CHAIN:
QE FACTS ✅
QUALITY CONTEXT ✅
HUMAN AUTHORITY ✅
SOURCE IDENTITY ✅
ENVIRONMENT IDENTITY ✅
PRODUCTION PROTECTION ✅
SCOPED RELEASE ✅

ENVIRONMENTS ACCEPT / SOURCE ACCEPT / AB-07-B / AB-04-B / AB-04-U / AB-03-R / AB-02.3-AI / AB-05:
NOT AUTHORISED

QXT:
CLOSED · ACCEPTED · FROZEN · UNCHANGED

WAVE 5:
NOT STARTED

LIVING SUCCESSOR:
FINAL CERTIFICATION PACK
COMPLETE · AWAITING OWNER RELEASE DECISION
RECOMMENDATION: REMEDIATION REQUIRED BEFORE RELEASE

STOP
```
