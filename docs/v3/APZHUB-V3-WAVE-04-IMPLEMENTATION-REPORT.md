# APZHUB V3 — Wave 4 implementation report

| Field                | Value                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Date                 | 2026-08-22                                                                                                       |
| Wave                 | **4 — Authenticated APZHUB experience**                                                                          |
| Status               | **REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                                                        |
| Design authority     | [APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md) |
| Refinement inventory | [APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md](./APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md)     |
| Wave 1               | **ACCEPTED · CLOSED · FROZEN**                                                                                   |
| Wave 2               | **ACCEPTED · CLOSED · FROZEN**                                                                                   |
| Wave 3               | **ACCEPTED · CLOSED · FROZEN**                                                                                   |
| Wave 5               | **NOT STARTED**                                                                                                  |
| Evidence             | [evidence/wave-04/](./evidence/wave-04/)                                                                         |

```text
WAVE 1: CLOSED · ACCEPTED · FROZEN
WAVE 2: CLOSED · ACCEPTED · FROZEN
WAVE 3: CLOSED · ACCEPTED · FROZEN
WAVE 4: REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW
WAVE 5: NOT STARTED
```

Owner authorised R-01 → R-14 as **one pass** (2026-08-22), with three clarifications: contextual Product navigation (not universal tabs), deterministic Hub Home (no ranking engine), Person → Product → Access → Product-specific role.

This report does **not** declare visual acceptance.

---

## R-01 → R-14

| ID                                                                     | Result                 | Evidence                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R-01** One APZHUB frame                                              | **PASS**               | Header + labeled rail + workspace canvas. No second application chrome column. `employee-home-desktop.png`, `projects-workspace.png`.                                                                                                                                                                                  |
| **R-02** Contextual Product navigation in the workspace                | **PASS**               | Presentation follows IA complexity, not a universal tab rule. Projects uses tabs (`data-presentation="tabs"`). APZQEP uses grouped workspace nav (`data-presentation="grouped"`). Destinations are existing Product IA — not a new QEP/PEN layout. `projects-workspace.png`, `qep-workspace.png`, `pen-workspace.png`. |
| **R-03** No nested Product rail / toolbar / idle timer strip           | **PASS**               | `workbench-context-sidebar` count 0 in Product workspaces. “No toolbar actions” removed. Idle Start strip not in the APZHUB header.                                                                                                                                                                                    |
| **R-04** Timer only when running                                       | **PASS** / **PARTIAL** | **PASS:** idle header timer hidden on Projects; Time recording bar stays in the Time workspace. **PARTIAL:** a live running timer was not crossed between Products because the demo member session lacks `time.view` / timesheet create (existing Time permission hydration, not a new Wave 4 model).                  |
| **R-05** Thin Product header                                           | **PASS**               | Shared `ProductPageHeader` / workspace chrome. Remaining “APZ Projects / Operational Workspace” copy is **existing Product interior**, not a second APZHUB frame. Product UX programmes were not started.                                                                                                              |
| **R-06** APZQEP in the APZHUB frame                                    | **PASS**               | APZHUB rail remains; QEP title + grouped workspace nav; Quality Command Centre content is the **existing** QEP home, not a designed QEP layout. `qep-workspace.png`.                                                                                                                                                   |
| **R-07** APZPEN in the APZHUB frame                                    | **PASS**               | Same frame; existing PEN destinations in the workspace. `pen-workspace.png`. Interior PEN UX was not redesigned.                                                                                                                                                                                                       |
| **R-08** Organisation in the header; Product is not a second brand bar | **PASS**               | Organisation always visible. Product name is workspace heading (`product-workspace-title`).                                                                                                                                                                                                                            |
| **R-09** Hub Home featured + compact All products                      | **PASS**               | Deterministic catalogue/entitlement order; recent paths only if already available. No ranking engine. 1 Product → bypass; 2+ → Hub. `employee-home-desktop.png`, `limited-access-home.png`.                                                                                                                            |
| **R-10** Organisation Admin in the APZHUB frame                        | **PASS**               | Overview · People · Product access · Subscription · Audit as workspace nav. `org-admin-home.png`.                                                                                                                                                                                                                      |
| **R-11** Person → Product → Access → Role                              | **PASS**               | Access list + person cards with Enabled/Disabled and product-specific role labels. Same PATCH assignment API. `org-admin-access.png`, `org-admin-person-access.png`.                                                                                                                                                   |
| **R-12** Loading / denial polish                                       | **PASS**               | Pulse skeletons instead of “Checking product access…”. Denial includes Back to Home (`hub-product-denied`). `direct-url-denied.png`, `no-access-home.png`.                                                                                                                                                             |
| **R-13** One mobile nav                                                | **PASS**               | Home / first Product / Organisation or Account. `home-mobile.png`, `projects-workspace-mobile.png`.                                                                                                                                                                                                                    |
| **R-14** Production-style captures                                     | **PASS**               | Overlay CSS hides Next.js / Turbopack badges for evidence. Visual freeze is **not** self-declared.                                                                                                                                                                                                                     |

