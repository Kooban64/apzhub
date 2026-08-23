# APZHUB V3 — Wave 2 implementation report

| Field     | Value                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Date      | 2026-08-22                                                                                                                   |
| Wave      | **2 — Customer acquisition**                                                                                                 |
| Status    | **CLOSED · ACCEPTED · FROZEN**                                                                                               |
| Authority | [APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md) |
| Wave 1    | **ACCEPTED · CLOSED · FROZEN**                                                                                               |
| Wave 3    | Authentication family — authorised separately                                                                                |
| Evidence  | [evidence/wave-02/](./evidence/wave-02/)                                                                                     |

Owner accepted Wave 2 on 2026-08-22. The acquisition journey is frozen:

```text
Selection → Account → Organisation → Plan → Payment → Complete
```

Do not reopen Wave 1 to display quoted checkout prices. Catalogue `amountCents` may be null; checkout obtains an authoritative quote; published price-book overlays may supply the commercial price; the client must never manufacture pricing.

---

## Scorecard

| Record                   | Result                                                                            |
| ------------------------ | --------------------------------------------------------------------------------- |
| WAVE 2 IMPLEMENTATION    | **COMPLETE** (pending Owner visual acceptance)                                    |
| JOURNEY ORDER (C1)       | **PASS** — Organisation before payment                                            |
| COMMERCIAL ENTRY         | **PASS** — `/account` with cart; generic `/register` is not the CTA               |
| INVALID INTENT           | **PASS** — `/account` without selection fails honestly                            |
| QUOTE AUTHORITY          | **PASS** — checkout uses `POST /api/v1/commerce/quote`; no client-invented totals |
| NULL-PRICE PATH          | **IMPLEMENTED** — UI stops at Talk to us when quote `pricing_unavailable`         |
| THIS ENVIRONMENT         | Quote is **published**, not null (see discovery below)                            |
| FAILED/CANCELLED PAYMENT | **PASS** — cancel page does not activate anything                                 |
| ENTITLEMENT WITHOUT PAY  | **PASS** — existing ITN/unit tests; checkout create does not grant                |
| ORG ISOLATION            | **UNCHANGED** — session tenant + organisationId intent (not redesigned)           |
| WAVE 1 REGRESSION        | **PASS**                                                                          |
| A11Y / VIEWPORTS         | **PASS** — axe AA on account; desktop/tablet/mobile overflow                      |
| NEXT WAVE                | **STOP — Wave 3 not started**                                                     |

---

## Discovery: what happens when price is “null”

Wave 1 treated `PACKAGE_CATALOGUE.amountCents` as **null**, so public pages used Talk to us.

Wave 2 asked the **payment authority** (`POST /api/v1/commerce/quote`) instead of guessing.

**This environment’s quote for `pkg.apzqep.starter` (ZA, 1 seat) is published:**

```text
layer: published
priceSource: country_fixed
unitAmountCents: 29900   → R 299.00
taxCents: 4485           → R 44.85 (15%)
totalCents: 34385        → R 343.85
```

Catalogue row amounts can still be null while the **price-book overlay** supplies an authoritative checkout total. Wave 2 therefore **does not force Talk to us** when a quote succeeds, and **does not send PayFast** when quote returns `pricing_unavailable`.

Wave 1 public pages were not reopened to display these amounts.

---

## Exact routes changed

| Route                      | Change                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `/selection`               | Bounded Wave 2 entry: **Continue** → `/account` with cart. Talk to us retained.            |
| `/account`                 | **New.** V3 commercial account. Requires selection. Existing users Sign in → organisation. |
| `/register`                | Cart query **redirects to `/account`**. Bare `/register` is not the commercial CTA.        |
| `/onboarding/organisation` | V3 organisation UX. Same `POST /api/v1/commerce/onboarding/organisation`.                  |
| `/pricing/checkout`        | V3 plan confirmation. Quote-driven amount. Pay only after `quote.ok`.                      |
| `/checkout/processing`     | V3 confirming-payment UX. Does not claim success.                                          |
| `/checkout/fail`           | V3 cancelled/unsuccessful UX. Nothing activated.                                           |
| `/checkout/success`        | V3 completion. **Continue to APZHUB** → `/workspace/home` (Wave 4 Hub not redesigned).     |
| `/onboarding/welcome`      | V3 welcome. Lists only reported active products. Continue to APZHUB.                       |

Payment architecture, PayFast ITN, entitlements, and RBAC were **not** replaced.

