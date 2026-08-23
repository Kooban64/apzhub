# APZHUB V3 — Commercial SaaS Redesign Delivery Standard

| Field            | Value                                                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status           | **OWNER DIRECTION — AUTHORITATIVE**                                                                                                                                          |
| Date             | 2026-08-22                                                                                                                                                                   |
| APZHUB V3        | **AUTHORISED**                                                                                                                                                               |
| Current activity | **WAVE 4 — REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                                                                                                           |
| Implementation   | **SURFACE 01 FROZEN** · **SURFACE 02 FROZEN** · **WAVES 1–3 ACCEPTED · CLOSED · FROZEN** · **COMMERCIAL DOMAINS ACCEPTED · CLOSED**                                          |
| First surface    | **APZHUB Public Landing**                                                                                                                                                    |
| Visual authority | **LANDING VISUAL 01 LOCKED** · Surface 02 visual **LOCKED** · [Authenticated design standard](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md) **LOCKED for Wave 4** |
| Prior visuals    | **DISCARDED** — not Cursor authority                                                                                                                                         |

This document tells Cursor **what we are doing, why, what is frozen, how visual authority works, and how every surface is implemented, tested, accepted and frozen before the next one**.

It does **not** authorise implementation. It does **not** authorise a landing page. It does **not** create a V3 implementation inventory.

Companion analysis (not visual authority): [APZHUB-V3-FULL-SAAS-RECONCILIATION.md](./APZHUB-V3-FULL-SAAS-RECONCILIATION.md)

---

## 1. Purpose

APZHUB V3 is a deliberate redesign of the complete customer-facing APZHUB SaaS experience.

The objective is **not to rebuild the proven backend**.

The objective is to transform the existing platform into a commercially credible, simple, fast and intuitive SaaS product suite suitable for external customers.

The current frontend has become too complicated, information-dense and difficult to navigate.

V3 therefore treats the existing frontend as **implementation evidence, not visual authority**.

Existing domain models, APIs, security controls, isolation boundaries, execution infrastructure and accepted product behaviour must be preserved unless an explicit Owner decision authorises change.

---

## 2. Commercial product model

Use this vocabulary consistently.

**Suite**

`APZHUB`

**Products**

- `APZPRD` — Productivity
- `APZQEP` — Quality Engineering
- `APZPEN` — Security Assurance

**APZPRD Modules**

Projects · Time · Support · Workflow · Knowledge · Analytics

A Module is not a Product.

An underlying OSS engine/provider is neither a Product nor a Module.

Customers must never need to know which underlying technologies provide functionality.

---

## 3. V3 customer experience principle

The primary design question for every screen is:

**What is the user trying to accomplish here?**

Not:

**What information can the system display?**

V3 must progressively disclose complexity.

Advanced capability may exist without being permanently visible.

A first-time customer should never be confronted with the complete underlying domain model merely because it exists.

---

## 4. Commercial journey

V3 will be designed from the outside inward:

**Public Landing** → **Product Discovery** → **Marketplace** → **Pricing / Commercial Selection** → **Signup / Authentication** → **Organisation Creation** → **Product Activation / Entitlement** → **Product-specific Onboarding** → **Daily Product Experience** → **Organisation Administration** → **Product Expansion**

We will follow this journey deliberately.

Do not jump ahead because an existing route or component already exists.

---

## 5. Visual authority model

V3 will be designed **one logical surface at a time**.

For each surface, the Owner will provide an approved visual.

That visual becomes the visual authority for that surface.

Written instructions accompanying the visual define behaviour and interpretation.

Existing frontend implementation does **not** override the V3 visual authority.

If repository constraints conflict with a visual, report the conflict.

Do not silently redesign the visual to fit existing code.

**Discarded drafts are not authority.** Earlier V3 landing explorations helped clarify direction. They must not be given to Cursor as visual authority.

---

## 6. Design language

APZHUB V3 is an **enterprise commercial SaaS product**.

Target characteristics: **clean · neutral · professional · calm · modern · premium · spacious · fast · obvious · consistent**

The interface should feel credible for software companies, financial institutions, enterprise technology teams, professional services organisations, regulated organisations, and serious development teams.