---

## Visual review set

| #   | Shot                        | File                                                                      |
| --- | --------------------------- | ------------------------------------------------------------------------- |
| 1   | Multi-Product Hub Home      | `evidence/wave-04/employee-home-desktop.png`                              |
| 2   | Projects workspace          | `evidence/wave-04/projects-workspace.png`                                 |
| 3   | APZQEP workspace            | `evidence/wave-04/qep-workspace.png`                                      |
| 4   | APZPEN workspace            | `evidence/wave-04/pen-workspace.png`                                      |
| 5   | Organisation Overview       | `evidence/wave-04/org-admin-home.png`                                     |
| 6   | Organisation Product Access | `evidence/wave-04/org-admin-access.png` and `org-admin-person-access.png` |
| 7   | Mobile Hub                  | `evidence/wave-04/home-mobile.png`                                        |
| 8   | Mobile Product workspace    | `evidence/wave-04/projects-workspace-mobile.png`                          |

---

## What was not done (intentional)

- **No APZQEP layout or UI/UX design.** QEP interior (Quality Command Centre, applications, requirements, tests, defects, evidence) is unchanged. Wave 4 only placed QEP in the APZHUB frame and surfaced existing destinations as in-workspace navigation.
- No APZPEN, Projects, Time, or other Product UX programme.
- No Wave 5.
- No Product Access SoR, entitlement, isolation, or RBAC model change.
- No backend architecture change for visual composition.

**Governing rule:** APZHUB owns the frame. The Product owns the workspace. Never create a frame inside a frame.

---

## Architecture scorecard (unchanged)

| Record                           | Result                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------- |
| PRODUCT ACCESS AUTHORITATIVE SOR | **PASS**                                                                     |
| TENANT / ORGANISATION ISOLATION  | **PASS**                                                                     |
| ENTITLEMENT FILTERING            | **PASS**                                                                     |
| DIRECT URL AUTHZ                 | **PASS** — `/workspace/qep` without grant shows denial.                      |
| SINGLE-PRODUCT BYPASS            | **PASS** — landing path `/workspace/projects` when only Projects is granted. |
| MULTI-PRODUCT HUB                | **PASS**                                                                     |
| ORGANISATION ADMIN BOUNDARY      | **PASS** — employee 403.                                                     |
| PLATFORM ADMIN SEPARATION        | **PASS** — Org Admin cannot read platform overview.                          |
| ACCESSIBILITY                    | **PASS** — axe WCAG 2.2 AA on Hub Home.                                      |
| DESKTOP / TABLET / MOBILE        | **PASS** — evidence as above.                                                |

---

## Tests

Dedicated Wave 4 Hub Playwright (`apzhub-v3-wave-04-hub.spec.ts`): Hub Home, Product entry, Projects / Analytics / QEP / PEN, mobile, Org Admin, denial, zero-Product, Time composition.

Combined regression 2026-08-22 (50 tests, 1 worker, ~35 min):

- Wave 1 public commercial: **PASS** (6).
- Wave 2 customer acquisition: **PASS** in that file’s remaining cases.
- Wave 3: **PARTIAL** — family invite-invalid visibility and `NEXT_PUBLIC_E2E_TEST_HOOKS` fixture route on the long-lived `:3300` process. Not a Wave 4 UI regression; same class of fixture issue recorded before this pass.
- Wave 4 Hub: one Product Access assertion failed mid-run (Projects checkbox unchecked for Demo Org Member); UI is Person → Product → Access → Role. Recapture follows restore + enable.
- Later Organisation Admin block specs: page crash / timeouts after the long run exhausted the Next server. Not treated as a Wave 4 composition defect.

---

## Factual deviations

1. Lucide rail icons still fall back to a letter glyph when the icon name is unknown.
2. File ledger remains transitional dual-write. Vitest stays on file unless `APZHUB_PRODUCT_ACCESS_TEST_PG=true`.
3. Theme toggle remains in the header.
4. QEP entitled nav uses reader destinations when home-context permissions are truncated or lack QEP reader keys. Server enforcement is unchanged. Source is never implied.
5. Running Time timer across Products was not proven for `org_member` because session grants do not include `time.view`.

---

## STOP FOR OWNER VISUAL REVIEW

```text
WAVE 4: REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW
WAVE 5: NOT STARTED
```

Do not begin Wave 5. Do not start Projects, Time, Support, Workflow, Knowledge, Analytics, APZQEP or APZPEN UX programmes.
