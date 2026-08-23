# APZHUB V3 — Surface 03 reconciliation — APZQEP Pillar marketing

| Field          | Value                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **REPOSITORY RECONCILIATION: COMPLETE**                                                                                                                       |
| Date           | 2026-08-22                                                                                                                                                    |
| Surface        | V3-03 — APZQEP public Pillar marketing                                                                                                                        |
| Visual         | **NOT SUPPLIED** — wait for the Owner’s full-size APZQEP visual. Family-board thumbnail is **directional only**.                                              |
| Family         | [APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md) — composition direction, **not** implementation status |
| Implementation | **NOT AUTHORISED**                                                                                                                                            |
| Surface 01     | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                                           |
| Surface 02     | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                                           |

Inspection only. The APZQEP holding page was not redesigned. Authenticated APZQEP was not modified. APZPRD, APZPEN, Marketplace, Signup, Auth and Hub were not started.

The Commercial Experience Visual Family does **not** mean this page, or screens 04–16, exist or are authorised.

---

```text
SURFACE 01:
FROZEN

SURFACE 02:
FROZEN

SURFACE 03 — APZQEP PILLAR:
RECONCILIATION COMPLETE

CURRENT ROUTE:
/products/apzqep
(alias /products/qep → same ApzqepDetail)
Commercial URL when this surface ships: https://apzhub.com/products/apzqep

SAFE TO REPLACE UI:
YES — static public holding page; no live entitlements, fetch, or APZQEP APIs

SHARED COMPONENT IMPACT:
BOUNDED — ApzqepDetail lives in the shared [productId] page with APZPRD, APZPEN and module details.
Replace only the APZQEP branch. Do not restyle MarketingHeader globally.
V3 chrome today is hub "/" and exact "/products" only.

REAL APZQEP COMMERCIAL CAPABILITIES:
Requirements & traceability; Test management; Risk & defects; Evidence;
Quality gates / release certification; Quality intelligence (AI quality — name only, no fake scores);
connected Source workspace (do not name engines).
Sellable SKU: pkg.apzqep.starter (productKey qep). Collaborator SKU pkg.apzqep.collaborator exists.

CURRENT CTA DESTINATIONS:
Body primary "Start with APZQEP" → /build?package=pkg.apzqep.starter&plan=plan.business&seats=1
Body secondary "View Pricing" → /pricing
Legacy hub chrome: Get started → /register; Sign in → /login; Pricing → /pricing
C3 retires /build as a V3 configurator. /build still exists as pre-V3 UI.

BACKEND / AUTHENTICATED APZQEP IMPACT:
NONE if implementation stays on the public holding component.

IMPLEMENTATION BOUNDARY:
Replace ApzqepDetail (+ alias qep) body and page metadata for that route;
optional V3 chrome on exact /products/apzqep (and /products/qep if kept);
sitemap/canonical; preserve data-testid="product-detail-apzqep".
Do not edit QEP workbench, Phases 1–7, Quality Execution Toolchain, catalogue SoR,
/qa services, /solutions/quality, APZPRD/APZPEN details, Surface 01/02 bodies.

OWNER DECISIONS REQUIRED:
D3-1 Primary CTA (Talk to us vs C1 configure/checkout — not /build)
D3-2 Keep /products/qep alias, or 301 to /products/apzqep?
D3-3 V3 chrome on exact /products/apzqep (recommended yes)

SURFACE 03 IMPLEMENTATION:
NOT AUTHORISED

SURFACES 04–16:
NOT STARTED
```

---

## 1. Current route

| Item                     | Truth                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Canonical path           | `/products/apzqep`                                                                                                                 |
| Alias                    | `/products/qep` renders the same `ApzqepDetail` (`productId === "apzqep" \|\| productId === "qep"`)                                |
| File                     | `apps/web/app/(marketing)/products/[productId]/page.tsx` — function `ApzqepDetail`                                                 |
| Layout                   | `apps/web/app/(marketing)/layout.tsx` → `MarketingRouteShell`                                                                      |
| Test hook                | `data-testid="product-detail-apzqep"`                                                                                              |
| Public                   | Yes (`middleware.ts` `/products` prefix)                                                                                           |
| Host                     | Hub (`apzhub.com`). V3 chrome gate is `site.id === "hub"` **and** exact path `/` or `/products`. This route fails that gate today. |
| Surface 02 already links | **Explore APZQEP → `/products/apzqep`**                                                                                            |

