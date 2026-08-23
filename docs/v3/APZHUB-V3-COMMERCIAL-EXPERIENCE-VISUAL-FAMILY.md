# APZHUB V3 — Commercial Experience Visual Family

| Field          | Value                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Status         | **RECORDED** — family / design **direction only**                                                                            |
| Date           | 2026-08-22                                                                                                                   |
| Visual file    | [visuals/00-apzhub-v3-commercial-experience-visual-board.png](./visuals/00-apzhub-v3-commercial-experience-visual-board.png) |
| Inherits       | [Landing Visual 01](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md) — design system                                                 |
| Decisions      | [Owner Decisions C1–C8](./APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md)                                                |
| Implementation | **NOT AUTHORISED** from this board. Illustrated screens 03–08 are **not** built.                                             |
| Surface 01     | **IMPLEMENTED · ACCEPTED · FROZEN** — thumbnail is not a rebuild instruction                                                 |
| Surface 02     | **IMPLEMENTED · ACCEPTED · FROZEN** — thumbnail is not a rebuild instruction                                                 |
| Surfaces 03–16 | **NOT IMPLEMENTED**                                                                                                          |

This board keeps the SaaS family visually coherent. It is **not** implementation status.

It does **not** mean remaining illustrated screens exist, are reconciled, or are authorised. Generated details are illustrative unless separately reconciled and approved.

It does **not** replace Visual 01 tokens, frozen `/` or `/products`, or C1–C8.

Where the PNG introduces accidental colours, invented prices, trial CTAs, engine names, fake metrics, customer subdomains, or a dense control-panel Hub, **written V3 standards + Visual 01 + Owner decisions win**.

Do not invent additional visuals. Do not implement until the Owner authorises **one surface**.

---

## Family map

```text
01 Landing              /                    FROZEN — do not rebuild
02 Products             /products            discovery
03 Pillar               /products/apzqep     representative (APZPRD / APZPEN same family)
04 Marketplace          /marketplace         packages / products
05 Create Organisation  /onboarding/…        account + organisation (C1)
06 Sign In / Reset      /login · /forgot-password · /reset-password
07 Subscription Success /checkout/success    pay → entitlements → welcome
08 APZHUB Home          Hub in front of workbenches (C7)
```

Journey the family must express (C1):

```text
Discover → Choose → Create Account → Create Organisation → Configure → Pay → Entitlements → Welcome → APZHUB
```

---

## 01 Landing — frozen

**Route:** `/` · live `https://apzhub.com`

The board includes a thumbnail so the family is readable. **Do not rebuild `/` from it.**

Implemented Surface 01 remains organisation-led, Explore products / Talk to us, no trial/pricing/newsletter. PNG “Start free trial”, “software teams”, and dashboard metrics stay discarded for `/`.

Chrome, tokens, cards, and restrained `#2563EB` on later surfaces **inherit live Surface 01**, not the thumbnail’s extra trial button.

---

## 02 Product Discovery — `/products`

Composition (simpler than the homepage):

- Compact suite introduction
- Three equal Pillar cards: **APZPRD** Run the work · **APZQEP** Assure the quality · **APZPEN** Strengthen the security
- Inside APZPRD: Projects · Time · Support · Workflow · Knowledge · Analytics
- One organisation / identity / RBAC / connected / admin / audit
- Closing CTA into Pillars or Talk to us — not a second Explore products, not trial

**PNG accident:** coloured Pillar identities (purple / green / other). **Do not ship.** Common APZ navy/slate/blue only (Visual 01). Differentiation is name, copy, and line icons.

Documents is not a V3 Product on this surface.

---

## 03 Pillar — representative `/products/apzqep`

Same family as 02. One Pillar in depth; P / Q / S as **letters in the common system**, not a second brand palette.

- Hero: Assure quality. Build confidence. (APZPRD / APZPEN get matching restrained pages later)
- Capability glimpse, not a feature matrix
- Explore / Talk to us — not `/build`, not marketplace as the primary Pillar story
- Interconnect diagram is marketing composition only; no engine names

PNG purple wash, “82%” quality score, and Book a demo → map to live **Talk to us** `/contact`. No fake metrics.

Holding routes already exist. This visual does not authorise rebuilding QEP product UX.

---

## 04 Marketplace / Plans — `/marketplace` (+ `/pricing` capability)

- Packages vs individual products is acceptable IA **if** it maps to the existing catalogue (packages + product keys), not a new billing model
- Select package continues into C1: account (if needed) → organisation → configure → pay (`/pricing/checkout` capability; **C3 retire `/build`**)
- C2: this is commercial-journey entry, not a public “Sign up” homepage CTA

