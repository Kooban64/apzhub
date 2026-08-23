# APZHUB V3 — Surface 02 reconciliation — Product Discovery

| Field          | Value                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Status         | **REPOSITORY RECONCILIATION: COMPLETE**                                                                                    |
| Date           | 2026-08-22                                                                                                                 |
| Surface        | V3-02 — APZHUB Product Discovery (`/products`)                                                                             |
| Visual         | [APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md](./APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md) — **IMAGE B RECORDED**              |
| Visual file    | [visuals/02-apzhub-product-discovery-authority.png](./visuals/02-apzhub-product-discovery-authority.png)                   |
| Inherits       | [Landing Visual 01](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md) — design system; `/` frozen                                   |
| Boundary       | [APZHUB-V3-SURFACE-02-CORRECTION-AND-VISUAL-BOUNDARY.md](./APZHUB-V3-SURFACE-02-CORRECTION-AND-VISUAL-BOUNDARY.md)         |
| Implementation | **IMPLEMENTED · ACCEPTED · FROZEN** (Owner 2026-08-22). This document remains the pre-build recon.                         |
| Next surface   | Surface 03 recon — [APZHUB-V3-SURFACE-03-RECONCILIATION.md](./APZHUB-V3-SURFACE-03-RECONCILIATION.md) · **NOT AUTHORISED** |

Inspection only. `/products` was not implemented or redesigned. Image B does not change the repository facts below.

---

