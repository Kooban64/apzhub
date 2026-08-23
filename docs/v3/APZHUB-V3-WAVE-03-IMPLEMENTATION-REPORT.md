# APZHUB V3 — Wave 3 implementation report

| Field     | Value                                     |
| --------- | ----------------------------------------- |
| Date      | 2026-08-22                                |
| Wave      | **3 — Authentication experience**         |
| Status    | **CLOSED · ACCEPTED · FROZEN**            |
| Authority | Owner acceptance of Wave 3 (2026-08-22)   |
| Wave 1    | **ACCEPTED · CLOSED · FROZEN**            |
| Wave 2    | **ACCEPTED · CLOSED · FROZEN**            |
| Wave 3    | **ACCEPTED · CLOSED · FROZEN**            |
| Wave 4    | Authorised separately — see Wave 4 report |
| Evidence  | [evidence/wave-03/](./evidence/wave-03/)  |

Owner accepted and froze the complete authentication family on 2026-08-22.

The production BetterAuth cutover is **not a Wave 3 failure**. It is correctly deferred because this runtime is staging. Do not point the staging runtime at `app.apzhub.com`. Preserve the production configuration pack for the dedicated production runtime.

---

## Scorecard

| Record                              | Result                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| W3-01 Visual family                 | **PASS** — one compact APZHUB card; no split marketing panel; no Pillar colours; no BetterAuth branding                        |
| W3-02 Sign in                       | **PASS** — email/password only; Forgot password; no generic Create account                                                     |
| W3-03 Email verification            | **PASS** — C4 `requireEmailVerification: true`; required / success / invalid / expired; resend is honest                       |
| W3-04 Forgot password               | **PASS** — same public result whether or not the address exists                                                                |
| W3-05 Reset password                | **PASS** — missing / invalid / expired / used states; 8 chars + letter + number retained                                       |
| W3-06 Customer invitation           | **PASS** — still `/invite/[token]` (C6); org name only when safely available; no RBAC IDs                                      |
| W3-07 Existing account + invite     | **PASS** — one identity; sign in; accept; invite consumed                                                                      |
| W3-08 Invalid / expired invite      | **PASS** — generic copy; no organisation/user leak                                                                             |
| W3-09 Return destinations           | **PASS** — relative callbacks only; open redirects rejected                                                                    |
| W3-10 BetterAuth production cutover | **BLOCKED** — this runtime is staging (see below)                                                                              |
| W3-11 Security certification        | **PASS** with the proofs listed                                                                                                |
| W3-12 Experience certification      | **PASS** — desktop / tablet / mobile / keyboard / axe WCAG 2.2 AA / light family (forced-dark still uses the light V3 surface) |
| Wave 1 + 2 regression               | **PASS**                                                                                                                       |

---

## What was reused

Existing BetterAuth email/password, verification table, reset tokens, SMTP mailer, commerce invite ledger, and `/workspace/home` as the post-auth destination. No new identity architecture, RBAC, OAuth, or Hub.

---

## Exact routes

| Route                             | Role                                                                                                                               |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/login`                          | Production Sign in. Email/password. Forgot password. No generic registration CTA.                                                  |
| `/verify`                         | Required / success / invalid / expired. Resend uses BetterAuth `send-verification-email`. No client-side “I am verified” continue. |
| `/forgot-password`                | Neutral public result.                                                                                                             |
| `/reset-password`                 | Valid token reset; missing / invalid / expired / used.                                                                             |
| `/invite/[token]`                 | C6 customer invitation. Moved into the auth family chrome.                                                                         |
| `/register?callbackUrl=/invite/…` | Invitee account creation only (not commercial `/account`). Existing email is directed to Sign in.                                  |
| `/account`                        | Unchanged Wave 2 commercial signup, now continues to `/verify` (C4).                                                               |

Commercial account creation remains the Wave 2 `/account` journey.

Post-success destination remains `/workspace/home` until Wave 4.

---

## C4 — Email verification

`packages/auth/src/server.ts` now has:

- `requireEmailVerification: true`
- `sendOnSignUp: true`
- `autoSignInAfterVerification: true`

Wave 2 `/account` no longer skips verification. After signup the customer lands on `/verify`. Continue is shown only after BetterAuth has verified (`status=verified`).

Unverified sign-in is sent to `/verify`. SMTP remains required in real environments; missing SMTP fails the send honestly. E2E hooks may capture the transactional URL without logging it.

---

## Invitation (C6 / W3-06–08)

Public `GET /api/v1/commerce/invites/[token]` no longer returns `organisationId` or `personaRoleId`. Invalid tokens return a generic 404. The UI says only “not valid or has expired.”

Where a matching platform tenant name exists and is not an identifier, the page names the Organisation. Otherwise it says “an organisation on APZHUB.”

An invitation to an existing email does not create a second BetterAuth user. The recipient signs in and accepts. Accept consumes the token.

---

## W3-10 — BetterAuth production cutover

**BLOCKED WITH REASON — this runtime is staging.**

Live environment values:

```text
APP_URL / NEXT_PUBLIC_APP_URL / BETTER_AUTH_URL =
  https://apzhub.apzportal.apzor.com