**PNG accident:** identical invented **R 1,299 / mo** on every card. Do not ship invented prices. Use published catalogue / price book; if unset, honest “Contact us” / Owner price book — never fabricate.

Card labels Essential / Quality / Security must still read as **APZPRD / APZQEP / APZPEN** (or packages under those Pillars), not a fourth taxonomy.

---

## 05 Create Organisation

Board stepper **Account → Organisation → Plan → Payment → Complete** matches **C1**. Keep that order. Do not reverse to pay-first.

Reuse `onboardCommerceOrganisation` (name, slug, country, timezone). Industry is optional UI if it does not require a new SoR.

**PNG accident:** `name.apzhub.com` customer subdomain. **Do not ship.** Wildcard application trust is prohibited. Authenticated SaaS is `app.apzhub.com` (cutover still C8). Slug is an organisation identifier, not a public host.

Sidebar “you become Organisation Admin” is correct (first admin is assigned here).

Account step is **commercial-journey entry only** (C2), not unrestricted `/register` as the primary public journey.

---

## 06 Sign In / Reset

Same visual family as 05 (light, restrained, APZ chrome). Email + password. Forgot → reset.

C4: verification belongs in this auth set. C8: do not cut production BetterAuth URLs until login / verify / forgot / reset / invite move together.

**PNG accident:** “powered by BetterAuth”, Get started as generic public registration, decorative engine branding. Customers never see BetterAuth. Invited users use `/invite/[token]` (C6). Existing users Sign in.

---

## 07 Subscription / Success

Payment confirmed → subscription/entitlements → organisation ready → Go to APZHUB.

Reuse PayFast / ITN / provision status. UI replacement only.

What’s next: invite team (`/invite` path), explore entitled products, Talk to us. Not Marketplace again as if unpaid.

Partial provision already exists; do not hide honest partial state.

---

## 08 APZHUB Home — Hub entry (critical)

This screen is why the family exists: commercial site → **simple SaaS home**, not an engineering control panel.

**C7 — the Hub answers only:**

1. Who am I?
2. Which Organisation am I in?
3. What products can I access?
4. What needs my attention?
5. Where do I go next?

It sits **in front of** existing product workbenches. It is **not** permission to rebuild Projects, Time, Support, QEP, PEN, etc.

**From the board, keep:**

- Calm home: greeting, organisation context, entitled product entry, recent work, attention, a few next actions
- Website (01–07, light marketing) → application (08) as a deliberate but still polished transition
- Rail shows **only entitled** Pillars/products (C5/C7). Alex with no APZPEN must not see Security as a destination

**PNG accidents — do not ship:**

| PNG                                                     | Treatment                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Fake KPIs (12 tasks, 24 projects, 1,248 tests, 9 risks) | Real attention only, or omit. Never invent metrics                                                                                   |
| Unfiltered full product rail                            | Entitlement ∩ user product access; then product RBAC inside                                                                          |
| Dense workbench / command-centre chrome                 | Forbidden on this surface                                                                                                            |
| Engine names                                            | Forbidden                                                                                                                            |
| Dark rail as a new brand system                         | Optional app chrome **if** it stays simple and uses Visual 01 navy/blue/white; not a purple/green product theme; not VS Code density |

C5: Hub product list must read the **same** Product Access SoR Organisation Admin will use. Do not implement Hub access UX on the file/Postgres split. C5 implementation remains separately authorised.

---

## Inheritance (mandatory)

| Token   | Value                             |
| ------- | --------------------------------- |
| Primary | `#2563EB`                         |
| Navy    | `#0F172A`                         |
| Slate   | `#1E293B` / `#334155` / `#64748B` |
| Border  | `#E2E8F0`                         |
| Band    | `#F8FAFC`                         |
| White   | `#FFFFFF`                         |

No Pillar purple / green / orange identities. Semantic colour = genuine status only.

Live Surface 01 chrome: Products · Solutions · Resources · Company · Sign in · Explore products. No header Pricing, no nav chevrons, no newsletter/social/uptime on marketing chrome unless live `/` already has them (it does not).

---

## Explicitly not in this family

Pricing tables with invented ZAR, free-trial as primary CTA, `/build`, BetterAuth customer branding, OSS engines, wildcard customer hosts, C5 SoR rewrite, BetterAuth production cutover, rebuilding product workbenches.

---

## Stop

Family board is recorded.

**DO NOT IMPLEMENT** any of 02–08 until the Owner authorises **one** surface.

**DO NOT REBUILD SURFACE 01.**

**DO NOT INVENT FURTHER VISUALS.**

**STOP.** Waiting for implementation authorisation for a single surface.
