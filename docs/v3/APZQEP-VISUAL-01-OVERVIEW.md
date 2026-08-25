# APZQEP Visual 01 — Overview

| Field              | Value                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status             | **ACCEPTED · FROZEN** — Owner 2026-08-23 with three amendments                                                                                                |
| Date               | 2026-08-23                                                                                                                                                    |
| Product model      | [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md) — **LOCKED**                                                                                             |
| Vision recon       | [APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md](./APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md) — **ACCEPTED**                                   |
| Inventory          | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md)                                                                              |
| Baseline programme | [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md) — planned; Overview must not fake Baseline |
| Surface            | Authenticated APZQEP Overview                                                                                                                                 |
| Implementation     | **NOT AUTHORISED** — this freeze is visual precedent, not a build order                                                                                       |
| Visual file        | [visuals/05-apzqep-overview-authority.png](./visuals/05-apzqep-overview-authority.png)                                                                        |
| Prior drafts       | [PRIOR-test-management](./visuals/05-apzqep-overview-authority-PRIOR-test-management.png) — discarded                                                         |
| Shell language     | [APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md)                                              |
| QXT                | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                |
| Wave 5             | **NOT STARTED**                                                                                                                                               |

This image is the **APZQEP workspace visual precedent**. It establishes the design language for Overview · Define · Test · Issues · Evidence · Release. It does **not** authorise implementation. Do not propagate blindly.

If the PNG’s left rail appears dark, **written shell standard wins**: quiet light rail; selected item dark navy. **QUALITY = APZQEP only. SECURITY = APZPEN only.**

---

```text
DO NOT IMPLEMENT FROM THIS IMAGE
DO NOT PROPAGATE BLINDLY
DO NOT ADD UNDERSTAND / ENGINEER / LEARN TABS
DO NOT IMPLEMENT APPLICATION BASELINE / DOC INGEST / CODE↔DOCS / SOURCE ACQUISITION / PRODUCTION EXECUTION POLICY IN THIS PROGRAMME
DO NOT START WAVE 5
DO NOT EXPOSE QXT
```

---

## Owner amendments (locked)

1. **Incomplete baseline does not block work.** APZQEP may be used while the baseline is incomplete. It must distinguish **accepted / known / provisional / missing** honestly. The restriction is on representing the Application’s **overall quality position as authoritative**, not on using the platform. Visual cue: “Work is allowed · overall quality position is not yet authoritative.”

2. **Environment context must be unmistakable.** Development, Staging and Production must never be visually ambiguous. **PRODUCTION must be explicitly identifiable** (distinct label/badge — never “Staging · Production” as one success chip). This is visual/safety precedent only. Do **not** implement the recorded production execution-policy gap in this programme.

3. **Primary action is contextual Continue work**, not universal Continue testing. The destination is the user’s genuine current work. Testing is the action only when that is actually the work.

Everything else in this document is accepted.

---

## 1. What this visual establishes

```text
APZHUB owns the frame.
APZQEP owns the workspace.
Application is context.
Environment context is explicit.
Six headings are the customer mental model.
Seven lifecycle concepts live underneath — they are not tabs.
```

| Region               | Role                                                                               |
| -------------------- | ---------------------------------------------------------------------------------- |
| APZHUB left rail     | QUALITY = APZQEP only. SECURITY = APZPEN only.                                     |
| Global top bar       | Organisation, Search, Notifications, Account                                       |
| Workspace heading    | **APZQEP** + Application selector + **explicit Environment** (PRODUCTION distinct) |
| Product IA           | **Overview · Define · Test · Issues · Evidence · Release**                         |
| Application Baseline | Understand layer. Facet states honest. Work still allowed.                         |
| Needs attention      | Work that needs the human now                                                      |
| Continue work        | Contextual resume — not always testing                                             |
| Release              | Gates / readiness / certification. Change-quality under Release → Changes.         |

---

## 2. Locked product model

See [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md).

Governing principle stands: quality cannot be engineered against unknown or unaccepted intent; a proportionate, human-accepted Application Baseline is required before the **quality position** is authoritative. That does **not** freeze the rest of APZQEP.

---

## 3. Overview composition

| Region               | Populate from (when it exists)                                                                                                                                                                                                                   | Must not become                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Application Baseline | **No Baseline SoR yet.** Show only real pieces (source links, environments, quality-object presence) with honest **accepted / known / provisional / missing**. Never fake accepted intent. Never imply all five facets must be complete to work. | Wizard, score, completeness %, work lock                      |
| Environment cue      | Existing Application environments. Selected environment name must be visible. PRODUCTION uses a distinct PRODUCTION mark.                                                                                                                        | Blended “Staging · Production” success chip; execution policy |
| Needs your attention | Defect / coverage / assigned-execution APIs                                                                                                                                                                                                      | Invented KPI                                                  |
| Continue work        | Assigned/in-flight work of **any** relevant kind (execution, requirement, issue, evidence, release). Label: **Continue work**.                                                                                                                   | Universal “Continue testing”                                  |
| Release              | Gates / readiness                                                                                                                                                                                                                                | Traffic-light health; invented Release object                 |

If a signal has no API, **omit it**.

No Application selected → choose Application. Do not pretend there is a baseline, environment, or release.

---

## 4. Conceptual items in the PNG

| Visual element                              | Treatment                                                                                |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Facet states Accepted / Known / Provisional | Required vocabulary. Missing is equally valid.                                           |
| “Work is allowed · not yet authoritative”   | Required meaning when baseline is incomplete.                                            |
| STAGING selector + PRODUCTION mark          | Environment must stay named. PRODUCTION always explicit.                                 |
| Continue work →                             | Contextual. This mock’s destination happens to be a manual execution.                    |
| Attention counts / Release 3.4              | Composition examples from real APIs only.                                                |
| Intent Accepted                             | Returning-application example. **Do not claim in product until accepted-intent exists.** |

---

## 5. Colour and type

Authenticated APZHUB family. APZ blue `#2563EB`. One primary button: **Continue work**. Review baseline is secondary. PRODUCTION is identifiable without using success-green.

---

## STOP

Visual 01 is frozen. Delivery programme is amended (UX + AB). Next: Owner review — not QEP-UX-01 implementation.

```text
APZQEP VISUAL 01: ACCEPTED · FROZEN
APZQEP DELIVERY PROGRAMME: AMENDED · AWAITING OWNER REVIEW
PRODUCT IMPLEMENTATION: NOT STARTED
QEP-UX-01: NOT STARTED
```
