# APZHUB V3 — Wave 4 authenticated-shell refinement

| Field               | Value                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| Date                | 2026-08-22                                                                                               |
| Status              | **REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                                                |
| Trigger             | Owner review of Wave 4 screenshots — **not accepted for visual freeze**                                  |
| Authority           | This document + [authenticated design standard](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md) |
| Wave 4 architecture | **Accepted** — entitlement, Product Access SoR, isolation, RBAC, denial, single-product bypass           |
| Wave 4 visual       | **Not accepted** — nested shells and unfinished chrome                                                   |
| Wave 5              | **NOT STARTED** — do not begin                                                                           |

```text
WAVE 1: CLOSED · ACCEPTED · FROZEN
WAVE 2: CLOSED · ACCEPTED · FROZEN
WAVE 3: CLOSED · ACCEPTED · FROZEN
WAVE 4: REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW
WAVE 5: NOT STARTED
```

Owner authorised R-01 → R-14 as **one pass**, with three clarifications (navigation presentation, deterministic Home, commercial Product Access).

Do not start Wave 5. Do not redesign Product domain behaviour. Do not change backend, entitlement, Product Access SoR, organisation isolation, or RBAC.

---

## 1. Owner verdict (recorded)

Functional architecture is encouraging: entitlement filtering, admin separation, direct-URL denial, Product entry, responsive behaviour.

The authenticated visual experience still feels like **an engineering shell exposing the architecture**, not the commercial SaaS product established for V3.

Hub Home is reasonably clean. Once inside a Product, several UI systems collide:

- Projects introduces a second navigation column, toolbar, timer strip, breadcrumbs, operational queue, portfolio filters and Enterprise Context.
- Analytics has the same nested-shell problem.
- APZQEP is the extreme case: APZHUB rail + dark QEP rail + top bar + application context + footer/status.

Collectively, persistent loading copy, sparse denial screens, empty toolbars, duplicated Organisation terminology, a global idle timer, and Next.js development indicators make the experience feel unfinished.

**The next problem is not APZQEP specifically. It is the shared authenticated composition model.** Fix the frame once so every Product inherits it. Do not redesign eight Products first.

---

## 2. New governing rule

**APZHUB owns the frame. The Product owns the workspace. Never create a frame inside a frame.**

Once authenticated, the user keeps **one** commercial shell:

- organisation context
- search
- notifications
- account
- a single navigation system

Opening Projects, Analytics, APZQEP, APZPEN, Time, Support, Workflow or Knowledge must change the **workspace**, not introduce another application shell.

This rule is now part of the [authenticated design standard](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md).

### What this does **not** mean

| Leave this                                                            | Do not treat this as a nested frame                                                   |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Product **workspace** content (boards, queues, editors, tables)       | Operational panes that are the work itself (for example Support ticket list + ticket) |
| Product **destinations** (Overview, Backlog, Engagements, Test cases) | Those destinations rendered as a second application chrome column                     |
| Complete Product functionality                                        | Flattening or deleting Product IA                                                     |

---

## 3. Target composition

```text
┌────────────────┬──────────────────────────────────────────────┐
│                │  Organisation     Search     Alerts   Account│
│  APZHUB        ├──────────────────────────────────────────────┤
│  Home          │  Projects                                    │
│                │  Overview  My Tasks  Projects  Backlog  …    │
│  WORK          ├──────────────────────────────────────────────┤
│  Projects      │                                              │
│  Time          │              PRODUCT WORKSPACE               │
│  Support       │                                              │
│  Workflow      │                                              │
│  Knowledge     │                                              │
│  Analytics     │                                              │
│                │                                              │
│  QUALITY       │                                              │
│  APZQEP        │                                              │
│                │                                              │
│  SECURITY      │                                              │
│  APZPEN        │                                              │
│  ────────────  │                                              │
│  Organisation  │                                              │
│  Help          │                                              │
│  Settings      │                                              │
└────────────────┴──────────────────────────────────────────────┘
```

**Frame (APZHUB, always):** labeled left rail + restrained top bar.

**Workspace (Product, changes):** Product heading, contextual destinations under that heading, then the working surface.

