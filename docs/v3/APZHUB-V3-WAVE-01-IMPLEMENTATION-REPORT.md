# APZHUB V3 — Wave 1 implementation report

| Field          | Value                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Date           | 2026-08-22                                                                                                                   |
| Wave           | **1 — Public commercial**                                                                                                    |
| Status         | **IMPLEMENTED · ACCEPTED · CLOSED · FROZEN**                                                                                 |
| Authority      | [APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md) |
| Surfaces 01–02 | **UNCHANGED BODIES · FROZEN** (shared header includes Pricing)                                                               |
| Wave 2         | **AUTHORISED**                                                                                                               |
| Evidence       | [evidence/wave-01/](./evidence/wave-01/)                                                                                     |

Inspect the five commercial pages **side by side**. Wave 1 is frozen. Wave 2 is a separate programme.

---

## Owner acceptance (2026-08-22)

**ACCEPTED · CLOSED · FROZEN.**

Coming Soon on APZPRD Products other than Projects is catalogue truth, not a Wave 1 defect. Do not reopen Wave 1 to solve later commercial/domain concerns.

---

## Scorecard

| Record                                        | Result                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| WAVE 1 IMPLEMENTATION                         | **COMPLETE** (pending Owner visual acceptance)                                 |
| VISUAL FAMILY                                 | **PASS** — one chrome, one palette, P/Q/S navy marks, Talk to us               |
| FROZEN 01–02 REGRESSION                       | **PASS** — 14 Playwright tests                                                 |
| WAVE 1 PLAYWRIGHT                             | **PASS** — 6 tests                                                             |
| UNIT                                          | **PASS** — 7 tests                                                             |
| DESKTOP / TABLET / MOBILE                     | **PASS** (no horizontal overflow on tested viewports)                          |
| ACCESSIBILITY                                 | **PASS** — axe wcag2a/aa + 2.1/2.2 aa on APZQEP chrome+body; skip link; one h1 |
| AUTHENTICATED PRODUCT UX                      | **NOT TOUCHED**                                                                |
| BACKEND / ENTITLEMENTS / PAYMENT ARCHITECTURE | **NOT REDESIGNED**                                                             |
| NEXT WAVE                                     | **STOP — Wave 2 not started**                                                  |

---

## Exact routes changed

| Route                      | Change                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `/`                        | **Body frozen.** Shared V3 header now includes **Pricing**. Footer includes Pricing + Marketplace. |
| `/products`                | **Body frozen.** Same shared-chrome note.                                                          |
| `/products/apzprd`         | V3 APZPRD pillar — **Run the work.**                                                               |
| `/products/apzqep`         | V3 APZQEP pillar — **Assure the quality.**                                                         |
| `/products/qep`            | Alias of APZQEP (existing).                                                                        |
| `/products/apzpen`         | V3 APZPEN pillar — **Strengthen the security.**                                                    |
| `/products/pen`            | Alias of APZPEN (existing).                                                                        |
| `/marketplace`             | V3 choose-story. Real SKUs only. No invented prices or trials.                                     |
| `/marketplace/[packageId]` | Continue → `/selection` (was `/build`).                                                            |
| `/pricing`                 | V3 choose-story. Not a price table.                                                                |
| `/selection`               | **Canonical configuration.** Selection review, not payment. `robots: noindex`.                     |
| `/configure`               | **307** → `/selection` (query preserved).                                                          |
| `/build`                   | **C3 retired.** **307** → `/selection` (query preserved).                                          |
| `/pricing/checkout`        | **Unchanged.** Wave 2.                                                                             |
| `/contact`                 | **Unchanged.** Still legacy marketing chrome (not a Wave 1 page).                                  |

Sitemap: pillar + marketplace + pricing URLs added. `/selection` is noindex (not in sitemap).

---

## Screenshots

Desktop (1440×900, light), full page:

| Page          | File                                                                              |
| ------------- | --------------------------------------------------------------------------------- |
| APZPRD        | [apzprd-desktop-light.png](./evidence/wave-01/apzprd-desktop-light.png)           |
| APZQEP        | [apzqep-desktop-light.png](./evidence/wave-01/apzqep-desktop-light.png)           |
| APZPEN        | [apzpen-desktop-light.png](./evidence/wave-01/apzpen-desktop-light.png)           |
| Marketplace   | [marketplace-desktop-light.png](./evidence/wave-01/marketplace-desktop-light.png) |
| Pricing       | [pricing-desktop-light.png](./evidence/wave-01/pricing-desktop-light.png)         |
| Configuration | [configure-desktop-light.png](./evidence/wave-01/configure-desktop-light.png)     |

Representative tablet/mobile: APZQEP and Marketplace (`*-tablet-light.png`, `*-mobile-light.png`). Older APZPRD tablet/mobile files from an earlier compile remain in the folder.

