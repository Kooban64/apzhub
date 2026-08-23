# APZHUB V3 — Surface 02 implementation report

| Field          | Value                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Date           | 2026-08-22                                                                                                                                     |
| Surface        | V3-02 — Product Discovery (`/products`)                                                                                                        |
| Status         | **IMPLEMENTED · ACCEPTED · CLOSED · FROZEN**                                                                                                   |
| Visual         | [APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md](./APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md)                                                         |
| Family         | [APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md) — directional only                      |
| Reconciliation | [APZHUB-V3-SURFACE-02-RECONCILIATION.md](./APZHUB-V3-SURFACE-02-RECONCILIATION.md)                                                             |
| Surface 01     | **UNCHANGED · FROZEN**                                                                                                                         |
| Surface 03     | Holding-page recon only — [APZHUB-V3-SURFACE-03-RECONCILIATION.md](./APZHUB-V3-SURFACE-03-RECONCILIATION.md). **Not authorised to implement.** |

Do not modify `/products`. Do not implement Surface 03 until the Owner supplies and approves the APZQEP visual.

---

## Scorecard

| Record                    | Result                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| SURFACE 02 IMPLEMENTATION | **COMPLETE**                                                                                                                   |
| VISUAL CONFORMANCE        | **PASS** (written Visual 02 + Visual 01 tokens; PNG accidents not shipped)                                                     |
| DESKTOP                   | **PASS**                                                                                                                       |
| TABLET                    | **PASS**                                                                                                                       |
| MOBILE                    | **PASS**                                                                                                                       |
| ACCESSIBILITY             | **PASS**                                                                                                                       |
| NAVIGATION                | **PASS**                                                                                                                       |
| PERFORMANCE               | **PASS** (warm `/products` TTFB **0.15s**)                                                                                     |
| UNRELATED ROUTES MODIFIED | **BOUNDED chrome only** — V3 header/footer on hub `/` and exact `/products`. Homepage body not edited. Pillar pages unchanged. |
| BACKEND/DOMAIN MODIFIED   | **NO**                                                                                                                         |
| NEXT SURFACE              | **SURFACE 03 RECON COMPLETE · IMPLEMENTATION NOT AUTHORISED**                                                                  |

---

## What was built

Replaced `/products` with the locked discovery appetiser:

**Compact introduction → three Pillars → Inside APZPRD → one connected suite → closing Talk to us**

Owner constraints applied:

1. Surface 01 **not rebuilt**.
2. V3 chrome on hub **`/` and exact `/products` only**. `/products/apzprd|apzqep|apzpen` keep legacy marketing chrome.
3. Neutral APZ identity only — navy marks **P / Q / S**, white cards, `#E2E8F0` borders. **No purple/green/orange.**
4. No pricing, marketplace, trial, signup, fake metrics, or Documents.
5. Explore APZPRD / APZQEP / APZPEN → existing holding routes.
6. Closing **Talk to us** → `/contact`. No second Explore products on the page body.
7. Header **Products** uses `aria-current="page"`. Shared header still includes Sign in + Explore products (live Surface 01 chrome).

Canonical URL: `https://apzhub.com/products`. Sitemap includes that URL.

---

## Visual conformance (honest)

Matches Visual 02 / family in: section order, locked copy, three equal Pillar cards, Inside APZPRD six Products, suite points, `#F8FAFC` bands, restrained `#2563EB`.

**Deliberate differences from Image B / family thumbnails** (written locks over PNG):

| PNG                                    | Shipped                                        |
| -------------------------------------- | ---------------------------------------------- |
| Pillar purple / green                  | Common navy/slate/white                        |
| Start free trial                       | Sign in + Explore products (Surface 01 chrome) |
| Closing Explore products / Book a demo | Talk to us → `/contact`                        |
| Newsletter / social / uptime           | Omitted (Surface 01 footer)                    |
| Invented prices / metrics              | None                                           |

---

## Tests

### Unit

```bash
pnpm exec vitest run apps/web/components/marketing/v3-landing/v3-products-discovery.test.tsx apps/web/components/marketing/v3-landing/v3-landing-home.test.tsx
```

**2 passed** (discovery IA + homepage still locked).

### Playwright

```bash
PLAYWRIGHT_BROWSERS_PATH=/home/ubuntu/.cache/ms-playwright pnpm exec playwright test \
  --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzhub-v3-surface-01-landing.spec.ts \
  testing/playwright/e2e/apzhub-v3-surface-02-products.spec.ts
```

**14 passed** (Surface 01 chrome isolation retargeted to `/contact`; Surface 02 structure, pillar isolation, axe AA, palette, viewports).

Proved: `/products` h1; V3 chrome; Products current; Explore APZPRD → `/products/apzprd` (legacy chrome there); Talk to us → `/contact`; no Documents / Pricing / trial / uptime; three cards `rgb(255,255,255)` / border `rgb(226,232,240)`; skip link; heading hierarchy; axe critical/serious = 0; no overflow at 1440 / 768 / 390.

### Performance (warm, `http://127.0.0.1:3300`)

| URL         | HTTP | TTFB      |
| ----------- | ---- | --------- |
| `/products` | 200  | **0.15s** |
| `/`         | 200  | 0.18s     |

No catalogue fetch. Static page.

---

## Evidence

| File                                                                           | Viewport |
| ------------------------------------------------------------------------------ | -------- |
| [products-desktop-light.png](./evidence/surface-02/products-desktop-light.png) | 1440×900 |
| [products-tablet-light.png](./evidence/surface-02/products-tablet-light.png)   | 768×1024 |
| [products-mobile-light.png](./evidence/surface-02/products-mobile-light.png)   | 390×844  |

---

## Files touched (finite)

| File                                                                      | Why                            |
| ------------------------------------------------------------------------- | ------------------------------ |
| `apps/web/app/(marketing)/products/page.tsx`                              | Body + metadata                |
| `apps/web/components/marketing/v3-landing/v3-products-discovery.tsx`      | Surface 02 composition         |
| `apps/web/components/marketing/v3-landing/v3-products-discovery.test.tsx` | Unit                           |
| `apps/web/components/marketing/v3-landing/marketing-route-shell.tsx`      | V3 chrome on exact `/products` |
| `apps/web/components/marketing/v3-landing/v3-landing-header.tsx`          | Current-page on Products       |
| `apps/web/app/sitemap.ts`                                                 | Add `/products`                |
| `testing/playwright/e2e/apzhub-v3-surface-01-landing.spec.ts`             | Chrome control → `/contact`    |
| `testing/playwright/e2e/apzhub-v3-surface-02-products.spec.ts`            | Surface 02 E2E                 |

**Not edited:** homepage body, `[productId]` pillar/module pages, catalogue, marketplace, checkout, auth, nginx.

---

**SURFACE 02 FROZEN.** Do not modify this page.

Do not implement Pillar marketing, Marketplace, Signup, Auth, or Hub.