**Forbidden:** a second permanent Product rail beside the APZHUB rail; a second header family; a specialist dark application that replaces APZHUB identity; empty reserved chrome (toolbar / IDE / inspector / status) that exists because the engineering workbench can show it.

For Products with many destinations (especially APZQEP), contextual navigation stays **inside the workspace**, grouped, using the same APZHUB visual language. Density may be higher than Projects tabs. It must not become a second application.

---

## 4. Current composition (as inspected)

Outer stack is already one shared workbench:

`WorkspacePage` → `WorkbenchPage` → `DesktopShell` → `WorkbenchShellLayout`

Then Products add their own chrome **inside** that frame.

| Layer                                                 | Owner today                    | Typical width / placement                                                                       |
| ----------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------- |
| Header (`WorkbenchHeader`)                            | Shared                         | ~44px; Organisation / Search / Alerts / Account; QEP also injects Application selector + Create |
| Labeled APZHUB rail                                   | Shared                         | **220px** fixed                                                                                 |
| Context sidebar (Product IA)                          | Shared geometry, Product items | resizable **~14–34%** of remaining width (not a hard 240px; visually a second app column)       |
| Toolbar                                               | Shared                         | “No toolbar actions” on most productivity Products                                              |
| Global timer                                          | Shared / Time-gated            | idle strip above every Product when Time create/stop exists                                     |
| Product `PageShell` / `QepPageShell` / `OperatorPage` | Product presentation           | second title, eyebrow, breadcrumbs                                                              |
| Enterprise Context aside                              | Product presentation           | **288px** (`lg:w-72`)                                                                           |
| Inspector + IDE bottom + status                       | Shared                         | hidden on Hub Home only; present on Products                                                    |
| Org Admin                                             | **Separate shell**             | another 220px app outside the workbench                                                         |

**QEP special case:** `hideActivityRail` removes the APZHUB rail and paints the context sidebar navy. That was done so Wave 4 would not flatten Quality Engineering. Visually it produces “entered a different application.”

**PEN special case:** APZHUB rail stays **and** PEN context sidebar stays **and** `OperatorPage` adds another header. Three chrome bands.

**Home:** labeled rail only; context sidebar, inspector, bottom panel and status bar already hidden. Closest to the target frame.

---

## 5. Finite inventory

Fourteen items. Nothing else is in this pass.

### R-01 — One composition contract in the shared shell

**Change:** `WorkbenchShellLayout` / `DesktopShell` / `WorkbenchPage` adopt the target: APZHUB rail + top bar + workspace. Default **off**: context sidebar, empty toolbar, inspector, IDE bottom panel, status bar, QEP navy tone, `hideActivityRail`.

**Shared files:** `packages/ui/src/components/workbench-shell-layout.tsx`, `packages/workspace/src/desktop-shell.tsx`, `apps/web/components/workbench-page.tsx`.

**Does not change:** Product routes, permissions, routers, or page bodies.

---

### R-02 — Product destinations become workspace contextual navigation

**Problem:** `composeProductContextSidebar` / `composeQepContextSidebar` / `composePenContextSidebar` render as a permanent second column titled PROJECTS / APZQEP / APZPEN.

**Change:** Keep the **same destination lists and hrefs**. Render them **inside the Product workspace** using the APZHUB visual language. Presentation **varies with IA complexity** — it is not universally horizontal tabs.

- Short/simple IA (for example Projects) may use horizontal contextual navigation.
- Complex IA (APZQEP, APZPEN) may use grouped, compact, or collapsible workspace navigation.

The prohibition is against a **second application frame**, not against structured Product navigation.

**Shared:** `apps/web/lib/workbench/compose-workbench-rail.ts` plus a new shared workspace-subnav presentation in the UI package.

**Thin adapters:** none of the Product domain screens; only where a Product currently assumes a sibling sidebar exists.

**Does not change:** Overview, My Tasks, Backlog, Sprints, Roadmap, QEP test management destinations, PEN engagements, etc.

---

### R-03 — Remove empty reserved chrome

**Problem:** `enableToolbar` is on for all non-Home, non-QEP Products. Empty registry prints “No toolbar actions” / “Loading actions…”. Inspector labelled “Inspector”. Collapsed IDE bottom (Problems / Output / Terminal) remains part of the frame.