**Not this surface:**

| Route / host                  | What it is                                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `/qa`, `/qa/services/*`       | Legacy professional-services marketing (APZQA / APZPenTest wording). Brand-host rewrite for `apzqa.*` / `apzqep.*`.                     |
| `/solutions/quality`          | Marketplace-oriented “Quality Assurance” page; CTA `/marketplace?pillar=quality`; highlights include **“Source & GitHub Integration”**. |
| `apzqep.com`                  | Controlled commercial placeholder (activation report). **Not** the hub holding page. Later Pillar-domain surface — not Surface 03.      |
| `/workspace/qep/*`            | Authenticated APZQEP product. **Out of bounds.**                                                                                        |
| `/marketplace?pillar=quality` | Marketplace. Surface 04 family. **Not started.**                                                                                        |

---

## 2. Current page / components / chrome

The page is a **static** React tree. No fetch, session, entitlements, or APZQEP Platform Service calls.

| Piece          | Current                                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Body           | `ApzqepDetail` in the shared `[productId]` router                                                                                 |
| Primitives     | `MarketingSection`, `MarketingEyebrow`, `MarketingHeading` (**defaults to `h2` — no `h1`**), `MarketingLead`, `MarketingCtaGroup` |
| Shared helper  | `startHref(packageId)` → `/build?package=…&plan=plan.business&seats=1` (also used by APZPRD / APZPEN / modules)                   |
| Route metadata | **None** — `[productId]/page.tsx` has no `metadata` / `generateMetadata` / canonical                                              |
| Sitemap        | Hub + `/products` only. `/products/apzqep` is **not** listed                                                                      |
| Cookie notice  | Present on both V3 and legacy shells                                                                                              |

**Chrome today (hub host):**

| Path               | Chrome                                                   |
| ------------------ | -------------------------------------------------------- |
| `/`, `/products`   | V3 header/footer (`V3LandingHeader` / `V3LandingFooter`) |
| `/products/apzqep` | **Legacy** `MarketingHeader` / `MarketingFooter`         |

Legacy hub chrome on this page:

- Brand → `/`
- Nav: Products, Solutions (includes APZQEP → `/products/apzqep`), **Pricing**
- Sign in → `/login`
- **Get started** → `/register` (C2: commercial-journey entry only — this CTA is pre-V3)
- Theme toggle
- Cookie notice

Same file also owns `ApzprdDetail`, `ApzpenDetail`, and `ModuleDetail`. Those are **other surfaces**.

No dedicated Playwright spec for this holding page. Commerce evidence capture visits `/products/apzqep` as a screenshot target only.

---

## 3. Current content (honest)

- Eyebrow: APZQEP
- Title: **Quality Engineering** (rendered as `h2`)
- Lead: “Quality connected to the software you ship.”
- Three groups:
  - **Test** — library, plans, manual, automated, runs
  - **Understand** — defects, evidence, automation, release readiness
  - **Connect to Source** — repository, branches, **CI execution context**, read-only source workspace, test↔source
- “From Test to Code” ladder: Test → Result → Evidence → Defect → Source → Release decision

Positioning is **software-delivery / engineering**, not the locked organisation-led APZHUB voice.

Catalogue copy for the same Pillar (`product-catalogue.ts`) is similarly technical: “Connect testing directly to software delivery.” Module list includes **Source context**. Do **not** rewrite the catalogue for this surface (APZPRD/APZPEN/module pages share it).

Surface 02 already uses a **glimpse**, not a matrix: Requirements · Test management · Risk & defects · Evidence · Gates · AI quality. That is frozen discovery copy. It is **not** a Surface 03 layout.

---

## 4. Obsolete / technically worded (replace later; do not design now)

