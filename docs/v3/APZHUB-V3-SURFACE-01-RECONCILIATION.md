# APZHUB V3 — Surface 01 reconciliation — Public landing

| Field          | Value                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Status         | **REPOSITORY RECONCILIATION: COMPLETE**                                                            |
| Date           | 2026-08-22                                                                                         |
| Surface        | V3-01 — APZHUB Public Landing                                                                      |
| Visual         | [APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md)                   |
| Visual file    | [visuals/01-apzhub-public-landing-authority.png](./visuals/01-apzhub-public-landing-authority.png) |
| Implementation | **COMPLETE — AWAITING OWNER ACCEPTANCE / FREEZE**                                                  |
| Next surface   | **NOT AUTHORISED**                                                                                 |

Inspection only. No UI, route, token, or copy changes were made.

---

## Owner question: can we just replace?

**Yes — replace this surface. Do not restyle the current homepage.**

The live landing is implementation evidence, not visual authority. Patching `apps/web/app/(marketing)/page.tsx` to “look a bit more like” Visual 01 would keep the wrong IA, copy, CTAs and density.

When Owner authorises implementation, **replace the public homepage presentation** with Visual 01.

What “replace” does **not** mean:

- Do not replace the backend, RBAC, entitlements, QEP/PEN/PRD domain authorities, or authenticated shell.
- Do not replace Marketplace, Pricing, Signup, Pillar marketing pages, or the Hub as a cascade.
- Do not blindly reproduce conceptual visual elements (dashboard numbers, uptime, newsletter, social, pricing claims).
- Do not globally restyle shared `MarketingHeader` / `MarketingFooter` in a way that silently redesigns every other marketing page.

Recommended implementation boundary when authorised:

| Piece                                                                            | Action                                                                                                                   |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Homepage body (`(marketing)/page.tsx`)                                           | **REPLACE**                                                                                                              |
| Visual language of `/` (hero, pillars, APZPRD glimpse, why-suite, closing CTA)   | **REPLACE**                                                                                                              |
| Shared marketing header/footer used by `/products`, `/pricing`, `/contact`, etc. | **DO NOT CASCADE.** Prefer landing-scoped chrome for `/` only, or wait for a later chrome surface. Owner decision below. |
| Design tokens used by authenticated workbench / QEP                              | **DO NOT globally rewrite** to Inter / `#2563EB` unless scoped to the public landing surface.                            |
| Existing `/products/apzprd` etc.                                                 | **Keep as destinations** for Explore CTAs. Do not redesign those pages now.                                              |

---

## 1. Current public APZHUB landing implementation

**File:** `apps/web/app/(marketing)/page.tsx`  
**Layout:** `apps/web/app/(marketing)/layout.tsx` wraps all public marketing pages with header, footer, cookie notice.

Current homepage is a short two-block page:

1. Centred hero: “One platform for better work.”
2. Three bordered pillar cards (APZPRD / APZQEP / APZPEN) with capability lists and “Explore →”.

There is no hero illustration, no APZPRD product glimpse row, no “Why APZHUB” benefits grid, no closing conversion band.

`data-testid="public-home"` exists and should be preserved or remapped honestly when this surface is implemented (tests must still prove the real page).

---

## 2. Current routing / domain handling

| Fact                        | Repository truth                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| Live public host            | `https://apzhub.apzportal.apzor.com` → `127.0.0.1:3300`                                                |
| Hub marketing hosts in code | `apzhub.apzportal.apzor.com`, `localhost`, `127.0.0.1`                                                 |
| Commercial domains          | `apzhub.com` / `app.apzhub.com` **not wired**                                                          |
| QA/PEN brand hosts          | Declared (`apzqa.*`, `apzqep.*`, `apzpentest.*`); nginx vhosts **not provisioned** (prior V3 analysis) |
| Host rewrite                | `apps/web/lib/marketing/host-rewrite.ts` — QA/PEN hosts rewrite `/` to `/qa` or `/pentest`             |
| Auth cookies                | Single-origin; extra hosts need `BETTER_AUTH_TRUSTED_ORIGINS`                                          |