**Change:** Do not render toolbar, inspector, or bottom IDE panel unless the **workspace** has real content for them. Home already does this; extend it to every Product.

**Shared:** `workbench-page.tsx` flags; `packages/ui/src/components/toolbar/toolbar.tsx` empty state (prefer render-nothing over placeholder copy).

---

### R-04 — Timer is not a second global application strip

**Problem:** `GlobalTimeTimer` mounts for anyone with Time create/stop and shows an idle **Timer** strip on Projects, Analytics, QEP, and Home.

**Change:** Persist a running timer across Products (that is the useful behaviour). Do **not** show idle start/stop chrome outside Time. Compact running indicator belongs in the APZHUB top bar, not a full-width strip above the workspace.

**Shared:** `apps/web/components/time/global-time-timer.tsx` placement in `workbench-page.tsx`; header slot in `workbench-header.tsx`.

**Does not change:** Time recording rules, timesheet APIs, or the Time Product workspace.

---

### R-05 — One page header, not shell + Product shell

**Problem:** Workbench already shows the Product label. Product `PageShell` then adds “APZ Projects” / “QEP” eyebrow, breadcrumbs, and another `h1`. PEN `OperatorPage` does the same.

**Change:** Product pages keep **page title + optional primary action + short description** (design standard §8). Drop duplicate product eyebrow and redundant breadcrumbs when hierarchy is already in contextual nav.

**Thin adapters only:**

| Surface   | File                                                       |
| --------- | ---------------------------------------------------------- |
| Projects  | `apps/web/components/projects/projects-ui.tsx` `PageShell` |
| Analytics | `apps/web/components/analytics/analytics-ui.tsx`           |
| Time      | `apps/web/components/time/time-ui.tsx`                     |
| Support   | `apps/web/components/support/support-ui.tsx`               |
| Workflow  | `apps/web/components/workflow/workflow-ui.tsx`             |
| Knowledge | `apps/web/components/knowledge/knowledge-ui.tsx`           |
| Documents | documents UI shell if present                              |
| QEP       | `apps/web/components/qep/qep-ui.tsx` `QepPageShell`        |
| PEN       | PEN `Frame` / `OperatorPage`                               |

**Does not change:** The data or actions on those pages.

---

### R-06 — APZQEP stays inside the APZHUB frame

**Problem:** `hideActivityRail` + `sidebarTone="navy"` + QEP Application selector + Create in the global header + status “QEP Master · Connected” + QEP-specific mobile bar = a second product.

**Change:**

- Keep the APZHUB labeled rail while in QEP (APZQEP selected).
- Move QEP IA into workspace contextual navigation (R-02). Same destinations, same permissions (`compose-qep-sidebars.ts`).
- Application selector and Create belong in the **QEP workspace**, not the global top bar.
- Status bar specialist copy is not required for a commercial frame.
- Mobile uses the APZHUB drawer/nav, not a QEP-only four-tab application.

**Shared flags:** `workbench-page.tsx` (`hideActivityRail`, `sidebarTone`, `desktopMinWidth`, `contextControl`, `createMenu`, `statusBar`, `mobileNav`).

**Does not change:** QEP routers, test management, execution, defects, evidence, or Quality Execution Toolchain.

---

### R-07 — APZPEN stays inside the APZHUB frame

**Problem:** Labeled rail + PEN sidebar + `OperatorGate` (“Checking access…”) + `OperatorPage` header.

**Change:** Same as R-06 without navy. Drop nested operator chrome when already inside the workbench. Access is already gated by Product Access; do not flash a second check as a page.

**Thin adapter:** PEN `Frame` in `apzpen-pages.tsx` / operator shell wrapper.

**Does not change:** Engagements, findings, evidence, or APZPEN fail-closed behaviour.

---

### R-08 — Product context controls live in the workspace

**Problem:** QEP Application selector in the global header; Projects/Analytics “Enterprise Context” as a permanent 288px architecture panel; Support/Projects operational queues mixed with shell columns.

**Change:**

- Global header remains organisation, search, notifications, account (design standard §7).
- Product-specific selectors, filters, and context sit in the Product workspace.
- **Enterprise Context** is not removed as a capability. It must not be a third chrome column named like an internal programme. If shown in this pass, it is workspace content, not a nested frame.
- Support ticket queue / Projects operational lists remain **workspace** (Product-owned). They are not a second APZHUB rail.