Serious B2B SaaS with some warmth — not a colourful startup dashboard, and not playful consumer SaaS.

---

## 7. Colour direction

**Be conservative with colour.**

V3 must **not** become a colourful multi-product UI.

The base system should predominantly use:

- white
- off-white (warm or cool)
- very light grey
- charcoal
- slate
- dark navy / near-black
- restrained APZ blue

Product identity colours, where used, must be **subtle accents only** — for example a small icon treatment or a 2–3px edge. Not entire product-coloured cards.

Do **not** create large green APZQEP surfaces, purple APZPEN surfaces, or colourful APZPRD surfaces merely to distinguish Products.

Prefer: typography, icons, labels, controlled accent lines, small badges, or restrained icon treatments.

Avoid: pastel-heavy palettes, pink-heavy palettes, excessive purple, excessive gradients, neon colours, decorative colour blocks, rainbow dashboards, consumer-app styling, playful/girly styling.

Colour communicates **meaning**, not decoration.

---

## 8. UI complexity rule

**Capability depth must not equal interface complexity.**

APZHUB may have sophisticated backend behaviour while presenting a very simple interface.

Prefer: one obvious primary action, clear page purpose, strong hierarchy, contextual secondary actions, progressive disclosure, drawers/modals where appropriate, sensible defaults, guided onboarding, empty-state guidance, contextual help.

Avoid: huge menus, permanent control panels, dozens of visible filters, excessive tabs, multiple competing CTAs, unexplained technical terminology, IDs/UUIDs where names exist, dense dashboards, unnecessary cards, repeated metadata, configuration before it is required.

---

## 9. Single-product experience

A customer purchasing only APZQEP should feel that they purchased **APZQEP**.

They must not be forced through unrelated APZHUB or APZPRD complexity.

The Hub provides shared identity, Organisation, entitlement, administration and expansion capability **behind** the experience.

Similarly for APZPEN and APZPRD.

---

## 10. Multi-product experience

When an Organisation owns multiple Products:

- identity remains shared
- Organisation remains shared
- administration remains coherent
- Products become easily switchable
- only entitled Products/Modules appear

Do not duplicate accounts or Organisations by Product.

---

## 11. RBAC principle

UI composition must follow actual access.

A user may simultaneously be:

- Project Manager in Projects
- User in Time
- Supervisor in Support
- Tester in APZQEP
- Viewer in APZPEN

Do not create a single artificial APZHUB role to simplify the frontend.

The interface should **hide** irrelevant capability rather than merely disabling everything the user cannot use.

---

## 12. Backend preservation

V3 is **frontend-first but not frontend-only**.

Reuse proven backend/domain authorities wherever possible.

Do not create replacement SoRs simply because the UI is being redesigned.

Do not duplicate: identity, Organisations, Applications, Evidence, Defects, execution authorities, QEP authorities, PEN authorities, RBAC, audit, or integration infrastructure.

Where V3 needs a genuine missing commercial capability, reconcile first and request Owner decision.

---

## 13. APZQEP / Toolchain freeze

APZQEP Phases 1–7 remain: **CLOSED · ACCEPTED · FROZEN**

APZ Quality Execution Toolchain v1 remains: **CLOSED · ACCEPTED · FROZEN**

Their domain authorities and certified behaviour are not reopened.

**Their existing presentation is not V3 visual authority.**

V3 may replace customer-facing presentation while preserving accepted behaviour.

---

## 14. Performance is a product requirement

V3 must feel fast.

Existing slow behaviour must not be reproduced merely because the existing implementation works.

Every implemented V3 surface must measure relevant performance.

Investigate: server response, data fetching, serial calls, duplicate calls, permission resolution, entitlement resolution, hydration, JavaScript weight, unnecessary mounted components, route transitions, database/API latency, caching.

Do not hide performance problems with loading animations.

Record actual measurements.

---

## 15. Accessibility is a baseline

Every V3 surface must support: keyboard navigation, visible focus, semantic HTML, sensible heading hierarchy, accessible forms, appropriate labels, sufficient contrast, responsive reflow, reasonable screen-reader behaviour.

Accessibility is not a final cleanup activity.

---

## 16. One-surface delivery rule

**This is mandatory.**