Landing Visual 01 is the **hub** homepage (`siteId === "hub"`). Implementing it on `/` of the hub host is correct. QA/PEN hosts currently serve different brand landings — **do not change those in this surface.**

Public path `/` is already in middleware `publicPaths`. No new public-route gate is required for a homepage replacement.

---

## 3. Existing design tokens and theme infrastructure

| Layer                | Location                                                                                    | Notes                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| CSS tokens           | `packages/theme/src/tokens.css`                                                             | Light: background `#f8fafc`, foreground `#0f172a`, surface white, border `#e2e8f0`, primary **`#1d4ed8`**      |
| Visual 01 primary    | `#2563EB`                                                                                   | Close but **not identical** to live `--color-primary`                                                          |
| Visual success       | `#16A34A`                                                                                   | Live success was darkened to `#15803d` for WCAG AA on white. Do not revert contrast for visual match.          |
| Marketing type scale | `--marketing-h1` 40px, display ~52px                                                        | Visual 01 H1 is **56/64**. Larger than current marketing tokens.                                               |
| Radius               | marketing card 10px, control 8px                                                            | Visual: cards **12px**, buttons **8px**                                                                        |
| Font                 | `--font-sans`: IBM Plex Sans; marketing display forced to IBM Plex Sans Condensed in layout | Visual 01: **Inter or similar**                                                                                |
| Dark theme           | `.dark` in tokens + `ThemeToggle` on marketing header                                       | Visual 01: **light mode is initial public authority**                                                          |
| Root layout          | `apps/web/app/layout.tsx`                                                                   | `ThemeProvider` + `AuthProvider` wrap **entire app** including marketing. `dynamic = "force-dynamic"` on root. |

Reuse the token **system** (CSS variables, no hardcoded one-offs in random files). Do not treat current values as V3 visual authority. Scope any V3 landing token overrides to the public landing surface so authenticated QEP navy chrome is not rewritten.

---

## 4. Reusable pieces

These may be reused **as infrastructure**, not as visual authority:

| Piece                                                                                | Why reuse                                     |
| ------------------------------------------------------------------------------------ | --------------------------------------------- |
| `(marketing)/layout.tsx` route group                                                 | Correct public shell boundary                 |
| `resolveMarketingSiteFromHost` / hub site id                                         | Host-aware marketing                          |
| Destinations `/products`, `/products/apzprd`, `/products/apzqep`, `/products/apzpen` | Real Pillar marketing routes for Explore CTAs |
| `/login`                                                                             | Real authentication entry                     |
| `/contact`                                                                           | Real contact **route** (see §13 for honesty)  |
| `/legal/*`                                                                           | Real legal pages for footer legal column      |
| Cookie notice                                                                        | Existing consent surface                      |
| Lucide (platform standard)                                                           | Iconography                                   |
| Semantic HTML + Tailwind + CSS variables                                             | Stack                                         |

Primitives such as `@apzhub/ui` `Button` / `Input` are workbench-oriented. Landing CTAs can be simple links styled to Visual 01; do not pull shell/header/sidebar/command-palette into marketing.

---

## 5. Do not reuse (perpetuates the experience V3 is replacing)

