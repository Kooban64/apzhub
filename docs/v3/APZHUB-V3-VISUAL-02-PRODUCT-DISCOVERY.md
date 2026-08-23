# APZHUB V3 — Visual 02 — Product Discovery

| Field             | Value                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Status            | **IMAGE B RECORDED** · visual authority for `/products` only · **ACCEPTED · CLOSED · FROZEN**                                        |
| Date              | 2026-08-22                                                                                                                           |
| Surface           | V3-02 — APZHUB Product Discovery (`/products`)                                                                                       |
| Authority type    | **PAGE-SPECIFIC VISUAL — INHERITS VISUAL 01**                                                                                        |
| Implementation    | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                  |
| Visual file       | [visuals/02-apzhub-product-discovery-authority.png](./visuals/02-apzhub-product-discovery-authority.png)                             |
| Discarded drafts  | [visuals/02-apzhub-product-discovery-DISCARDED-draft.png](./visuals/02-apzhub-product-discovery-DISCARDED-draft.png) — not authority |
| Inherits          | [Landing Visual 01](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md) — design system; does not replace `/`                                   |
| Boundary          | [APZHUB-V3-SURFACE-02-CORRECTION-AND-VISUAL-BOUNDARY.md](./APZHUB-V3-SURFACE-02-CORRECTION-AND-VISUAL-BOUNDARY.md)                   |
| Delivery standard | [APZHUB-V3-DESIGN-AND-DELIVERY-STANDARD.md](./APZHUB-V3-DESIGN-AND-DELIVERY-STANDARD.md)                                             |
| Reconciliation    | [APZHUB-V3-SURFACE-02-RECONCILIATION.md](./APZHUB-V3-SURFACE-02-RECONCILIATION.md)                                                   |

**IMAGE B** is authority **only** for `/products` composition. It inherits Visual 01. It does not replace Surface 01.

Where Image B introduces accidental colours, invented text, fake data, chevrons, gradients, trial CTAs, newsletter, social, or uptime, **written V3 standards, live Surface 01 chrome, and Visual 01 design system win**.

---

## 1. Commercial purpose

Surface 01 is the appetiser. Its primary action is **Explore products → `/products`**.

Surface 02 must answer:

> **What can APZHUB do for my organisation, and which part should I explore?**

It is still an appetiser — one level deeper than the homepage.

It is **not** a catalogue of every capability, **not** a marketplace, **not** pricing, and **not** signup.

```text
SURFACE 02 — PRODUCT DISCOVERY
PURPOSE:
Help a prospective customer understand the APZHUB offering
and choose which Pillar to explore.
APZHUB:
Suite
APZPRD:
Pillar — Run the work
APZQEP:
Pillar — Assure the quality
APZPEN:
Pillar — Strengthen the security
APZPRD PRODUCTS:
Projects
Time
Support
Workflow
Knowledge
Analytics
PRIMARY JOURNEY:
APZHUB → Products → Pillar marketing page
COMMERCIAL MESSAGE:
Start with one. Add more when you need them.
PRICING:
NOT ON THIS SURFACE
MARKETPLACE:
NOT ON THIS SURFACE
SIGNUP:
NOT ON THIS SURFACE
DETAILED FEATURE MATRICES:
NOT ON THIS SURFACE
AUTHENTICATED PRODUCT UI:
NOT ON THIS SURFACE
```

---

## 2. Locked product terminology

Unchanged from Surface 01.

**Suite:** `APZHUB`

**Pillars:** `APZPRD` · `APZQEP` · `APZPEN`

**Products (inside APZPRD only):** `Projects` · `Time` · `Support` · `Workflow` · `Knowledge` · `Analytics`

Do not call APZPRD a Product. Do not call Projects/Time/Support Pillars.

---

## 3. Page composition (from Image B)

Surface 02 is substantially simpler than Surface 01. No dashboard hero.

```text
EXISTING V3 HEADER

1. COMPACT PRODUCTS INTRODUCTION
2. THREE PILLARS — APZPRD | APZQEP | APZPEN
3. INSIDE APZPRD — Projects | Time | Support | Workflow | Knowledge | Analytics
4. ONE CONNECTED SUITE — Organisation / Identity / RBAC / Connected products / Administration / Audit
5. SIMPLE CLOSING CTA

EXISTING V3 FOOTER
```

### 1. Compact products introduction

Eyebrow: **THE APZHUB SUITE**

Primary heading (`h1`): **Choose what your organisation needs.**

Supporting copy: **Start with one pillar or bring everything together. One organisation. One identity. Built to grow.**

No trial, pricing, marketplace, dashboard illustration, or “See how it works”.

### 2. Three Pillars

Three equal cards. Common APZ visual system only — navy mark, white card, `#E2E8F0` border, 12px radius. No purple / green / orange Pillar identities.