Some full-page shots still include the essential-cookie bar. That is a capture timing artefact, not a second commercial banner.

---

## Visual conformance

The five Wave 1 pages plus frozen 01–02 share:

- Header: **Products · Solutions · Resources · Pricing · Company** · Sign in · one CTA
- Frozen `/` and `/products` keep **Explore products**
- Wave 1 pages use **Talk to us** (no Start free trial)
- Footer: navy, factual columns, no social / newsletter / uptime / logos
- Palette: white / off-white / charcoal / slate / navy / `#2563EB`
- Pillar marks: navy **P / Q / S** — not purple / green / orange
- Progressive disclosure; one h1; spacious SaaS layout

**PNG accidents not shipped**

| Family thumbnail / discarded visual         | Shipped                                           |
| ------------------------------------------- | ------------------------------------------------- |
| Start free trial                            | Talk to us / Explore products                     |
| R 1,299 or any invented amount              | None — “Pricing: confirmed with you” / Talk to us |
| Purple Q / green / orange Pillar identities | Common navy marks                                 |
| 82% or quality scores                       | None                                              |
| Book a demo                                 | Talk to us → `/contact`                           |
| Giant price table                           | Choose-story + real SKU availability              |

---

## Tests

### Unit

```bash
pnpm exec vitest run \
  apps/web/components/marketing/v3-landing/v3-wave-01-family.test.tsx \
  apps/web/components/marketing/v3-landing/v3-chrome-paths.test.tsx
```

**7 passed** (taxonomy, no engines, no scores, no invented prices, chrome path allow-list).

### Playwright

```bash
pnpm exec playwright test --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzhub-v3-wave-01-public-commercial.spec.ts \
  testing/playwright/e2e/apzhub-v3-surface-01-landing.spec.ts \
  testing/playwright/e2e/apzhub-v3-surface-02-products.spec.ts
```

**20 passed** (55s, warm server): Wave 1 family + frozen Surfaces 01 and 02.

Covered: desktop/tablet/mobile overflow, axe AA on APZQEP, keyboard skip-link, honest CTAs, `/build` → `/selection`, locked Surface 01/02 copy.

Dark mode: **not applicable** on these public V3 surfaces (same as Surfaces 01–02 — light commercial chrome; theme toggle remains on legacy marketing routes such as `/contact`).

---

## Factual deviations from the visual family

1. **Configuration URL is `/selection`**, not `/configure` or `/pricing/configure`. `/configure` and `/build` redirect. Nested `/pricing/configure` (and an earlier `/configure` page that imported the commerce cart client graph) hung the Next.js 16 Turbopack compiler with **0 bytes** until timeout. Canonical `/selection` is a presentational review page; PayFast stays on `/pricing/checkout` (Wave 2).
2. Shared header on frozen Surfaces 01–02 now includes **Pricing**. Bodies were not redesigned.
3. Footer **Resources** includes Pricing and Marketplace (factual). **Solutions** still points at existing `/solutions/*` routes — those pages were **not** restyled in Wave 1.
4. Cookie notice is the existing essential-cookie component, not a marketing newsletter.
5. APZPRD product grid shows all six Products; marketplace honestly marks Time/Support/Workflow/Knowledge/Analytics as **Coming soon** (catalogue truth).

---

## Commercial / domain gaps discovered

| Gap                     | Truth                                                                        | Wave 1 handling                                              |
| ----------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Package list prices     | All `PACKAGE_CATALOGUE.amountCents` are **null**                             | Talk to us. No invented R amounts.                           |
| Trials                  | Plans advertise a 14-day trial internally; not authorised on V3 public pages | No trial CTA                                                 |
| APZPRD granularity      | Only **Projects** is `available`; five other product SKUs are `coming_soon`  | Shown honestly on marketplace                                |
| Documents               | Catalogue SKU exists                                                         | Not a V3 Product                                             |
| Law                     | Exists                                                                       | Out of Wave 1                                                |
| Checkout / PayFast      | `/pricing/checkout` requires session; quote fails when price-book unset      | Not Wave 1. Configure does not send the customer to PayFast. |
| Product Access SoR (C5) | File vs Postgres split                                                       | **Wave 4.** Not started.                                     |
| BetterAuth cutover (C8) | Deferred                                                                     | **Wave 5.** Not started.                                     |

Existing backend capability was reused. No new entitlement, RBAC, or payment architecture.

---

## Wave 1 certification status

**IMPLEMENTED · AWAITING OWNER REVIEW.**

Not accepted. Not frozen. Wave 2 must not start until the Owner inspects the family side by side and authorises the next wave.

**STOP FOR OWNER REVIEW.**