| Piece                                                          | Why not                                                                                                                                                   |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current `(marketing)/page.tsx` copy, IA, and three-card layout | Wrong proposition, wrong CTAs, developer-leaning lists, no appetiser structure                                                                            |
| Current hub `MarketingHeader` chrome as visual match           | Brand shows **“APZ”** not “APZHUB”; primary CTA **Get started** → `/register`; `ThemeToggle` on public header; no Resources/Company; hover-only mega-menu |
| Current `MarketingFooter` as visual match                      | Light surface footer; “Powered by APZHUB”; no status/newsletter/social — and must not gain fake status/newsletter                                         |
| `MarketingMetric`                                              | Invites fabricated statistics                                                                                                                             |
| `MarketingPillarCard` hover-primary treatment                  | Fine as code, wrong density/copy if kept as the page                                                                                                      |
| Authenticated `DesktopShell` / workbench dashboard             | Visual glimpse is **illustration only**                                                                                                                   |
| QEP/PEN/PRD workbench views as the hero                        | Wrong surface; information-dense                                                                                                                          |
| Colourful product cards / QEP green / PEN purple               | Forbidden by Visual 01                                                                                                                                    |
| OSS engine names (Plane, Kimai, Zammad, n8n, …)                | Customers buy APZ products, not engines                                                                                                                   |

---

## 6. Current public navigation (hub)

From `apps/web/lib/marketing/sites.ts` hub config:

| Current                                                      | Visual 01                                                                                 |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Products → `/products`                                       | Products (dropdown in visual)                                                             |
| Solutions → `/solutions` + children APZQEP / APZPEN / APZPRD | Solutions                                                                                 |
| _(absent)_                                                   | Resources                                                                                 |
| Pricing → `/pricing`                                         | Pricing                                                                                   |
| _(absent)_                                                   | Company                                                                                   |
| Sign in → `/login`                                           | Sign in                                                                                   |
| **Get started** → `/register` (header) and hero              | Header primary: **Explore products**; hero primary: **Explore APZHUB** / Explore products |
| Theme toggle                                                 | Not in Visual 01; light-first                                                             |

`/resources` exists (placeholder “coming soon” list). `/about` exists (Company-adjacent). There is **no** `/company` route.

Header hover menus are mouse-enter only — weak keyboard behaviour. A V3 landing header, if in scope, must be keyboard-accessible.

---

## 7. Authentication entry route

| Route       | Role                                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `/login`    | Public sign-in. BetterAuth. Unauthenticated users are redirected here from protected paths.                       |
| `/register` | Self-serve registration; gated by `NEXT_PUBLIC_ALLOW_SELF_SERVE_REGISTER` / `NEXT_PUBLIC_ALLOW_DEV_REGISTRATION`. |
| Post-login  | Typically `/workspace/home` (not this surface).                                                                   |

Visual 01 **Sign in** maps cleanly to `/login`.

Visual 01 does **not** put Get Started / Start trial on the homepage. Current header **Get started → `/register`** must not be preserved on `/` merely because it exists.

---

## 8. Current Pillar / Product routes

Real destinations for homepage CTAs:

| CTA              | Existing route     | Page today                                                 |
| ---------------- | ------------------ | ---------------------------------------------------------- |
| Explore products | `/products`        | Catalogue of three suites                                  |
| Explore APZPRD   | `/products/apzprd` | APZPRD detail (includes **Documents** as a seventh module) |
| Explore APZQEP   | `/products/apzqep` | QEP detail (test/source/delivery language)                 |
| Explore APZPEN   | `/products/apzpen` | PEN detail                                                 |
| Solutions index  | `/solutions`       | Three-discipline cards                                     |

Those pages are **not** this surface. Homepage links may land on them. Their copy still conflicts with locked V3 positioning (see §12) — that is a later visual, not a reason to delay replacing `/`.

Module routes also exist (`/products/projects`, `/products/time`, …). Homepage APZPRD glimpse should not expand into six product landings.

---

## 9. Responsive infrastructure

- Tailwind breakpoints in use; marketing header hides desktop nav below `md`, shows a Menu button.
- Marketing sections: `px-4 py-16 sm:px-8 sm:py-20`, `max-w-6xl` (~1152px). Visual 01: max **1200–1280px**, section padding **80–100px** desktop.
- Visual 01: mobile `<640`, tablet `640–1024`, desktop `>1024`.
- No dedicated mobile composition for the current homepage (centred stack only).
- Root `force-dynamic` applies to marketing too.

