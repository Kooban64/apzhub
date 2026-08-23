# APZHUB V3 — Commercial domain reconciliation

| Field      | Value                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| Status     | **REPOSITORY RECONCILIATION: COMPLETE**                                                                |
| Date       | 2026-08-22                                                                                             |
| Authority  | [APZHUB-V3-COMMERCIAL-DOMAIN-AND-DNS-AUTHORITY.md](./APZHUB-V3-COMMERCIAL-DOMAIN-AND-DNS-AUTHORITY.md) |
| Mode       | Inspection only. **No DNS, nginx, TLS, cookie, or routing changes.**                                   |
| Surface 01 | Not reopened                                                                                           |
| Surface 02 | **NOT STARTED**                                                                                        |

---

## Verdict

| Layer                                | State                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------- |
| Intended commercial namespace        | **LOCKED** (`apzhub.com` / `apzprd.com` / `apzqep.com` / `apzpen.com`) |
| Apex + sampled wildcard DNS          | Resolves to this host (`32.192.31.113`)                                |
| nginx `server_name` for those hosts  | **Absent**                                                             |
| Valid TLS for those hosts            | **Absent** (HTTPS presents a **wrong** certificate)                    |
| Authenticated split `app.apzhub.com` | **Not wired**                                                          |
| Cross-root-domain cookies            | **Impossible** with ordinary cookies — do not attempt                  |

DNS proves the namespace. It does **not** prove that `app.*`, `auth.apzhub.com`, or the apex marketing sites are live services.

---

## 1. Current hostname routing

**Live customer-reachable APZHUB today**

| Host                                                   | Backend                                                 | Role                                                               |
| ------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------ |
| `apzhub.apzportal.apzor.com`                           | host nginx `05-apzhub-platform.conf` → `127.0.0.1:3300` | **Infrastructure / staging public host** — not commercial identity |
| `localhost` / `127.0.0.1:3300`                         | Next.js directly                                        | Development                                                        |
| `apzportal.apzor.com` and most `*.apzportal.apzor.com` | gateway `:8080`                                         | **Legacy stack** — not APZHUB V3                                   |

**In application code** (`apps/web/lib/marketing/sites.ts` + `host-rewrite.ts`):

| Declared host                                              | Marketing site               | nginx vhost         |
| ---------------------------------------------------------- | ---------------------------- | ------------------- |
| `apzhub.apzportal.apzor.com`                               | hub                          | **Present**         |
| `apzqa.apzportal.apzor.com` / `apzqep.apzportal.apzor.com` | qa → rewrite `/qa`           | **Not provisioned** |
| `apzpentest.apzportal.apzor.com`                           | pentest → rewrite `/pentest` | **Not provisioned** |

No `apzhub.com` / `apzprd.com` / `apzqep.com` / `apzpen.com` / `app.*` / `auth.apzhub.com` appear in nginx `sites-enabled`.

`resolveMarketingSiteFromHost` treats unknown hosts as **hub**. If commercial apex traffic ever reached `:3300` today, it would serve the APZHUB hub experience — still without a matching TLS name.

---

## 2. Reverse proxy configuration

Host nginx is the live edge (not Caddy).

- Exact vhost: `/etc/nginx/sites-enabled/05-apzhub-platform.conf`
  - `server_name apzhub.apzportal.apzor.com`
  - HTTP → HTTPS 301
  - HTTPS proxies to `127.0.0.1:3300` with `Host`, `X-Forwarded-Proto`, WebSocket upgrade
- Caddy files under `infrastructure/caddy/` exist for optional compose (`APZHUB_HOSTNAME`). They are **not** the live public edge. Default Caddy maps 3080/3443 for coexistence.

HTTP `:80` for an unmatched `Host` (including `apzhub.com`) currently **301s to `https://$host/`**. HTTPS `:443` for those names does **not** have a matching vhost.

---

## 3. TLS / certificate handling

Measured 2026-08-22:

| Check                                 | Result                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `https://apzhub.com`                  | TCP connects; cert **CN=`apzauth.apzportal.apzor.com`** — **name mismatch**. Not a valid commercial site.                                     |
| Let's Encrypt live names on this host | All `*.apzportal.apzor.com` (plus apex `apzportal.apzor.com`). **No** `apzhub.com` / `apzprd.com` / `apzqep.com` / `apzpen.com` certificates. |
| Dedicated APZHUB cert                 | `apzhub.apzportal.apzor.com` only                                                                                                             |
| `*.apzportal.apzor.com` wildcard      | Documented **expired**; do not use for APZHUB                                                                                                 |

There is **no** wildcard certificate for `*.apzhub.com` (or the other three commercial roots). HTTP-01 can issue apex + explicit names. A commercial wildcard (`*.apzhub.com`) needs **DNS-01**.

---

## 4. Wildcard certificate availability

| Zone                                             | DNS wildcard                            | TLS wildcard |
| ------------------------------------------------ | --------------------------------------- | ------------ |
| `*.apzhub.com`                                   | Resolves (sampled `www`, `app`, `auth`) | **No**       |
| `*.apzprd.com` / `*.apzqep.com` / `*.apzpen.com` | Resolves (sampled)                      | **No**       |

DNS wildcard ≠ TLS wildcard ≠ licence to mint customer subdomains.

---

## 5. Canonical URL configuration

| Mechanism                                      | State                                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Next.js `metadataBase`                         | **Absent**                                                                               |
| `robots.ts` / `sitemap.ts`                     | **Absent**                                                                               |
| Root metadata                                  | title `APZHUB`; description “Enterprise Operating Platform”; no canonical host           |
| Marketing `brandHref(..., { absolute: true })` | Builds `https://` + first `publicHosts` entry → **`apzhub.apzportal.apzor.com`** for hub |

There is no commercial canonical host in the app. If search engines indexed the infrastructure host, that would become the de facto canonical until V3 sets `https://apzhub.com`.

---

## 6. Cookie domain behaviour

`packages/auth/src/session-policy.ts`:

- `httpOnly: true`
- `secure: true` only when `NODE_ENV=production`
- `sameSite: "lax"`
- `path: "/"`
- **No `Domain` attribute** → **host-only cookies**

Consequences:

| Pair                                                      | Ordinary cookie sharing                               |
| --------------------------------------------------------- | ----------------------------------------------------- |
| `apzhub.apzportal.apzor.com` with itself                  | Yes (today)                                           |
| `app.apzhub.com` ↔ `auth.apzhub.com`                      | Possible later via `Domain=.apzhub.com` (same eTLD+1) |
| `app.apzhub.com` ↔ `app.apzqep.com`                       | **No**                                                |
| `apzhub.com` ↔ `apzprd.com` / `apzqep.com` / `apzpen.com` | **No**                                                |

`SameSite=None; Secure` would still not create a shared cookie jar across registrable domains. It only allows a cookie to be sent on cross-site requests **to the domain that set it**.

**Do not** lower cookie security to fake a single session across Pillar roots.

---

## 7. Authentication callback URLs

BetterAuth (`packages/auth/src/server.ts`):

- `baseURL` = `BETTER_AUTH_URL`
- Password reset and email verification links are generated by BetterAuth against that base URL
- Auth client in the browser uses **`window.location.origin`** (same-origin `/api/auth`), which is correct **per host** but means each commercial host would need to be a trusted origin and to reach the same app

There are **no social OAuth providers** configured in BetterAuth today (email/password only). No GitHub/Google redirect URI list exists in-app. Future OAuth apps must register `https://app.apzhub.com/api/auth/callback/<provider>` (or `auth.apzhub.com` if that host is later the auth origin) — **not** `apzhub.apzportal.apzor.com`.

---

## 8. OAuth / OIDC redirect assumptions

| Item                                | State                                          |
| ----------------------------------- | ---------------------------------------------- |
| BetterAuth social providers         | **Not implemented**                            |
| PayFast `return_url` / `notify_url` | Derived from `APP_URL` / `NEXT_PUBLIC_APP_URL` |
| Invite links                        | Same env URLs + `/invite/{token}`              |

Today those env values point at the infrastructure host (or localhost in `.env.example`). They will mint **non-commercial** customer URLs until changed — but that change is **not** authorised in this pass.

---

## 9. CORS / CSRF / trusted origins

