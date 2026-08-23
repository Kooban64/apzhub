# APZHUB V3 — Commercial Experience Implementation Authority

| Field          | Value                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status         | **AUTHORISED**                                                                                                                                               |
| Date           | 2026-08-22                                                                                                                                                   |
| Delivery       | **Wave-based programme** — not one-surface design stops                                                                                                      |
| Master list    | [APZHUB-V3-MASTER-EXECUTION-LIST.md](./APZHUB-V3-MASTER-EXECUTION-LIST.md)                                                                                   |
| Decisions      | [Owner Decisions C1–C8](./APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md)                                                                                |
| Visual grammar | Surfaces 01–02 live + Visual 01 tokens (public) + [authenticated design standard](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md) (inside the door) |
| Surfaces 01–02 | **FROZEN** — do not redesign bodies                                                                                                                          |
| Wave 1         | **ACCEPTED · CLOSED · FROZEN**                                                                                                                               |
| Wave 2         | **ACCEPTED · CLOSED · FROZEN**                                                                                                                               |
| Wave 3         | **ACCEPTED · CLOSED · FROZEN**                                                                                                                               |
| Current wave   | **WAVE 4 — REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW**                                                                                           |
| Wave 5         | **NOT STARTED**                                                                                                                                              |

Owner authorised Cursor to reconcile, design and implement the bounded commercial customer journey as **one coherent programme**. Speed without invention. Existing backend/domain capability is reused.

This document is the execution authority. It does **not** authorise redesign of authenticated APZPRD, APZQEP or APZPEN product workbenches.

---

## Product taxonomy (locked)

```text
APZHUB = Suite / Platform

APZPRD — Run the work          Pillar
APZQEP — Assure the quality    Pillar
APZPEN — Strengthen the security  Pillar

APZPRD Products:
Projects · Time · Support · Workflow · Knowledge · Analytics
```

Do not call APZPRD a Product in portfolio hierarchy. Do not call Projects/Time/Support/etc. Pillars. APZQEP and APZPEN are integrated Pillar offerings — do not invent sub-products to mimic APZPRD. Detailed functionality is **capabilities**.

---

## Visual authority

Surfaces 01 and 02 establish the live V3 visual precedent. New commercial surfaces must belong to the same SaaS family.

**Public palette:** white, off-white `#F8FAFC`, charcoal, slate, navy `#0F172A`, restrained APZ blue `#2563EB`. Semantic colours only for genuine status. No purple/green/orange/pink/gradients as Pillar identities. Restrained **P / Q / S** marks from Surface 02 remain **neutral**.

**Authenticated experience:** [APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md](./APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md). Slightly denser than marketing, still calm. Quiet labeled left rail, simple top bar, large canvas. Do not copy purple Q / teal S from the Wave 4 direction mock.

**Character:** modern, premium, calm, credible, enterprise-ready. Not an engineering console, admin dashboard, colourful, crowded, or documentation-like.

Complex backend capability must result in simple customer UX.

---

## Global public chrome

Shared V3 header/footer on included commercial routes only — do not restyle legacy `MarketingHeader` globally.

Nav: **Products · Solutions · Resources · Pricing · Company**

Right: **Sign in** + at most one contextual primary CTA. No Start Free Trial.

Footer: V3 navy; factual links only. No fake social, newsletter, uptime, logos or claims.

---

## Commercial journey (C1)

```text
Discover → Choose → Account → Organisation → Configure → Pay → Entitlements → Welcome → APZHUB
```

Existing customer: Sign In → APZHUB. Invited: `/invite/[token]`.

---

## Waves

| Wave  | Scope                                                                               | Gate                                                                                                                                                                                                                                                              |
| ----- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | Pillar pages + Marketplace/Pricing + Configuration (`/build` retired)               | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                    |
| **2** | Account/Organisation + checkout + success                                           | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                    |
| **3** | Sign in, verification, forgot/reset, invitation, BetterAuth production cutover (C8) | **ACCEPTED · CLOSED · FROZEN** — production cutover correctly deferred on staging                                                                                                                                                                                 |
| **4** | Hub Home + Product Access SoR + navigation + Organisation Admin                     | **IMPLEMENTED · NOT ACCEPTED FOR VISUAL FREEZE** — [report](./APZHUB-V3-WAVE-04-IMPLEMENTATION-REPORT.md). Shell refinement (not implemented): [authenticated-shell refinement](./APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md). Do not redesign Products. |

Do not begin the next wave automatically. Do not reopen Wave 1 to display quoted checkout prices.

---

## Wave 1 inventory

