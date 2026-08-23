# APZHUB V3 — Surface 01 implementation report

| Field          | Value                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Date           | 2026-08-22                                                                                        |
| Surface        | V3-01 — APZHUB Public Landing Homepage                                                            |
| Visual         | [APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md)                  |
| Reconciliation | [APZHUB-V3-SURFACE-01-RECONCILIATION.md](./APZHUB-V3-SURFACE-01-RECONCILIATION.md)                |
| Next surface   | Surface 02 implemented — see [Surface 02 report](./APZHUB-V3-SURFACE-02-IMPLEMENTATION-REPORT.md) |
| Surface 01     | **IMPLEMENTED · ACCEPTED · FROZEN**                                                               |

**Surface 01 is frozen.** Do not rebuild `/`. Do not begin Surface 02 implementation.

---

## Scorecard

| Record                    | Result                                                         |
| ------------------------- | -------------------------------------------------------------- |
| SURFACE 01 IMPLEMENTATION | **COMPLETE**                                                   |
| VISUAL CONFORMANCE        | **PARTIAL**                                                    |
| DESKTOP                   | **PASS**                                                       |
| TABLET                    | **PASS**                                                       |
| MOBILE                    | **PASS**                                                       |
| ACCESSIBILITY             | **PASS**                                                       |
| NAVIGATION                | **PASS**                                                       |
| PERFORMANCE               | **PASS** (warm) / **PARTIAL** (first compile under `next dev`) |
| UNRELATED ROUTES MODIFIED | **NO** (see layout note)                                       |
| BACKEND/DOMAIN MODIFIED   | **NO**                                                         |
| NEXT SURFACE              | **NOT STARTED**                                                |

---

## What was built

Replaced `/` with the locked appetiser:

**Hero → illustrative workspace glimpse → trust characteristics → Three Pillars → APZPRD glimpse → Why APZHUB → Closing conversion → V3 homepage footer**

Owner defaults applied:

1. Homepage **replaced**, not restyled.
2. V3 header/footer on **hub `/` only**. Other marketing routes keep the existing `MarketingHeader` / `MarketingFooter`.
3. **Pricing omitted** from Surface 01 chrome.
4. **See how it works omitted.**
5. **Talk to us** → existing `/contact` (page not redesigned).
6. Primary CTA **Explore products** → `/products`.

Locked proposition is the H1. APZHUB is the Suite. Pillars are introduced as appetisers. APZPRD products are the locked six (no Documents).

---

## Visual conformance (honest)

Matches Visual 01 in: neutral palette, navy/charcoal type, restrained APZ blue CTAs, white cards, dark footer, section order, locked copy, no colourful Pillar identities, no pricing/trial/uptime/newsletter/social claims.

**Deliberate differences from the PNG** (written/repo authority over illustrative visual content):

| PNG                                             | Shipped                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Dashboard metrics / “Good morning, Alex”        | Static labelled glimpse + caption “Illustrative composition — not live customer or product data.” |
| See how it works                                | Omitted                                                                                           |
| Pricing in header                               | Omitted                                                                                           |
| Newsletter / social / “All systems operational” | Omitted                                                                                           |
| Open integrations trust line                    | Replaced with “One connected way of working” (do not fabricate integrations)                      |
| Inter webfont                                   | System / IBM Plex stack — Inter is requested in CSS but not loaded as a network font              |
| Cookie notice                                   | Existing shared notice still appears (not part of Visual 01; not redesigned)                      |

Full-page Playwright screenshots can show the **fixed cookie bar mid-stitch**. In the browser it remains bottom-fixed. That is a screenshot artefact, not a mid-page banner.

---

## Tests

### Unit

```bash
pnpm exec vitest run apps/web/components/marketing/v3-landing/v3-landing-home.test.tsx
```

**1 passed** (proposition, Explore products → `/products`, Talk to us → `/contact`, no See how it works / Pricing / uptime / Documents).

### Playwright