- BetterAuth `trustedOrigins`: `BETTER_AUTH_URL`, `APP_URL`, `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, plus localhost:3300.
- `.env.example` comments `https://apzhub.apzportal.apzor.com` — **not** `apzhub.com`.
- Next `allowedDevOrigins`: `apzhub.apzportal.apzor.com`, `127.0.0.1`, `localhost` only.
- Platform CSP: `connect-src 'self'` — auth client already prefers same origin. Cross-root API calls from `apzqep.com` marketing pages to `app.apzhub.com` would be a **new** CORS/CSP design, not a cookie trick.

CSRF for cookie-authenticated APIs is origin-bound. A session cookie set on `app.apzhub.com` will not be sent to `apzqep.com`.

---

## 10. Session behaviour across proposed hostnames

```text
Marketing apzqep.com     → no session required
Sign-in                    → must happen on an APZHUB auth origin
Authenticated SaaS         → cookie lives on that origin's host (or .apzhub.com)
app.apzqep.com             → different eTLD+1 → empty cookie jar
```

**Required model (do not implement yet):**

1. **One authenticated cookie authority:** `app.apzhub.com` (optionally also `auth.apzhub.com` with `Domain=.apzhub.com`).
2. **Pillar `app.*` hosts are entry context, not session stores.** They 302 into `https://app.apzhub.com/...` with a return path / entry hint (`qep` / `prd` / `pen`).
3. If a first-party URL on `app.apzqep.com` is later required, establish a session **on that host** via an OAuth/OIDC-style code exchange with the **existing** BetterAuth instance — not a second IdP, and not a shared super-cookie.

Until that exchange exists, **do not serve authenticated UI from `app.apzqep.com`**.

---

## 11. Next.js host / domain assumptions

| Location                  | Assumption                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/next.config.ts` | `allowedDevOrigins` includes only infrastructure host                                                                                                                                             |
| `apps/web/app/layout.tsx` | `dynamic = "force-dynamic"`; no `metadataBase`                                                                                                                                                    |
| Middleware                | Host rewrite for qa/pentest **apzportal** names only; unknown host = hub                                                                                                                          |
| Surface 01 chrome         | Pathname `/` + hub site id — would apply to commercial apex `/` **if** that host reached the app as hub (desired for `apzhub.com`; **not** desired for `apzprd.com` marketing without a site map) |

`app.apzhub.com` can be the same Next.js application as `apzhub.com` (one deploy, host-based routing). No second app is required.

---

## 12. Generated email URL configuration

| Email                   | URL source                                         |
| ----------------------- | -------------------------------------------------- |
| Password reset / verify | BetterAuth `baseURL` (`BETTER_AUTH_URL`)           |
| Org invites             | `APP_URL` or `NEXT_PUBLIC_APP_URL` + `/invite/...` |
| PayFast return          | Same env                                           |

All will currently emit `apzhub.apzportal.apzor.com` (or localhost) if that is what env contains. Commercial cutover must retarget these **before** customer email, not after.

---

## 13. Sitemap / robots / canonical metadata

**Not implemented.** No `robots.txt` / `sitemap.xml` App Router files. No canonical link tags. Infrastructure host is the only live HTTPS name and would be indexed if crawled.

---

## 14. Hard-coded `apzportal.apzor.com` in application code

Runtime (must not become commercial identity):

| File                              | Use                                           |
| --------------------------------- | --------------------------------------------- |
| `apps/web/lib/marketing/sites.ts` | Hub / QA / PenTest `publicHosts` and comments |
| `apps/web/next.config.ts`         | `allowedDevOrigins`                           |
| `packages/auth` tests             | Fixture URLs                                  |

Extensive **docs/ops** references exist (ENVIRONMENT, bring-up, QEP onboarding). Those are infrastructure documentation. V3 commercial surfaces must not copy them into customer-facing hrefs.

Historical Law docs already mention `docs.apzhub.com` / `api.apzhub.com` / even `{tenant-subdomain}.apzhub.com`. Those are **not live** and tenant-subdomain DNS is **forbidden** for V3 unless separately authorised.

---

## 15. Can `app.apzhub.com` be the common authenticated authority without duplicating the app?

**Yes.** Same `@apzhub/web` process. Host-based routing:

| Host                         | Surface                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `apzhub.com`                 | Public marketing (Surface 01 today lives on `/` of whatever host is classified hub) |
| `app.apzhub.com`             | Authenticated SaaS (`/login`, `/workspace…`, `/org…`)                               |
| `apzhub.apzportal.apzor.com` | Keep as non-canonical preview / staging                                             |

This needs nginx + TLS + `BETTER_AUTH_URL` / trusted origins pointed at `https://app.apzhub.com` (or `https://auth.apzhub.com` if auth is split). **Not done.**