When implemented: mobile composition of Visual 01 (stacked hero, no shrunk desktop illustration, collapsing nav), not a scaled desktop.

---

## 10. Accessibility implications

Current gaps relevant to a replacement:

| Topic                                | Observation                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Header dropdowns                     | Hover-only; `aria-expanded` present but no keyboard/focus strategy                                  |
| Theme toggle on public header        | Extra control; Visual 01 is light-first                                                             |
| Contrast                             | Live success/warning tokens were already darkened vs Visual 01 greens/oranges — keep AA             |
| Heading hierarchy                    | Current home: one `h1` then three `h2`s — acceptable skeleton                                       |
| Cookie notice                        | Must remain operable                                                                                |
| `suppressHydrationWarning` on header | Existing hydration workaround; do not spread it                                                     |
| Illustration                         | Must be decorative (`alt=""` or CSS) so screen readers are not read fake “Alex / 12 tasks” as facts |

V3-01 must meet WCAG 2.2 AA, visible focus, semantic HTML, reduced-motion. Accessibility is not a later cleanup.

---

## 11. Public-page performance issues

Measured 2026-08-22 against live hub (`docs/v3/APZHUB-V3-FULL-SAAS-RECONCILIATION.md`):

| URL            | Result                                        |
| -------------- | --------------------------------------------- |
| `/` landing    | **~0.19s TTFB**, ~42 KB HTML — currently fast |
| `/marketplace` | **~15.4s TTFB**                               |
| `/pricing`     | **30s timeout**                               |

Implications for Surface 01:

- Replacing `/` must **keep landing fast**. Do not import marketplace/pricing catalogue SSR into the homepage.
- Do not fetch billing catalogue, entitlements, or health for decorative footer status.
- Hero illustration must be static (SVG/image), not a live dashboard.
- Root `force-dynamic` and `AuthProvider` on every page are existing costs; do not add more client JS (theme toggle, hover menus) beyond what this surface needs.
- Header **Pricing** link, if kept, must not cause the homepage itself to wait on `/pricing`.

Do not hide slowness with animation.

---

## 12. Existing marketing copy that conflicts with this authority

| Current copy                                                                                                           | Conflict                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| “One platform for better work.”                                                                                        | Replaced by locked **One workspace. Everything your organisation needs to get work done.**     |
| “Productivity · Quality Engineering · Security Testing”                                                                | Positions APZHUB as testing/security-dev. Visual 01 is organisation/work first.                |
| “Run work. Test software. Secure what you build.”                                                                      | Developer-suite framing. Forbidden as APZHUB homepage positioning.                             |
| Hero CTA **Get Started** → `/register`                                                                                 | Visual primary is **Explore products**. No trial/pricing claims.                               |
| APZPRD items include **Documents**                                                                                     | Locked APZPRD products are six names **without Documents**.                                    |
| APZQEP items: Automation, Source context, Release readiness                                                            | Homepage should use locked appetiser lines, not the full domain model.                         |
| APZPEN: “Penetration testing” as the whole pillar                                                                      | Visual 01: **Strengthen the security** / security risk — introductions only.                   |
| Header brand **APZ**                                                                                                   | Visual: **APZHUB**                                                                             |
| About page: “Enterprise operating platform for assurance”; APZQA / APZPenTest brands; Documents in productivity bundle | Not this surface, but linked chrome must not pull that copy onto `/`.                          |
| Footer: “Quality and security decisions remain human…”                                                                 | Honest; keep only if it still fits a calm commercial footer. Do not add fake uptime beside it. |

---

## 13. Visual / domain assumptions the repository does not support