```text
SURFACE 02 VISUAL:
IMAGE B RECORDED · INHERITS VISUAL 01

/PRODUCTS CURRENT STATE:
Legacy marketing index. Static. Wrong commercial hierarchy labels.
Lists Documents. No V3 chrome. No h1. No canonical URL.

SAFE TO REPLACE:
YES

SHARED CHROME IMPACT:
BOUNDED — hub `/products` only. Do not restyle MarketingHeader/Footer globally.
Must extend Surface 01 V3 chrome to exact `/products` (not `/products/*`).
Surface 01 Playwright currently uses `/products` as the “not V3 chrome” control.

PILLAR DESTINATIONS:
APZPRD — /products/apzprd — EXISTS; pre-V3; later replacement
APZQEP — /products/apzqep — EXISTS; pre-V3; later replacement
APZPEN — /products/apzpen — EXISTS; pre-V3; later replacement

APZPRD PRODUCT ROUTES:
Projects   /products/projects    EXISTS (generic module page)
Time       /products/time        EXISTS (generic module page)
Support    /products/support     EXISTS (generic module page)
Workflow   /products/workflow    EXISTS (generic module page)
Knowledge  /products/knowledge   EXISTS (generic module page)
Analytics  /products/analytics   EXISTS (generic module page)
Documents  /products/documents   EXISTS — NOT a V3 Product on this surface

BACKEND DEPENDENCY:
NONE (static catalogue in process; no fetch)

AUTH/RBAC IMPACT:
NONE (`/products` already public)

SEO IMPACT:
No page metadata today. Sitemap lists only https://apzhub.com.
Must add canonical https://apzhub.com/products when implemented.

IMPLEMENTATION BOUNDARY:
Replace `/products` body; V3 chrome on exact `/products`; metadata/sitemap;
preserve products-index testid; retarget Surface 01 chrome-isolation test;
do not edit pillar/module pages, catalogue, marketplace, or Surface 01 homepage.

BLOCKERS:
NONE

SURFACE 02 IMPLEMENTATION:
NOT AUTHORISED

NEXT SURFACE:
NOT STARTED
```

---

## 1. What currently owns `/products`

| Piece       | Owner                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------- |
| Route       | `apps/web/app/(marketing)/products/page.tsx` — `ProductsIndexPage`                                 |
| Layout      | `apps/web/app/(marketing)/layout.tsx` → `MarketingRouteShell`                                      |
| Data        | `listPublicSuites()` in `apps/web/lib/marketing/product-catalogue.ts`                              |
| Test hook   | `data-testid="products-index"` (used by Surface 01 Playwright after Explore products)              |
| Public gate | `middleware.ts` `publicPaths` includes `/products` (prefix match, so `/products/*` is also public) |

Sibling route **not this surface:** `apps/web/app/(marketing)/products/[productId]/page.tsx` owns pillar and module detail pages.

---

## 2. Existing components and dependencies

The index imports only:

- `next/link`
- `MarketingEyebrow` / `MarketingHeading` / `MarketingLead` / `MarketingSection`
- `listPublicSuites()`

It does **not** call APIs, databases, entitlements or auth.

`listPublicSuites()` is used **only** by this index. `getPublicProduct()` / `PUBLIC_PRODUCT_CATALOGUE` remain required by `[productId]`. Replacing `/products` does **not** require deleting the catalogue.

---

## 3. Effect on other marketing routes

Replacing the **body** of `/products` does not change `/products/apzprd`, `/pricing`, `/marketplace`, `/solutions`, `/contact`, or `/`.

Extending V3 chrome to `/products` **does** change `MarketingRouteShell` (currently V3 chrome only when `site.id === "hub"` and `pathname === "/"`). That is a finite, hub-only change. It must **not** apply to `/products/apzprd` or any other marketing path.

Surface 01 Playwright (`apzhub-v3-surface-01-landing.spec.ts`) currently asserts that `/products` has **no** `v3-landing-header` and still shows legacy “Get started” + theme toggle. That test must be retargeted to another non-V3 route (for example `/contact` or `/about`) when Surface 02 is implemented. That is a test-boundary update, not a product change.

---

## 4. Current header/footer behaviour

| Host / path              | Chrome                                                                                             |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| Hub `/`                  | V3 header/footer (`V3LandingHeader` / `V3LandingFooter`)                                           |
| Hub `/products`          | **Legacy** `MarketingHeader` / `MarketingFooter` (theme toggle, “Get started”, Pricing in hub nav) |
| Hub `/products/*`        | Same legacy chrome                                                                                 |
| QA / PenTest brand hosts | Legacy chrome; host rewrite unchanged                                                              |

Locked Surface 02 visual requires Surface 01 V3 chrome on `/products`. Implementation must extend chrome to **exact** `/products` only.

Do **not** globally restyle `MarketingHeader` / `MarketingFooter`.

---

## 5–7. Links into Pillars and destination fitness

Surface 01 already links:

- Explore APZPRD → `/products/apzprd`
- Explore APZQEP → `/products/apzqep`
- Explore APZPEN → `/products/apzpen`

Those routes **exist**. They are **not** V3 visual authority.

| Destination        | State                                                                                                                         | Suitable as Surface 02 onward link? | Later V3 replacement needed?            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------- |
| `/products/apzprd` | Pre-V3 detail: “Productivity”, **Documents** in the module list, **Start with APZPRD** → `/build?package=…`, **View Pricing** | Yes as a holding destination        | **Yes** — next Pillar marketing surface |
| `/products/apzqep` | Pre-V3 feature groups; Start → `/build`; Pricing; “CI execution context”                                                      | Yes as a holding destination        | **Yes**                                 |
| `/products/apzpen` | Pre-V3 feature groups; Start → `/build`; Pricing; “Professional tools”                                                        | Yes as a holding destination        | **Yes**                                 |

Aliases: `/products/qep` → APZQEP detail; `/products/pen` → APZPEN detail.

**Do not** send Surface 02 CTAs to `/solutions/*`. Those pages exist (`/solutions/productivity|quality|security`) but their primary CTAs go to **marketplace**, which is forbidden on this surface.

Commercial pillar apex sites (`apzprd.com` etc.) remain controlled placeholders — not marketing destinations for this surface.

---

## 8. APZPRD Product names and routes

V3 locked Product names: **Projects · Time · Support · Workflow · Knowledge · Analytics**.

| V3 Product | Catalogue `name` | Route                 | Page                                                        |
| ---------- | ---------------- | --------------------- | ----------------------------------------------------------- |
| Projects   | Projects         | `/products/projects`  | Generic `ModuleDetail`                                      |
| Time       | Time             | `/products/time`      | Generic `ModuleDetail`                                      |
| Support    | Support          | `/products/support`   | Generic `ModuleDetail`                                      |
| Workflow   | Workflow         | `/products/workflow`  | Generic `ModuleDetail`                                      |
| Knowledge  | Knowledge        | `/products/knowledge` | Generic `ModuleDetail`                                      |
| Analytics  | Analytics        | `/products/analytics` | Generic `ModuleDetail`                                      |
| —          | **Documents**    | `/products/documents` | Generic `ModuleDetail` — **not** a V3 Product on Surface 02 |

Surface 02 must **glimpse** the six locked Products on `/products` (name + one line). It must **not** deep-link those module routes as the primary journey. Primary journey is **APZHUB → Products → Pillar page**.

Do not list Documents. Do not “fix” Documents on `/products/apzprd` in this surface.

Catalogue summaries differ slightly from Surface 01 locked one-liners (e.g. “Plan and execute work” vs “Plan and track the work.”). Surface 02 copy must follow Visual 02 / Surface 01 locked lines, not the catalogue.

---

## 9. Backend / API dependency

**None.** Suites are a static in-process array. No live entitlements, packages, or engine data.

---

## 10. Live data vs replaceable presentation

The page is **entirely replaceable presentation**. There is no live customer, inventory, or billing data to preserve.

Keep `data-testid="products-index"` (or map tests honestly) so Surface 01’s Explore products click still has a landing hook.

Do not preserve:

- labels “Productivity / Quality Engineering / Security Testing” as if they were Pillar names
- “Explore Productivity / Quality / Security”
- Documents in the APZPRD list
- QEP/PEN module bullet matrices on the index

---

## 11. Responsive / mobile

Current index is a simple stacked section list; it reflows but is not V3 composition.

When authorised, inherit Surface 01: desktop primary nav, mobile `Menu` `<details>`, max width `--v3-max`, no horizontal overflow. Tablet/mobile evidence will be required at implementation, as for Surface 01.

---

## 12. Accessibility

Current index uses `MarketingHeading` **default `h2`**, so `/products` currently has **no `h1`**. That is a defect relative to V3/WCAG heading rules.

Implementation must ship a single `h1` (“Choose what your organisation needs.”), then `h2` per major section, `h3` for Product/capability names. Skip link and `#main-content` come with V3 chrome. Keyboard + axe AA on this surface at implementation.

---

## 13. SEO / canonical

| Item            | Today                        | When implementing Surface 02            |
| --------------- | ---------------------------- | --------------------------------------- |
| Page `metadata` | **None**                     | Title/description for Product Discovery |
| Canonical       | Unset                        | `https://apzhub.com/products`           |
| Open Graph URL  | Unset                        | `https://apzhub.com/products`           |
| `sitemap.xml`   | Only `https://apzhub.com`    | Add `https://apzhub.com/products`       |
| `robots.txt`    | Allow `/`, host `apzhub.com` | No change required                      |

Staging must not become canonical (same rule as Surface 01).

---

## 14. Forced modification outside `/products`

Required for visual family, still finite:

1. `marketing-route-shell.tsx` — V3 chrome when hub and `pathname === "/products"`.
2. Optionally `v3-landing-header.tsx` — current-page treatment on Products; no chevrons.
3. `apps/web/app/sitemap.ts` — add `/products`.
4. Surface 01 Playwright chrome-isolation test — stop using `/products` as the legacy-chrome control.

Not required: catalogue, `[productId]`, homepage body, marketplace, pricing, auth, nginx.

---

## 15. Exact finite implementation boundary (when later authorised)

**In:**

- Replace `apps/web/app/(marketing)/products/page.tsx` (body + metadata).
- Add a V3 Product Discovery component under `apps/web/components/marketing/v3-landing/` (new file; do not rewrite Surface 01 homepage).
- Reuse `.v3-landing` tokens (`#FFFFFF` / `#F8FAFC` / navy / slate / `#2563EB`). Closing band **`#F8FAFC`**, not blue-tinted.
- Hub chrome on exact `/products` only.
- CTAs: Explore APZPRD/APZQEP/APZPEN → existing `/products/apzprd|apzqep|apzpen`; closing **Talk to us** → `/contact` (not trial, not a second Explore products).
- Preserve `data-testid="products-index"`.
- Unit + Playwright for Surface 02; retarget Surface 01 chrome control route.
- Evidence screenshots under `docs/v3/evidence/surface-02/`.

**Out:**

- `/products/[productId]` (pillar and module pages)
- `product-catalogue.ts`
- Marketplace, pricing, signup, BetterAuth
- Surface 01 homepage IA/copy
- Commercial domain / nginx / TLS
- Dedicated APZPRD / APZQEP / APZPEN V3 marketing (next surfaces)

---

## Current vs locked hierarchy (honesty)

| Current `/products`                                                 | Locked V3 (Image B + written standards)                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Eyebrow “Products”, H2 “Products”                                   | Eyebrow THE APZHUB SUITE · H1 Choose what your organisation needs. |
| Pillar labels Productivity / Quality Engineering / Security Testing | APZPRD / APZQEP / APZPEN — common visual system                    |
| Explore Productivity / Quality / Security                           | Explore APZPRD / APZQEP / APZPEN                                   |
| APZPRD modules include Documents                                    | Six Products only, plus Inside APZPRD band                         |
| QEP/PEN capability bullet lists on index as if they were Products   | Name-only Pillar glimpses; no matrices                             |
| Legacy chrome + Get started + theme toggle                          | Surface 01 V3 chrome (no trial / newsletter / status / chevrons)   |
| No commercial expansion line                                        | One connected suite: Start with one. Add more when you need them.  |

---

**STOP FOR OWNER REVIEW.**

Do not implement `/products`.

Do not start APZPRD, APZQEP or APZPEN marketing pages.