| Page          | Route                                                        | Purpose                                                                                                                                          |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| APZPRD Pillar | `/products/apzprd`                                           | Sell running everyday work through one connected Pillar                                                                                          |
| APZQEP Pillar | `/products/apzqep` (alias `/products/qep`)                   | Sell quality confidence without QEP internals                                                                                                    |
| APZPEN Pillar | `/products/apzpen` (alias `/products/pen`)                   | Sell controlled, evidence-backed security assurance                                                                                              |
| Marketplace   | `/marketplace`                                               | Help an organisation decide what it needs — real SKUs only                                                                                       |
| Pricing       | `/pricing`                                                   | Same commercial choose-story; not a giant invented price table                                                                                   |
| Configuration | `/selection` (aliases `/configure`, `/build` → `/selection`) | Confirm what is being selected; **C3** retire `/build`. Canonical is `/selection` because nested `/pricing/configure` hung the Next.js compiler. |

Frozen (do not redesign bodies): `/`, `/products`.

---

## Must not invent

Prices, trials, logos, testimonials, uptime, usage numbers, quality scores, fake projects/activity/subscriptions, fake OAuth, product capabilities, routes merely because a visual contains them, new entitlement/RBAC/payment architecture.

Generated visual content is subordinate to repository/domain truth.

---

## Implementation boundary

**May modify:** V3 public commercial surfaces (Waves 1–2, frozen); authentication family (Wave 3, frozen); authenticated Hub shell, Product Access SoR adapter, entitlement-filtered navigation, and customer Organisation Administration (Wave 4).

**Must not redesign:** Projects, Time, Support, Workflow, Knowledge, Analytics workbenches; authenticated APZQEP; authenticated APZPEN; Quality Execution Toolchain; APZPEN scanner estate; backend engines.

---

## Wave 1 repository truth (reconciled before implementation)

| Fact                          | Truth                                                                                                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Holding pages                 | `/products/apzprd\|apzqep\|apzpen` exist; pre-V3; CTA to `/build` and `/pricing`                                                                                      |
| Package prices                | All `PACKAGE_CATALOGUE.amountCents` are **null** → public CTA is **Talk to us**, never invented R amounts                                                             |
| Available self-serve packages | `pkg.apzprd.projects`, `pkg.apzqep.starter`, `pkg.apzqep.collaborator`, `pkg.apzpen.starter`, `pkg.apzpen.collaborator`                                               |
| APZPRD product SKUs           | Only **Projects** is `available`; Time/Support/Workflow/Knowledge/Analytics packages are `coming_soon`                                                                |
| Documents                     | Catalogue SKU exists — **not** a V3 Product on these surfaces                                                                                                         |
| Law                           | Out of Wave 1 commercial family                                                                                                                                       |
| Plans Individual/Business     | Catalogue amounts exist but entitle **qep only** and advertise 14-day trial — **do not** put trial CTAs on V3 public pages (C2 + Surfaces 01–02 precedent)            |
| `/build`                      | Exists; **C3 RETIRE** → `/selection` preserving package query                                                                                                         |
| `/pricing/checkout`           | PayFast create; session required; quote fails when price-book unset. **Wave 2** for pay UX. Wave 1 may link configure → Talk to us when quote cannot be authoritative |
| APZQEP product                | Version 1.1 production-ready; Phases 1–7 frozen — do not reopen                                                                                                       |
| Engines                       | Never name Plane, Kimai, Zammad, n8n, Metabase, GitHub, Playwright, Newman, axe, k6                                                                                   |

---

## Wave 1 CTAs (locked by truth)

Pillars: **Talk to us** (`/contact`) and **Choose for your organisation** (`/marketplace` with pillar filter).

Marketplace available packages: **Talk to us** when `amountCents` is null; optional **Review selection** → `/selection`.

Configuration: show selected Pillar/package in customer language; honest “pricing confirmed with us” when catalogue amounts are unset; **Talk to us**. Do not fabricate PayFast success.

---

## Wave 2 — Customer acquisition (authorised 2026-08-22)

Journey:

```text
Selection → Account → Organisation → Confirm Plan → Payment → Provisioning → Success
```

C1: organisation exists before payment. Reuse cart query + sessionStorage, onboarding API, quote, checkout create, PayFast ITN, provision status.

Canonical commercial account: `/account` (not generic `/register`).

If quote returns `pricing_unavailable`, do not send the customer to PayFast.

Wave 2 is **ACCEPTED · CLOSED · FROZEN.** Authoritative commercial pricing: catalogue `amountCents` may be null; checkout uses the quote service / published price-book overlay; UI must never manufacture pricing.

**STOP after Wave 4.** Do not start Wave 5. Do not start any Product UX programme.