V3 will not be implemented as a large frontend programme followed by testing.

Each logical surface goes through:

1. **VISUAL** — Owner-approved visual authority.
2. **RECONCILE** — Inspect repository/backend contracts required by that surface.
3. **PLAN** — State exactly what will be reused, replaced or extended.
4. **IMPLEMENT** — Implement only the authorised surface.
5. **FUNCTIONAL TEST** — Prove its actual behaviour.
6. **PERMISSION TEST** — Prove relevant roles/access boundaries.
7. **TENANT / ORGANISATION TEST** — Prove isolation where applicable.
8. **RESPONSIVE TEST** — Desktop + tablet + mobile.
9. **ACCESSIBILITY TEST** — Keyboard, focus, semantic structure and automated accessibility checks where appropriate.
10. **VISUAL TEST** — Compare implementation against visual authority.
11. **PERFORMANCE TEST** — Capture appropriate measured performance evidence.
12. **LIGHT / DARK TEST** — Only where that surface supports both themes.
13. **EVIDENCE** — Store screenshots and relevant test evidence.
14. **OWNER REVIEW** — STOP.
15. **FREEZE** — Only after Owner acceptance.
16. **NEXT SURFACE** — Only after explicit Owner authorisation.

---

## 17. No cascading implementation

Cursor must never interpret approval of one screen as authority to build the next screen.

If Landing Page 01 is authorised: build Landing Page 01.

Do not automatically build Marketplace, Pricing, Signup or Shell.

**Every surface has its own stop gate.**

---

## 18. Testing standard

Tests must prove reality rather than simply make CI green.

Where applicable use: unit/component testing, API/contract testing, Playwright browser testing, accessibility verification, responsive viewport evidence, performance measurement, tenant/isolation checks, RBAC checks.

Use the existing APZ Quality Execution Toolchain where appropriate. Do not reopen QXT v1. Do not add uncertified providers.

A successful page render is not sufficient certification.

Do not weaken tests, increase arbitrary timeouts, suppress errors or alter visual authority merely to obtain PASS.

Failures must be classified honestly.

---

## 19. Visual conformance

For each surface capture at minimum where applicable: desktop light, desktop dark, mobile light, mobile dark.

Tablet evidence should be captured where composition materially changes.

Compare: geometry, hierarchy, spacing, typography, component treatment, responsiveness, information density, navigation, primary actions.

Content may differ from a mock where repository/domain truth requires it.

**Domain truth beats fake mock data.**

**Visual design beats legacy frontend styling.**

---

## 20. No fake SaaS

Do not fabricate: customers, testimonials, usage statistics, certifications, compliance claims, integrations, pricing, uptime claims, AI capabilities, functionality, or product availability.

Marketing visuals may use clearly non-authoritative illustrative application imagery, but production commercial claims must be truthful.

---

## 21. V3 delivery order

The current intended journey is:

**V3-01 — APZHUB Public Landing**

then, subject to **separate Owner authorisation**:

Product Discovery / Product Landings → Marketplace → Pricing → Signup / Authentication → Organisation Creation → Product Activation → Authenticated SaaS Shell → Organisation Administration → Product Onboarding → Product experiences

This is a **journey sequence, not an implementation inventory**.

It may change based on what we learn.

---

## 22. Current authority and stop

| Record             | Value                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| This document      | `docs/v3/APZHUB-V3-DESIGN-AND-DELIVERY-STANDARD.md`                                              |
| APZHUB V3          | **AUTHORISED**                                                                                   |
| Current activity   | **WAVE 4 — REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                               |
| Commercial domains | **ACCEPTED · CLOSED**                                                                            |
| Wave 1             | **ACCEPTED · CLOSED · FROZEN**                                                                   |
| Wave 2             | **ACCEPTED · CLOSED · FROZEN** — do not reopen marketing pages to display quoted checkout prices |
| Wave 3             | **ACCEPTED · CLOSED · FROZEN** — production BetterAuth cutover correctly deferred on staging     |
| Wave 4             | **REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                                        |
| Wave 5             | **NOT STARTED**                                                                                  |

**STOP FOR OWNER REVIEW after Wave 4. Do not begin Wave 5. Do not start any Product UX programme.**