| Pillar     | Line                     | Capability glimpse (names only)                                                      | CTA                                 |
| ---------- | ------------------------ | ------------------------------------------------------------------------------------ | ----------------------------------- |
| **APZPRD** | Run the work.            | Projects · Time · Support · Workflow · Knowledge · Analytics                         | Explore APZPRD → `/products/apzprd` |
| **APZQEP** | Assure the quality.      | Requirements · Test management · Risk & defects · Evidence · Gates · AI quality      | Explore APZQEP → `/products/apzqep` |
| **APZPEN** | Strengthen the security. | Security testing · Engagements · Findings · Evidence · Risk & compliance · Assurance | Explore APZPEN → `/products/apzpen` |

Those Pillar routes exist as **holding destinations**. This visual does **not** authorise redesigning them.

### 3. Inside APZPRD

Band: `#F8FAFC`.

Eyebrow: **INSIDE APZPRD**

Heading: **Everything you need to run the work.**

Six Products (name + one line). Not six marketing pages. Not a feature matrix. Primary journey remains Pillar pages, not `/products/projects` etc.

### 4. One connected suite

Eyebrow: **ONE SUITE. ONE ORGANISATION.**

Heading: **Start with one. Add more when you need them.**

Six platform points: One organisation · One identity · Role-based access · Connected products · Central administration · Audit & control.

### 5. Simple closing CTA

Neutral band `#F8FAFC` (not a blue-tinted panel).

Intent: help the visitor choose a Pillar or talk to APZ.

**Do not** put a second **Explore products** button on a page that is already `/products`.

Primary closing action follows **live Surface 01**: **Talk to us** → `/contact`. Image B’s “Book a demo” / “Start free trial” / “Explore products” closing pair are PNG accidents.

No pricing table. No Get started. No Sign up.

---

## 4. Visual inheritance (mandatory)

Surface 02 must look like the **same commercial SaaS family** as Surface 01.

Use the locked Surface 01 token set (already in `.v3-landing`):

| Token          | Value                              |
| -------------- | ---------------------------------- |
| Background     | `#FFFFFF`                          |
| Subtle band    | `#F8FAFC`                          |
| Navy           | `#0F172A`                          |
| Slate          | `#64748B` / `#334155`              |
| Border         | `#E2E8F0`                          |
| Primary        | `#2563EB`                          |
| Footer         | `#0F172A`                          |
| Card radius    | 12px                               |
| Control radius | 8px                                |
| Shadow         | `0 2px 8px rgba(15, 23, 42, 0.06)` |

**Neutral first.** White / off-white / charcoal / slate / navy + restrained APZ blue.

**DO NOT** introduce decorative purple, green, pink, orange or multicoloured Pillar identities.

Differentiation is name, typography, iconography and copy — not coloured cards.

Chrome must match **live Surface 01**, not discarded drafts:

- Header: APZHUB mark · Products · Solutions · Resources · Company · Sign in · Explore products
- No header Pricing
- No nav dropdown chevrons (live Surface 01 has none)
- Products may show a current-page treatment
- Footer columns: Products, Solutions, Resources, Company, Legal
- No newsletter, no social icons, no uptime claim

If the PNG shows a pale blue wash on the closing band, **implementation must use `#F8FAFC`**, the Surface 01 subtle token — not a blue-tinted panel.

Light mode is the public marketing authority.

---

## 5. Image B accidents (not shipped)

| Visual element                                            | Treatment                                                                              |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Header **Start free trial**                               | **Do not ship.** Live Surface 01 uses **Sign in** + **Explore products**.              |
| Nav dropdown chevrons                                     | **Do not ship.** Live Surface 01 has none. Products may show a current-page treatment. |
| Closing **Explore products** while already on `/products` | **Do not ship** a second products CTA. Indicate **Products** in the header.            |
| Closing **Book a demo**                                   | Map to live Surface 01 **Talk to us** → `/contact`.                                    |
| Footer newsletter, social icons, uptime                   | **Do not ship.** Match frozen Surface 01 footer.                                       |
| Footer line “modern software delivery”                    | **Do not ship.** APZHUB is not positioned as a software-development product.           |
| Fake metrics / customer logos                             | None in Image B; still forbidden.                                                      |

---

## 6. Explicitly out of scope

Do not design or implement from this visual:

- pricing tables
- marketplace
- signup / authentication journey
- capability matrices
- APZPRD / APZQEP / APZPEN dedicated marketing redesign
- authenticated SaaS shell
- extra commercial subdomains
- wildcard certificates
- BetterAuth URL migration

---

## 7. Journey position

```text
APZHUB Homepage (Surface 01)
        → Product Discovery (Surface 02)   ← this visual
        → Pillar marketing (later)
        → Pricing / commercial selection (later)
        → Signup / Authentication (later — BetterAuth cutover lives here)
```

---

## 8. Stop

Image B is recorded. Surface 02 visual is **LOCKED** for `/products` only.

**DO NOT IMPLEMENT `/products` until Owner authorises implementation.**

**DO NOT REOPEN SURFACE 01.**

**DO NOT START PILLAR MARKETING REDESIGN.**

**DO NOT START MARKETPLACE, PRICING OR SIGNUP.**