**Does not change:** CONTEXT-002 composition services or Support/Projects domain behaviour.

---

### R-09 — Hub Home is orientation, not a launcher wall

Preserve:

- **1 entitled Product → bypass Home and enter that Product** (`resolveHubLandingPath`).
- **2+ entitled Products → Home**.
- Entitlement-filtered Products only.
- No invented KPIs, charts, or scores.

Refine layout (Hub surface only — `apps/web/components/hub/apzhub-hub-home.tsx`):

```text
Good afternoon, Demo
What would you like to work on?

[ 3–5 larger cards: most relevant / recent entitled Products ]

All products
[ compact remaining entitled Products — not nine equal Open tiles ]

Needs your attention
[ genuine My Work items only ]
```

Do **not** create a behavioural ranking or recommendation engine. Use existing personalisation recent-item data only if it is already available and maps deterministically to entitled Product keys. Otherwise use entitlement/catalogue order. Featured count is 3–5 when enough Products exist; fewer Products feature all of them.

Organisation Admin remains a small admin-only continuation, not a dashboard widget.

---

### R-10 — Organisation Admin uses the APZHUB frame and simpler IA

**Problem:** `OrganisationAdminShell` is a second 220px application. Nav is `Home / People / Access / Organisation / Subscription / Audit` under a heading already called Organisation. Extra routes (`roles-access`, `products`, `provisioning`, …) still exist.

**Change:**

- Organisation is a destination on the APZHUB rail. It opens an Organisation **workspace** in the same frame.
- Contextual nav: **Overview · People · Product access · Subscription · Audit**.
- Organisation details live under Overview (today’s settings), not a duplicate “Organisation” item beside “Home”.
- Remain strictly **not** Platform Admin. Do not surface provisioning machinery in customer nav.

**Shared / Org Admin presentation:** `organisation-admin-shell.tsx`, `apps/web/lib/organisation-admin/nav.ts`, workbench rail footer Organisation item.

**Does not change:** Org Admin APIs, tenant isolation, or Platform Admin.

---

### R-11 — Product Access is a person-and-product UI, not an RBAC diagram

**Problem:** Access is a list plus per-person `<select>` of role IDs. `roles-access` explains APZPRD as independent role models. Admins must understand the architecture.

**Change (presentation only):** design around the commercial administrator mental model:

**Person → Product → Access → Product-specific role**

Example:

```text
Jane Smith
Projects — Enabled — Project Manager
Time — Enabled — User
Support — Enabled — Supervisor
APZQEP — Disabled
APZPEN — Disabled
```

The administrator must not need to understand internal RBAC. Role labels come from the existing catalogue (plain language, not role IDs). Access is a visible Enabled/Disabled control per Product.

Keep Person → Product → Role on the existing write API (`PATCH` assignments). Do not invent a new SoR.

Hide `/organisation-admin/roles-access` from customer nav. Do not delete the backend.

---

### R-12 — Loading, denial, and access-check states

**Problem:** Screenshots show “Loading…”, “Checking your work…”, “Checking product access…”, “Loading your Products…”. Denial is a sparse heading.

**Change:**

- Product Access is already on the request snapshot. Do not replace the workspace with a full-page “Checking product access…” once the shell is up.
- Hub attention: quiet placeholder or previous content; not a status sentence that looks like a feature.
- Denial: design standard §19 — what this is, why it is empty, what to do next (contact Organisation Admin / go to Home). Still no fake data.

**Shared + routers:** loading labels in `*-workspace-router.tsx`, Hub Home, `WorkbenchPage` denied block. **Do not** weaken authz.

---

### R-13 — One mobile navigation system

**Problem:** Default mobile bar is Home / first Product / Organisation. QEP replaces it with Home / Work / Defects / More. Org Admin has a third bottom nav.

**Change:** One APZHUB mobile pattern (drawer or equivalent per design standard §21). Product contextual nav is in the workspace, including on small screens. Do not ship a different application chrome per Product.

---

### R-14 — Developer and runtime indicators are not product chrome

**Problem:** Floating `N` and “Compiling…” in evidence. These are **Next.js / Turbopack development overlays**, not APZHUB components.