```bash
PLAYWRIGHT_BROWSERS_PATH=/home/ubuntu/.cache/ms-playwright pnpm exec playwright test \
  --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzhub-v3-surface-01-landing.spec.ts
```

**7 passed** (2026-08-22, against live `http://127.0.0.1:3300` `next dev`).

Proved: `/` render; Explore products → `/products`; Talk to us → `/contact`; landing-only chrome (other routes still show Get started + theme switch); keyboard skip link; heading hierarchy; axe WCAG 2.2 AA on landing chrome (critical/serious = 0); reduced-motion emulation; no horizontal overflow at 1440 / 768 / 390; light-mode screenshots.

### Performance (measured, not animated)

Warm curl against `http://127.0.0.1:3300` after compile:

| URL         | HTTP | TTFB      | Total | Size         |
| ----------- | ---- | --------- | ----- | ------------ |
| `/`         | 200  | **0.12s** | 0.13s | 84.6 KB HTML |
| `/products` | 200  | 0.08s     | 0.08s | —            |
| `/contact`  | 200  | 0.08s     | 0.08s | —            |

Cold `next dev` compile of `/` was **~21.5s** on restart. That is toolchain first-hit cost, not catalogue SSR. Homepage does not fetch marketplace/pricing catalogues.

HTML grew vs the previous short landing (~42 KB → ~85 KB) because the appetiser is longer. Still far from the 15s marketplace path.

---

## Evidence

| File                                                                         | Viewport |
| ---------------------------------------------------------------------------- | -------- |
| [landing-desktop-light.png](./evidence/surface-01/landing-desktop-light.png) | 1440×900 |
| [landing-tablet-light.png](./evidence/surface-01/landing-tablet-light.png)   | 768×1024 |
| [landing-mobile-light.png](./evidence/surface-01/landing-mobile-light.png)   | 390×844  |

---

## Changed-file inventory

**New**

- `apps/web/components/marketing/v3-landing/v3-landing.css`
- `apps/web/components/marketing/v3-landing/v3-mark.tsx`
- `apps/web/components/marketing/v3-landing/v3-landing-header.tsx`
- `apps/web/components/marketing/v3-landing/v3-landing-footer.tsx`
- `apps/web/components/marketing/v3-landing/v3-workspace-glimpse.tsx`
- `apps/web/components/marketing/v3-landing/v3-landing-home.tsx`
- `apps/web/components/marketing/v3-landing/v3-landing-home.test.tsx`
- `apps/web/components/marketing/v3-landing/marketing-route-shell.tsx`
- `testing/playwright/e2e/apzhub-v3-surface-01-landing.spec.ts`
- `docs/v3/APZHUB-V3-SURFACE-01-IMPLEMENTATION-REPORT.md`
- `docs/v3/evidence/surface-01/*.png`

**Replaced / branched (Surface 01 only)**

- `apps/web/app/(marketing)/page.tsx` — homepage body replaced
- `apps/web/app/(marketing)/layout.tsx` — chrome switch: V3 on hub `/`, existing chrome elsewhere

**Not modified**

- `marketing-header.tsx`, `marketing-footer.tsx`
- `/products`, Pillar pages, `/contact`, Marketplace, Pricing, Signup
- Authenticated Hub, APZPRD/QEP/PEN workbenches
- RBAC, backend/domain services, global theme tokens

Layout note: the marketing layout file now contains a pathname/host branch. Non-home marketing routes still render the previous header and footer components unchanged.

---

## Limitations

- Cookie notice remains the existing shared component.
- Inter is not a loaded webfont.
- Dark mode is not a Surface 01 public authority (light only).
- First-hit `next dev` compile remains slow; warm TTFB is fast.
- During this work the long-lived `:3300` process exited after an earlier failed Playwright pass (`/products` hung / connection refused). It was restarted with `pnpm --filter @apzhub/web dev`. Subsequent tests passed and the server was confirmed listening.

---

**STOP FOR OWNER REVIEW.**