```

Applying `https://app.apzhub.com` here would collapse staging into production authority. Owner instruction: preserve staging; if cutover cannot be completed safely, report the blocker rather than partially migrating auth URLs.

Production cutover pack (do not apply on staging) is recorded in `.env.production.example`:

```text
APP_URL=https://app.apzhub.com
NEXT_PUBLIC_APP_URL=https://app.apzhub.com
BETTER_AUTH_URL=https://app.apzhub.com
BETTER_AUTH_TRUSTED_ORIGINS=https://app.apzhub.com,https://apzhub.com,https://www.apzhub.com
```

Cookies remain `httpOnly`, `SameSite=lax`, `path=/`, `secure` in production. **No `Domain=.apzhub.com`.** No APZPRD / APZQEP / APZPEN app-host sessions. `auth.apzhub.com` stays a reserved redirect, not an auth host.

When a dedicated production runtime exists, apply that file as **one** change: auth base URL, verification/reset/invite links, trusted origins, transactional email bases, cookie flags. Do not weaken SameSite.

---

## Screenshots

| Surface                          | File                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| Sign in                          | [sign-in-desktop-light.png](./evidence/wave-03/sign-in-desktop-light.png)                 |
| Forgot password                  | [forgot-password-desktop-light.png](./evidence/wave-03/forgot-password-desktop-light.png) |
| Reset (missing)                  | [reset-missing-desktop-light.png](./evidence/wave-03/reset-missing-desktop-light.png)     |
| Reset (expired)                  | [reset-expired-desktop-light.png](./evidence/wave-03/reset-expired-desktop-light.png)     |
| Verify required                  | [verify-required-desktop-light.png](./evidence/wave-03/verify-required-desktop-light.png) |
| Verify success                   | [verify-success-desktop-light.png](./evidence/wave-03/verify-success-desktop-light.png)   |
| Invalid invitation               | [invite-invalid-desktop-light.png](./evidence/wave-03/invite-invalid-desktop-light.png)   |
| Forced dark (family stays light) | [sign-in-desktop-forced-dark.png](./evidence/wave-03/sign-in-desktop-forced-dark.png)     |

Tablet and mobile captures exist for Sign in, Forgot, Reset missing, Verify required, and Invalid invitation.

The family is light-first, matching Waves 1–2. Dark preference does not introduce a second theme.

---

## Tests

```bash
pnpm exec vitest run \
  packages/auth/src/callback-url.test.ts \
  packages/auth/src/session-policy.test.ts \
  packages/auth/src/production-cutover-pack.test.ts \
  packages/platform-security/src/traffic-governance/traffic-governance.test.ts \
  apps/web/lib/api/v1/handlers/commerce-invite.test.ts \
  apps/web/components/marketing/v3-landing/v3-wave-03-auth-family.test.tsx

pnpm exec playwright test --config testing/playwright/playwright.config.ts \
  testing/playwright/e2e/apzhub-v3-wave-03-authentication.spec.ts \
  testing/playwright/e2e/apzhub-v3-wave-02-customer-acquisition.spec.ts \
  testing/playwright/e2e/apzhub-v3-wave-01-public-commercial.spec.ts
```

**Unit:** callback sanitisation, session cookies (no parent `Domain`), production URL pack, traffic policy includes `request-password-reset` / `send-verification-email`, public invite payload without RBAC IDs, Sign in family (no BetterAuth, no generic register).

**Playwright Wave 3:** **12 passed.**  
**Playwright Wave 2 (this programme):** **10 passed.**  
**Playwright Wave 1 (this programme):** **6 passed.**

Security proofs in Playwright: invalid credentials; verification required after signup; invalid verify-email token; reset/verify invalid/expired/used UI; neutral forgot-password; invalid invite; existing-account invite with user-count remaining 1; no open redirect to `evil.example`; httpOnly session cookie; axe WCAG 2.2 AA on the family.

Tokens are not written into evidence screenshots.

---

## Factual deviations / gaps

1. **Production BetterAuth cutover is blocked** on this staging host. The production pack is ready; it has not been applied here.
2. The file-ledger invite organisation may not exist in Postgres. Accept still consumes the commerce invite; tenant switch is best-effort so C5 is not redesigned here.
3. Invite tokens have no TTL in the current ledger. Used/unknown tokens share the generic invalid/expired message (safer than leaking “already accepted”).
4. Demo Quick Login remains only when demo personas are enabled (non-production). It is not a public authentication method.
5. Auth family is light-only, like Waves 1–2.

---

## Wave 3 certification status

**CLOSED · ACCEPTED · FROZEN.**

```text
WAVE 1: CLOSED · ACCEPTED · FROZEN
WAVE 2: CLOSED · ACCEPTED · FROZEN
WAVE 3: CLOSED · ACCEPTED · FROZEN

BETTERAUTH PRODUCTION AUTHORITY:
CORRECTLY DEFERRED — this runtime is staging (apzhub.apzportal.apzor.com).
Do not flip BETTER_AUTH_URL to app.apzhub.com here.
Production pack is .env.production.example.
```