**Change:** Treat as environment. Recapture visual evidence from a production build or with the overlay disabled. Do not build product UI to hide the compiler.

---

## 6. Shared components that may change without Product domain behaviour

| Component                             | Path                                                                               | Allowed in this pass                      |
| ------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------- |
| Workbench geometry                    | `packages/ui/src/components/workbench-shell-layout.tsx`                            | Default chrome off; keep labeled rail     |
| Desktop shell wiring                  | `packages/workspace/src/desktop-shell.tsx`                                         | Flags for toolbar / inspector / bottom    |
| Workbench page composition            | `apps/web/components/workbench-page.tsx`                                           | Stop nesting; timer/header; QEP/PEN flags |
| Header                                | `apps/web/components/shell/workbench-header.tsx`                                   | Global slot only; compact running timer   |
| Rail composition                      | `apps/web/lib/workbench/compose-workbench-rail.ts`                                 | Same items, new presentation target       |
| Product / QEP / PEN destination lists | `compose-apzprd-sidebars.ts`, `compose-qep-sidebars.ts`, `compose-pen-sidebars.ts` | Re-present; do not rewrite IA             |
| Toolbar empty                         | `packages/ui/src/components/toolbar/toolbar.tsx`                                   | Render nothing when empty                 |
| Global timer                          | `apps/web/components/time/global-time-timer.tsx`                                   | Placement/visibility only                 |
| Hub Home                              | `apps/web/components/hub/apzhub-hub-home.tsx`                                      | Featured + compact + attention            |
| Landing resolver                      | `apps/web/lib/hub/resolve-hub-landing.ts`                                          | **Preserve** 1→bypass, 2+→Home            |
| Org Admin nav + shell                 | `nav.ts`, `organisation-admin-shell.tsx`                                           | IA + frame; same APIs                     |
| Access / person views                 | `organisation-admin-access.tsx`, `organisation-admin-person.tsx`                   | Human Product Access UI                   |

---

## 7. Thin Product adapters (layout only)

These files currently emit **nested chrome**. Touch them only to stop duplicating the frame. Do not restyle Product work (boards, queues, QEP suites, PEN findings).

| Product   | Adapter                                               |
| --------- | ----------------------------------------------------- |
| Projects  | `PageShell`, `ProjectsWorkspaceFrame`                 |
| Analytics | `PageShell` / workspace frame                         |
| Time      | `PageShell`; recording bar vs header timer            |
| Support   | workspace frame chrome only — keep queue as workspace |
| Workflow  | `PageShell` / frame                                   |
| Knowledge | `PageShell` / frame                                   |
| QEP       | `QepPageShell`; header controls move into workspace   |
| PEN       | `Frame` / `OperatorPage` wrapper                      |
| Source    | remains product-internal; not a Hub destination       |
| Org Admin | shell merge into APZHUB frame                         |

---

## 8. Explicitly out of scope

Do **not** do any of the following in this pass:

- Wave 5
- Product UX programmes (Projects, Time, Support, Workflow, Knowledge, Analytics, APZQEP, APZPEN)
- Redesigning QEP test management, execution, defects, or evidence screens
- Redesigning PEN engagement/finding workflows
- Quality Execution Toolchain (frozen)
- Backend engines, connectors, billing, BetterAuth
- Product Access SoR, entitlement rules, organisation isolation, RBAC assignments
- Invented Home KPIs or dashboards
- Copying purple Q / teal S from the layout mock

---

## 9. Why this is still Wave 4

Wave 4 was the authenticated APZHUB experience: Hub Home, Product Access, navigation, Organisation Admin.

Owner accepted the **architecture** and rejected the **visual composition**.

The refinement is the shared authenticated composition model. Product interiors stay as they are. After this pass is accepted, later Product UX work starts from one frame instead of eight nested applications.

---

## 10. STOP FOR OWNER VISUAL REVIEW

R-01 → R-14 implemented as one pass. See [implementation report](./APZHUB-V3-WAVE-04-IMPLEMENTATION-REPORT.md).

APZQEP/APZPEN interiors were **not** redesigned. Visual freeze is **not** self-declared.

```text
WAVE 4: REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW
WAVE 5: NOT STARTED
```