| Current                                            | Why it is not V3 public truth                                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| “software you ship”                                | Software-team voice; Surfaces 01–02 are organisation-led                               |
| CI execution context                               | Internal execution architecture leaking into marketing                                 |
| Read-only source workspace                         | Technical; later Source UX is not “read-only context only” — still do not name engines |
| From Test to Code ladder                           | Engineering journey, not a customer appetiser                                          |
| Quality Engineering as the `h1` substitute         | Catalogue/legacy label; commercial name is **APZQEP** (Pillar: Assure the quality)     |
| Start with APZQEP → `/build`                       | **C3 RETIRE** `/build` for V3                                                          |
| View Pricing on this appetiser                     | Pricing/Marketplace are later surfaces                                                 |
| Get started → `/register` in chrome                | **C2** — not unrestricted public Sign up                                               |
| Family-board “82%”, purple Q, Book a demo, trial   | **Illustrative PNG accidents** — not authorised copy/UI                                |
| `/solutions/quality` “Source & GitHub Integration” | Engine name; **adjacent page, not this surface**                                       |

Generated family-board details (hero line, interconnect diagram, metrics) stay **illustrative** until the Owner supplies and approves the full-size Surface 03 visual.

---

## 5. Current CTA destinations

| CTA                         | Destination                                                    | Note                                                                  |
| --------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| Start with APZQEP           | `/build?package=pkg.apzqep.starter&plan=plan.business&seats=1` | `/build` exists; **C3 RETIRE** for V3 — do not keep as the V3 primary |
| View Pricing                | `/pricing`                                                     | Pricing/Marketplace are later surfaces                                |
| Get started (legacy chrome) | `/register`                                                    | C2 conflict if V3 chrome is not applied                               |
| Sign in (legacy chrome)     | `/login`                                                       | Auth surface not started                                              |
| Solutions → APZQEP          | `/products/apzqep`                                             | Self-link from dropdown                                               |

Package `pkg.apzqep.starter` is real (`productKeys: ["qep"]`, self-serve). `amountCents` is often unset — public quotes may already be “contact”, not a fabricated price.

---

## 6. Real APZQEP commercial capabilities (do not invent)

Frozen/certified APZQEP (Version 1.1 production-ready, Phases 1–7 **CLOSED · FROZEN**) supports, in **customer** language:

| Capability                                                         | Commercially true                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Requirements & traceability                                        | Yes                                                                |
| Test management (plans, library, manual/automated execution, runs) | Yes                                                                |
| Risk & defects                                                     | Yes                                                                |
| Evidence                                                           | Yes                                                                |
| Quality gates / release certification                              | Yes                                                                |
| Quality intelligence / AI quality                                  | Yes (frozen; **name only** on a public appetiser — no fake scores) |
| Source context bound to quality work                               | Yes — **do not** advertise GitHub/GitLab/CI engines                |

Do **not** sell on this public page:

- APZ Quality Execution Toolchain internals, dispatch, CI pipeline targets, APZPEN fail-closed mechanics
- Orchestration kernel / capability registry / Newman / Playwright-as-engine
- Professional-services catalogue from `/qa`

APZQEP Phases 1–7 and the Quality Execution Toolchain v1 remain **CLOSED · FROZEN**. Surface 03 must not reopen them.

---

## 7. What can be replaced without touching authenticated APZQEP

**Yes:** the public `ApzqepDetail` JSX, optional V3 chrome on **exact** `/products/apzqep` (and alias if kept), metadata/sitemap, Playwright for this route.

**No:** `apps/web/lib/qep/*`, `/workspace/qep/*`, QEP packages, APZQEP phase docs, Quality Execution Toolchain, `/qa` professional-services site, `/solutions/quality`, catalogue/price-book SoR, PayFast, BetterAuth, C5 Product Access SoR.

Extracting `ApzqepDetail` into its own file is optional hygiene so APZPRD/APZPEN in the same `[productId]` file are not edited accidentally.

---

## 8. Shared dependencies with APZPRD / APZPEN holding pages