---

## 16. Direct Pillar `app.*` entry without splitting identity

**Recommended (simple, secure) — do not implement yet:**

```text
https://app.apzqep.com/        302 → https://app.apzhub.com/login?entry=apzqep
https://app.apzqep.com/…       302 → https://app.apzhub.com{path}  (after mapping)
apzqep.com  “Sign in”          → https://app.apzhub.com/login?entry=apzqep
```

After login, entitlements decide whether the user lands in APZQEP or sees an honest “not entitled” state. **No second tenant. No second cookie domain.**

**Not recommended:** serving a full authenticated workbench on `app.apzqep.com` with `SameSite=None` hacks, `Domain` spanning unrelated roots, or a new IdP.

**Later, if first-party Pillar URLs are required:** authorization code to the same BetterAuth, set a **first-party** session cookie on `app.apzqep.com`. Two cookies, one identity store. Still not one cookie domain.

---

## DNS / routing migration required (do not execute)

This is the actual work before commercial hosts can be customer-facing. **RESERVED ≠ IMPLEMENT.**

### A. Edge (required for any commercial hostname)

1. Issue TLS for explicit names (HTTP-01) or DNS-01 wildcards:
   - `apzhub.com`, `www.apzhub.com`, `app.apzhub.com` (and `auth.apzhub.com` only if used)
   - `apzprd.com`, `www.apzprd.com`
   - `apzqep.com`, `www.apzqep.com`
   - `apzpen.com`, `www.apzpen.com`
2. Add nginx (or authorised Caddy) `server_name` blocks; proxy to existing `:3300`.
3. `www.*` → 301 apex.
4. Do **not** use the default-vhost 301-to-HTTPS with a mismatched certificate.

### B. Application host map (required before marketing on Pillar apex)

5. Extend marketing site registry: `apzhub.com` = suite; `apzprd.com` / `apzqep.com` / `apzpen.com` = Pillar marketing — **without** treating them as four SaaS apps.
6. Classify `app.apzhub.com` as authenticated SaaS (not the public landing).
7. Classify `apzhub.apzportal.apzor.com` as infrastructure; exclude from canonical/email/sitemap.

### C. Auth (required before any commercial login)

8. Set `BETTER_AUTH_URL` / `APP_URL` / `NEXT_PUBLIC_APP_URL` to `https://app.apzhub.com` (or auth host).
9. Expand `BETTER_AUTH_TRUSTED_ORIGINS` to every commercial origin that will call `/api/auth`.
10. Keep cookies host-only or `Domain=.apzhub.com` **only** for `*.apzhub.com`. Never for other roots.
11. Redirect Pillar `app.*` → `app.apzhub.com` with entry context.

### D. Explicitly later / not this migration

12. `status` / `docs` / `support` / `marketplace` / `developers` subdomains.
13. OAuth provider apps (none exist today).
14. First-party sessions on `app.apzqep.com`.
15. Customer-specific DNS.
16. Surface 02 or any further V3 page.

### E. Cutover honesty

Until A+C are done, **do not** put `https://apzhub.com` in customer emails, OAuth branding, or sitemaps. HTTP exists; HTTPS is a certificate lie.

---

## Surface gates

| Gate                      | Status                                 |
| ------------------------- | -------------------------------------- |
| Surface 01 public landing | Implemented; not reopened by this work |
| Domain namespace          | **Locked as intent**                   |
| Domain cutover            | **Not authorised**                     |
| Surface 02                | **NOT STARTED**                        |

**STOP FOR OWNER REVIEW.**
