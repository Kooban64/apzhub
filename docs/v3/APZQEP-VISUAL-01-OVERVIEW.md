# APZQEP Visual 01 — Overview

| Field                | Value                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Status               | **AWAITING OWNER REVIEW** — first APZQEP product visual precedent                                                |
| Date                 | 2026-08-23                                                                                                       |
| Surface              | Authenticated APZQEP Overview (`/workspace/qep` composition — **not implemented from this image**)               |
| Authority type       | **APZQEP workspace visual precedent** — inherits authenticated shell language                                    |
| Implementation       | **DO NOT IMPLEMENT**                                                                                             |
| Visual file          | [visuals/05-apzqep-overview-authority.png](./visuals/05-apzqep-overview-authority.png)                           |
| Reconciliation       | [APZQEP-PRODUCT-UX-RECONCILIATION.md](./APZQEP-PRODUCT-UX-RECONCILIATION.md) — **ACCEPTED · IA LOCKED**          |
| Shell language       | [APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md) |
| Public design system | [APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md) — colour/type/spacing only      |
| Wave 4               | Composition only. This visual does **not** reopen Wave 4 and is **not** Wave 5.                                  |
| QXT                  | **CLOSED · ACCEPTED · FROZEN** — must not appear in this UI                                                      |

This image is the APZQEP equivalent of Landing Visual 01: **one approved Overview establishes the product design language**. Define, Test, Issues, Evidence and Release should later inherit this pattern. They must not be designed as thirty independent screens.

It is **layout direction**, not literal data authority, and not permission to implement.

---

```text
DO NOT IMPLEMENT
DO NOT START WAVE 5
DO NOT REDESIGN QEP WORKING SURFACES FROM THIS IMAGE YET
DO NOT INVENT COUNTS, SCORES, OR QUALITY PERCENTAGES
DO NOT EXPOSE QXT
```

---

## 1. What this visual must establish

The fundamental APZQEP workspace pattern:

```text
APZHUB owns the frame.
APZQEP owns the workspace.
Application is context.
Six headings are the mental model.
```

| Region            | Role                                                                           |
| ----------------- | ------------------------------------------------------------------------------ |
| APZHUB left rail  | Suite navigation. APZQEP is one QUALITY destination.                           |
| Global top bar    | Organisation, Search, Notifications, Account. No product filters.              |
| Workspace heading | Product name **APZQEP** + **Application** selector.                            |
| Product IA        | **Overview · Define · Test · Issues · Evidence · Release**                     |
| Overview body     | Attention, Application setup, continue work, release — from real signals only. |

### What has disappeared

- A second QEP sidebar / dark Product rail
- The current 10-section / 31-destination Master IA as customer navigation
- Quality Execution Toolchain as a tab or brand
- A giant engineering dashboard
- Applications as a permanent nav item competing with the work
- Internal Test / Verification split in the customer IA — the noun is **Test**

---

## 2. Locked customer IA (from accepted reconciliation)

**Overview · Define · Test · Issues · Evidence · Release**

**Application** is a workspace control, not a seventh tab.

**Changes** (Quality Journey, Early Check, PR Quality, Quality Graph) lives under **Release** — not on this Overview.

**Insights** (Quality Intelligence, Reports, Dashboards, AI) is overflow — not on this Overview.

**Settings** (administration, integrations, audit) is permission-gated configuration — not on this Overview.

---

## 3. Colour and type (inherited)

Authenticated APZHUB family. Do not give APZQEP a purple identity.

| Token         | Value                                                                        |
| ------------- | ---------------------------------------------------------------------------- |
| Primary       | APZ blue `#2563EB`                                                           |
| Canvas        | off-white `#F8FAFC`                                                          |
| Surface       | white `#FFFFFF`                                                              |
| Text          | navy/charcoal `#0F172A`                                                      |
| Border        | `#E2E8F0`                                                                    |
| Selected rail | dark navy `#0F172A`                                                          |
| Success       | `#16A34A`                                                                    |
| Warning       | `#F59E0B`                                                                    |
| Type          | Inter; page title ~28–32px; section ~18–20px; body 14–16px; metadata 12–13px |

One primary button per working region. White space is allowed.

---

## 4. Overview composition (maps to existing APIs)

Keep Quality Command Centre as the Overview body. Compose it; do not discard it.

| Region in the visual                            | May be populated from (existing)                       | Must not become                  |
| ----------------------------------------------- | ------------------------------------------------------ | -------------------------------- |
| Needs your attention — assigned tests           | Test-execution assigned / My Work                      | A fake work-queue KPI            |
| Needs your attention — defects ready for retest | Defects `ready_for_retest`                             | An invented defect score         |
| Needs your attention — uncovered requirements   | Enterprise coverage / uncovered                        | A quality percentage             |
| Application — repository / environments         | Application detail (repos, environments)               | A health score                   |
| Continue work — named execution progress        | Open / assigned manual execution                       | A generic activity feed          |
| Release — gate incomplete / issues              | Quality gates + readiness + issues on that Application | A traffic-light “release health” |

If an API cannot supply a signal, **omit the row**. Do not invent a count to fill the card.

No Application selected → do not pretend there is a release. Show choose/setup Application instead.

---

## 5. Conceptual items in the visual (not blindly reproduced)

The values in the PNG are **composition examples**. They are not product requirements.

| Visual element                                                           | Treatment                                                                       |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| “Good morning, Alex”                                                     | Greeting pattern. Person name is illustration.                                  |
| Acme Industries / Acme Customer Portal                                   | Illustration. Use the real organisation and selected Application.               |
| 3 tests assigned / 2 defects ready for retest / 4 requirements uncovered | Example counts. Populate only from real list APIs.                              |
| Repository / Staging / Production connected                              | Example setup completeness. Derive from Application SoR.                        |
| Checkout flow regression · 14 / 26 completed                             | Example in-progress execution. Only if a real execution exists.                 |
| Continue testing →                                                       | Pattern: resume the current manual/assigned execution.                          |
| Release 3.4 · quality gate incomplete                                    | Example change/version identifier. Do not invent a release object.              |
| Review release →                                                         | Pattern: open Release (gates / readiness / certification) for this Application. |
| View my work                                                             | Pattern: Overview → assigned work (existing My Work).                           |
| Application setup                                                        | Pattern: existing Application detail (repos, environments, targets, people).    |

Do not add charts, coverage-as-score, traffic lights, or activity that the Command Centre does not already have an authoritative source for.

---

## 6. Journeys this Overview must support

The Overview is the start of all three locked journeys — it is not a fourth product.

| Journey                      | What Overview must make obvious                                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **A — New Application**      | Choose or set up Application (repos, environments), then Define.                                                      |
| **B — Existing Application** | Selected Application + honest gaps (uncovered requirements, missing setup). No automatic code↔documentation analyser. |
| **C — New Release / Retest** | Continue current execution; defects ready for retest; current release/gate attention. Do not force onboarding again.  |

---

## 7. Stop

**DO NOT IMPLEMENT.**

**DO NOT START WAVE 5.**

**DO NOT APPLY THIS LAYOUT TO DEFINE / TEST / ISSUES / EVIDENCE / RELEASE UNTIL THIS OVERVIEW IS ACCEPTED.**

**DO NOT REOPEN THE QUALITY EXECUTION TOOLCHAIN.**

```text
APZQEP OVERVIEW VISUAL: AWAITING OWNER REVIEW
IMPLEMENTATION: NOT STARTED
```

Next Owner move: accept, amend, or reject this Overview. Acceptance makes it the APZQEP visual precedent.