| Shared                                      | Impact if Surface 03 proceeds                                                                                                     |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `[productId]/page.tsx` router               | Touch **only** the `apzqep` / `qep` branch                                                                                        |
| `Marketing*` primitives                     | May stop using them for APZQEP if V3 components are used; leave PRD/PEN on legacy primitives                                      |
| `startHref()` → `/build`                    | Do **not** change the helper’s behaviour for APZPRD/APZPEN in this surface                                                        |
| `getPublicProduct` / `product-catalogue.ts` | Do not rewrite catalogue for this surface                                                                                         |
| `MarketingRouteShell`                       | Finite: add exact `/products/apzqep` (optional `/products/qep`) to V3 chrome, same pattern as `/products` — **not** `/products/*` |
| `sites.ts` Solutions dropdown               | Already points at this route; do not restyle hub nav globally                                                                     |
| Cookie notice                               | Keep; already on both shells                                                                                                      |

APZPRD and APZPEN holding pages remain **pre-V3**. They are later surfaces.

---

## 9. SEO / responsive / accessibility

| Topic                    | Today                                       | When implementing Surface 03                                                         |
| ------------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `h1`                     | Missing (`MarketingHeading` default `h2`)   | One `h1`                                                                             |
| Canonical                | Unset                                       | `https://apzhub.com/products/apzqep`                                                 |
| Sitemap                  | Not listed                                  | Add that URL only (not `apzqep.com` unless Owner later authorises the Pillar domain) |
| Staging / internal hosts | Must not become canonical                   | Same rule as 01/02                                                                   |
| `apzqep.com`             | Placeholder                                 | **Do not** make it canonical of this hub page in Surface 03                          |
| Layout                   | `MarketingSection` stack; 3 columns at `md` | Inherit `--v3-max`, no overflow, mobile Menu                                         |
| A11y                     | Weak heading; legacy chrome; theme toggle   | Skip link + axe AA with V3 chrome; Lucide-only if icons are added                    |
| Colour                   | Legacy marketing tokens                     | Visual 01 only — **no purple Pillar identity**                                       |

---

## 10. Exact implementation boundary (when later authorised)

**In:**

- `ApzqepDetail` (and alias `qep`) presentation + metadata
- V3 chrome on exact `/products/apzqep` (and `/products/qep` if D3-2 keeps it)
- Canonical + sitemap for `https://apzhub.com/products/apzqep`
- Preserve `data-testid="product-detail-apzqep"`
- Unit + Playwright; evidence under `docs/v3/evidence/surface-03/`
- Neutral Visual 01 tokens; no purple/green Pillar brands; no invented metrics

**Out:**

- Authenticated APZQEP (`/workspace/qep/*`, QEP packages, Phases 1–7, Toolchain)
- APZPRD / APZPEN holding pages
- Surface 01 / 02 bodies
- `/qa`, `/solutions/quality`, marketplace, pricing-page redesign
- `apzqep.com` placeholder replacement
- `/build` revival; C5 SoR; BetterAuth cutover
- Family-board fake metrics, trial, Book a demo
- Surfaces 04–16

---

## 11. Owner decisions required before a visual is treated as build truth

| ID       | Decision                                                                                                                                                                                                                          |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D3-1** | Primary public CTA: **Talk to us** (`/contact`) and/or C1 configure using existing checkout (`/pricing/checkout?packages=pkg.apzqep.starter…`) — **not** `/build`. Secondary “View Pricing” is likely deferred until Marketplace. |
| **D3-2** | Keep `/products/qep` as a silent alias, or 301 to `/products/apzqep`.                                                                                                                                                             |
| **D3-3** | Extend V3 chrome to exact `/products/apzqep` (recommended **yes**, same family as 01/02). Do **not** apply V3 chrome to `/products/*`.                                                                                            |

Family-board purple Q, 82% ring, Book a demo, trial CTAs, and the thumbnail hero line remain **illustrative** until the Owner supplies the full-size Surface 03 visual.

Do not treat the family board as approved Surface 03 copy or layout.

---

**STOP FOR OWNER REVIEW.**

Do not design Surface 03.

Do not implement Surface 03.

Do not modify authenticated APZQEP.

Do not start APZPRD, APZPEN, Marketplace, Signup, Auth, or Hub.