| Visual / instruction assumption        | Repository truth                                                                                            | Required treatment                                                                                                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unified dashboard with metrics         | No public “Good morning, Alex” product. Fake numbers.                                                       | **Illustration only.** No live data. No implied features that are not real.                                                                                                                       |
| Header Pricing                         | `/pricing` exists; live TTFB timeout; Owner pricing decision gate still **IN FORCE** (engineering stopped). | Link may exist as navigation to an existing route. **Do not** add pricing claims, plans, or “from £x” on the homepage. Owner may omit Pricing from V3-01 chrome until that surface is authorised. |
| “All systems operational”              | `/api/health` is an engineering health endpoint, not a customer status page. No public status product.      | **Do not ship** this claim.                                                                                                                                                                       |
| Newsletter “Stay updated”              | No public subscribe API/UI in marketing.                                                                    | **Do not ship.**                                                                                                                                                                                  |
| Social icons                           | No official marketing social URLs in the marketing layer.                                                   | **Do not invent profiles.**                                                                                                                                                                       |
| Talk to us                             | `/contact` exists; submit is **client-side only** (`setSent(true)`), not a CRM.                             | May link to `/contact` if copy stays honest (inquiry form, not “we will call you from Salesforce”).                                                                                               |
| See how it works                       | **No route.**                                                                                               | Owner must name a destination (e.g. omit, in-page anchor, `/about`, or a later surface). Do not invent a product tour.                                                                            |
| Resources / Company                    | `/resources` (coming soon), `/about` (not named Company)                                                    | Destinations OK if labelled truthfully; do not build those pages now.                                                                                                                             |
| Open integrations (trust bar)          | Integrations exist internally (engines behind adapters). Public “open integrations” can overclaim.          | Prefer **omit** or keep as a generic benefit **without naming vendors or implying a marketplace of connectors.**                                                                                  |
| APZPRD six products vs catalogue seven | Catalogue and APZPRD page still list **Documents**.                                                         | Homepage follows **locked six**. Do not add Documents on V3-01. Do not silently delete Documents from later product pages in this surface.                                                        |
| Explore APZHUB vs Explore products     | Visual hero shows “Explore APZHUB”; instruction locks primary **Explore products**.                         | Prefer the **written instruction** (`Explore products` → `/products`) unless Owner clarifies.                                                                                                     |
| Inter 56/64 H1                         | IBM Plex + smaller marketing scale                                                                          | Landing-scoped type is allowed; do not retoken the authenticated shell.                                                                                                                           |
| Get Started / register                 | Register exists but is env-gated.                                                                           | Not a homepage primary CTA under this visual.                                                                                                                                                     |

---

## Owner decisions required before implementation

These are the only blockers. They are not an implementation inventory.

| ID    | Decision                                       | Suggested default if Owner agrees                                                                                         |
| ----- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| S1-D1 | Replace homepage body rather than restyle it?  | **Yes. Replace.**                                                                                                         |
| S1-D2 | Is header/footer in V3-01 scope, or body only? | **Landing-scoped chrome on `/` only.** Leave other marketing pages on current chrome until their surfaces are authorised. |
| S1-D3 | Keep Pricing in the landing header?            | **Omit from V3-01 chrome** until Pricing surface is authorised, _or_ keep a quiet link with no claims.                    |
| S1-D4 | Destination for **See how it works**           | **Omit** until a real page exists, unless Owner points it at `/about`.                                                    |
| S1-D5 | **Talk to us**                                 | Link `/contact`; no newsletter; no fake SLA.                                                                              |
| S1-D6 | Hero primary label                             | **Explore products** → `/products` (written instruction over mock “Explore APZHUB”).                                      |

---

## Status record

| Record                    | Value              |
| ------------------------- | ------------------ |
| LANDING VISUAL 01         | **LOCKED**         |
| REPOSITORY RECONCILIATION | **COMPLETE**       |
| IMPLEMENTATION            | **NOT STARTED**    |
| NEXT SURFACE              | **NOT AUTHORISED** |

**STOP FOR OWNER REVIEW.**

Do not implement until Owner authorises Surface 01 implementation after this review.