---

## Screenshots

| Step              | File                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Selection         | [selection-desktop-light.png](./evidence/wave-02/selection-desktop-light.png)                 |
| Account           | [account-desktop-light.png](./evidence/wave-02/account-desktop-light.png)                     |
| Organisation      | [organisation-desktop-light.png](./evidence/wave-02/organisation-desktop-light.png)           |
| Plan / checkout   | [checkout-plan-desktop-light.png](./evidence/wave-02/checkout-plan-desktop-light.png)         |
| Payment cancelled | [payment-cancelled-desktop-light.png](./evidence/wave-02/payment-cancelled-desktop-light.png) |
| Success           | [success-desktop-light.png](./evidence/wave-02/success-desktop-light.png)                     |
| Welcome           | [welcome-desktop-light.png](./evidence/wave-02/welcome-desktop-light.png)                     |

Tablet/mobile: account + checkout-plan.

---

## Certification proofs

| Proof                     | How                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Existing user path        | `/account?package=…` Sign in `callbackUrl` includes `/onboarding/organisation` + cart                          |
| New customer path         | Selection Continue → `/account` → organisation → `/pricing/checkout`                                           |
| Invalid commercial intent | `/account` with no cart: choose marketplace / Talk to us; no signup form                                       |
| Quote / price             | Checkout UI matches live quote; PayFast form only after successful create                                      |
| Successful payment        | Unit: `commerce-activation.test.ts` — entitlements only after verified ITN                                     |
| Failed/cancelled payment  | `/checkout/fail?payfast=cancel` — “Nothing was activated.” Unit: bad signature / amount mismatch grant nothing |
| Organisation isolation    | Unchanged domain: checkout/provision bind to session tenant                                                    |
| Selection integrity       | Cart query + `sessionStorage` (`commerce-cart` v2); server never trusts cart for AuthZ                         |

A live PayFast card capture was **not** fabricated. Activation proof is the existing ITN tests plus UI that will not show success from a cancelled return.

---

## Tests

```bash
pnpm exec vitest run \
  apps/web/components/marketing/v3-landing/v3-wave-02-acquisition.test.tsx \
  apps/web/lib/commercial/commerce-quote.test.ts \
  apps/web/lib/commercial/commerce-activation.test.ts \
  apps/web/lib/commercial/commerce-cart.test.ts

pnpm exec playwright test --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzhub-v3-wave-02-customer-acquisition.spec.ts \
  testing/playwright/e2e/apzhub-v3-wave-01-public-commercial.spec.ts
```

**Unit:** 25 related tests passed (family + cart + quote + activation).  
**Playwright Wave 2:** **10 passed.**  
**Playwright Wave 1 (prior run in this wave):** **6 passed.**

---

## Factual deviations / gaps

1. **Email verification (C4)** is still not enforced in BetterAuth (`requireEmailVerification: false`). Wave 2 did not implement the Auth family or production cutover. Account copy does not fake a verification gate that the domain does not apply.
2. **Self-serve registration** remains flag-gated. When flags are off, `/account` with a cart shows Talk to us + Sign in.
3. **Authenticated Hub** is still `/workspace/home`. Wave 4 owns that redesign.
4. **Sign In chrome** is still the pre-V3 auth layout. Wave 3 owns the auth family. Acquisition pages use V3 marketing chrome; the login form itself was not restyled.
5. Wave 1 marketplace still says catalogue amounts are unset; checkout now shows overlay totals. That split is **repository truth**, not a Wave 1 defect to reopen.

---

## Owner-recorded commercial pricing authority

- Catalogue `amountCents` may be null.
- Checkout obtains an authoritative quote from the existing commerce quote service.
- Published price-book overlays may provide the actual commercial price.
- Client/UI must never manufacture pricing.
- `pricing_unavailable` must fail honestly and must not open payment.
- Failed/cancelled payment must not create entitlement.
- Successful commercial state derives from authoritative payment/provisioning behaviour.

Do not “fix” Wave 1 by hardcoding quoted amounts (including R299) onto marketing pages.

Existing `/workspace/home` remains the temporary post-success destination until Wave 4.

---

## Wave 2 certification status

**CLOSED · ACCEPTED · FROZEN.**

```text
WAVE 1:
CLOSED · ACCEPTED · FROZEN

WAVE 2:
CLOSED · ACCEPTED · FROZEN

WAVE 3:
NOT PART OF THIS REPORT
```
