# APZHUB V3 — Commercial Domain Activation Report

| Field            | Value                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| Status           | **ACCEPTED · CLOSED**                                                                                     |
| Date             | 2026-08-22                                                                                                |
| Owner acceptance | **2026-08-22**                                                                                            |
| Task             | Bounded Commercial Domain Activation (not a design surface; not a new programme)                          |
| Surface 01       | **NOT REOPENED**                                                                                          |
| Surface 02       | Visual-first — see [APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md](./APZHUB-V3-VISUAL-02-PRODUCT-DISCOVERY.md) |

Authoritative architecture (unchanged):

- [APZHUB-V3-COMMERCIAL-DOMAIN-AND-DNS-AUTHORITY.md](./APZHUB-V3-COMMERCIAL-DOMAIN-AND-DNS-AUTHORITY.md)
- [APZHUB-V3-COMMERCIAL-DOMAIN-RECONCILIATION.md](./APZHUB-V3-COMMERCIAL-DOMAIN-RECONCILIATION.md)

**Infrastructure work is stopped.** No wildcard certificate chasing. No BetterAuth migration. No extra subdomains.

---

```text
APZHUB V3 COMMERCIAL DOMAIN ACTIVATION:
ACCEPTED · CLOSED

COMMERCIAL IDENTITY:
LIVE

APZHUB.COM:
PRODUCTION PUBLIC AUTHORITY

APP.APZHUB.COM:
AUTHENTICATED SAAS AUTHORITY — HOST LIVE

PILLAR DOMAINS:
LIVE AS CONTROLLED COMMERCIAL PLACEHOLDERS

PILLAR APP ENTRY DOMAINS:
LIVE AS REDIRECT ENTRY POINTS

WILDCARD DNS:
AVAILABLE

WILDCARD APPLICATION TRUST:
PROHIBITED

WILDCARD TLS:
NOT REQUIRED FOR CURRENT V3 SCOPE

BETTERAUTH CUTOVER:
DEFERRED TO AUTHENTICATION SURFACE

STAGING:
PRESERVED

SURFACE 01:
NOT REOPENED

SURFACE 02:
NOT STARTED
```

---

## Owner acceptance

Owner accepted this activation on 2026-08-22.

- **TLS PARTIAL** does not block V3 visual/design work. Every explicitly trusted commercial hostname is certified. Wildcard certificates are **not required** merely because wildcard DNS exists. Fail-closed behaviour on arbitrary hosts is preferred.
- **BetterAuth cutover DEFERRED** does not block V3 visual/design work. Migrate `BETTER_AUTH_URL` / `APP_URL` only at the **Signup / Authentication surface**, when login, reset, verification, invitations, redirects and emails can be certified as one complete journey.

Permanent rule (frozen):

**Wildcard DNS does not imply wildcard trust.** Unapproved hosts must fail closed. Explicit nginx and application host allowlists remain mandatory.

---

## Scorecard notes

- **DNS PASS.** Authoritative Route 53 answers for every listed commercial name, plus wildcard probes, resolve to `32.192.31.113`. No DNS records were created in this task.
- **TLS PARTIAL.** Publicly trusted Let's Encrypt certificates cover the **explicit** production hostnames. Wildcard certificates (`*.apzhub.com` and the other three wildcards) were **not** issued: DNS-01 requires Route 53 API credentials, and this host has none. Wildcard DNS therefore still resolves unapproved names, but those names do **not** receive a matching certificate or application trust.
- **Renewal PASS.** `certbot.timer` is enabled/active; certificates use HTTP-01 webroot `/var/www/html`; deploy hook reloads nginx after renewal. `certbot renew --dry-run` succeeded for the new commercial certificates.
- **BetterAuth cutover DEFERRED.** `BETTER_AUTH_URL` / `APP_URL` / `NEXT_PUBLIC_APP_URL` remain the staging origin so password-reset, verification and invitation links are not half-migrated. Commercial origins were added to `BETTER_AUTH_TRUSTED_ORIGINS` only. There are no configured OAuth/OIDC providers to retarget.

---

## 1. DNS evidence

Captured 2026-08-22T10:43:58Z from authoritative nameservers (not cached `nslookup` alone).

Expected address: `32.192.31.113`. No AAAA. No CNAME on the listed names. TTL for A records: **300**. SOA TTL 900. Provider: **AWS Route 53**.

| Name                                                    | Authoritative NS sample                                        | A               | Notes                                                |
| ------------------------------------------------------- | -------------------------------------------------------------- | --------------- | ---------------------------------------------------- |
| `apzhub.com`                                            | `ns-1961.awsdns-53.co.uk` (also `ns-363`, `ns-515`, `ns-1128`) | `32.192.31.113` | SOA `awsdns-hostmaster.amazon.com`                   |
| `www.apzhub.com`                                        | same zone                                                      | `32.192.31.113` | Explicit A (not CNAME)                               |
| `app.apzhub.com`                                        | same zone                                                      | `32.192.31.113` | Explicit A                                           |
| `auth.apzhub.com`                                       | same zone                                                      | `32.192.31.113` | Explicit A                                           |
| `apzprd.com`                                            | `ns-70.awsdns-08.com`                                          | `32.192.31.113` |                                                      |
| `www.apzprd.com` / `app.apzprd.com`                     | same zone                                                      | `32.192.31.113` | Explicit A                                           |
| `apzqep.com`                                            | `ns-750.awsdns-29.net`                                         | `32.192.31.113` |                                                      |
| `www.apzqep.com` / `app.apzqep.com`                     | same zone                                                      | `32.192.31.113` | Explicit A                                           |
| `apzpen.com`                                            | `ns-407.awsdns-50.com`                                         | `32.192.31.113` |                                                      |
| `www.apzpen.com` / `app.apzpen.com`                     | same zone                                                      | `32.192.31.113` | Explicit A                                           |
| `wildcard-probe.apzhub.com` (and the other three zones) | zone NS                                                        | `32.192.31.113` | Wildcard behaviour confirmed at the authoritative NS |
| `arbitrary-unapproved-host.apzhub.com`                  | zone NS                                                        | `32.192.31.113` | Wildcard DNS ≠ application trust                     |

No conflicting CNAME/AAAA records were observed on these names. Additional DNS records were **not** created: wildcard already covers unlisted labels.

---

## 2. Certificate evidence

Issuer: **Let's Encrypt**. Key type: ECDSA. Authenticator: HTTP-01 webroot `/var/www/html`. Private keys are on the host under `/etc/letsencrypt/` and are **not** in git.

| Cert name (nginx path)              | SANs                                                                | Not before (GMT)    | Not after (GMT)     |
| ----------------------------------- | ------------------------------------------------------------------- | ------------------- | ------------------- |
| `/etc/letsencrypt/live/apzhub.com/` | `apzhub.com`, `www.apzhub.com`, `app.apzhub.com`, `auth.apzhub.com` | 2026-08-22 09:47:01 | 2026-11-20 09:47:00 |
| `/etc/letsencrypt/live/apzprd.com/` | `apzprd.com`, `www.apzprd.com`, `app.apzprd.com`                    | 2026-08-22 09:47:10 | 2026-11-20 09:47:09 |
| `/etc/letsencrypt/live/apzqep.com/` | `apzqep.com`, `www.apzqep.com`, `app.apzqep.com`                    | 2026-08-22 09:47:17 | 2026-11-20 09:47:16 |
| `/etc/letsencrypt/live/apzpen.com/` | `apzpen.com`, `www.apzpen.com`, `app.apzpen.com`                    | 2026-08-22 09:47:27 | 2026-11-20 09:47:26 |

Live OpenSSL hostname verification against each activated name returned **Verify return code: 0 (ok)** with the SAN list above. Unapproved `arbitrary-unapproved-host.apzhub.com` TLS handshake is **rejected** (`ssl_reject_handshake`; curl exit 35, TLS alert 112 unrecognized_name).

**Not issued:** `*.apzhub.com`, `*.apzprd.com`, `*.apzqep.com`, `*.apzpen.com`. This host has no AWS/Route 53 credentials (`aws sts` → `NoCredentials`). No DNS API token exists in `.secrets/` (smtp/git/openai/plane/etc. only). Credentials were not placed in the repository, nginx, application config, documentation or logs.

### Renewal

| Item            | State                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Owner / process | Host systemd `certbot.timer` → `certbot.service` (enabled, active; next run ~twice daily)                                      |
| Mechanism       | `authenticator = webroot`, `webroot_path = /var/www/html` in `/etc/letsencrypt/renewal/{apzhub,apzprd,apzqep,apzpen}.com.conf` |
| Apply to nginx  | `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh` → `systemctl reload nginx`                                             |
| Proof           | `certbot renew --dry-run` succeeded for `apzhub.com`, `apzprd.com`, `apzqep.com`, and `apzpen.com`                             |

A certificate without this renewal path would not be COMPLETE. Wildcard DNS-01 remains an Owner action if wildcard certificates are later required.

---

## 3. Nginx host authority

Edge remains **nginx 1.24.0** (not Caddy). Staging vhost `05-apzhub-platform.conf` was not removed.

Installed from the repository:

| File                                                            | Role                                                                                   |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `infrastructure/nginx/000-default-unknown-host.conf`            | `default_server` HTTP 404 “Unknown host”; TLS `ssl_reject_handshake`                   |
| `infrastructure/nginx/06-apzhub-commercial-http.conf`           | HTTP-01 ACME + HTTP→HTTPS for the **13 explicit** names only                           |
| `infrastructure/nginx/07-apzhub-commercial-tls.conf`            | TLS routing (paths to `/etc/letsencrypt/live/…` only; no key material)                 |
| `infrastructure/nginx/placeholders/{apzprd,apzqep,apzpen}.html` | Honest reserved landing (`noindex`); copied to `/var/www/apz-commercial-placeholders/` |
| `infrastructure/nginx/letsencrypt-deploy-reload-nginx.sh`       | Deploy hook source                                                                     |

There is **no** `server_name *.apzhub.com` (or the other wildcards). Explicit allowlist only.

Host copies: `/etc/nginx/sites-available/` and `sites-enabled/` for `000-default-unknown-host.conf`, `06-apzhub-commercial-http.conf`, `07-apzhub-commercial-tls.conf`.

---

## 4. Redirect matrix (live)

Path and query are preserved on www→apex. Proof time 2026-08-22T10:51:26Z UTC, rechecked after Next restart.

| Request                                                                    | Result                                                                                  |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `http://apzhub.com/`                                                       | 301 → `https://apzhub.com/`                                                             |
| `https://apzhub.com/`                                                      | **200** Surface 01 landing, valid TLS, HSTS `max-age=15552000` (no `includeSubDomains`) |
| `https://www.apzhub.com/products?q=1`                                      | 301 → `https://apzhub.com/products?q=1`                                                 |
| `https://apzhub.com/login`                                                 | 302 → `https://app.apzhub.com/login` (nginx; Surface 01 UI not edited)                  |
| `https://app.apzhub.com/`                                                  | 302 → `https://app.apzhub.com/login`                                                    |
| `https://app.apzhub.com/login`                                             | **200** existing login (same Next.js process on `:3300`)                                |
| `https://auth.apzhub.com/`                                                 | 302 → `https://app.apzhub.com/login` (reserved; not a new IdP)                          |
| `https://apzprd.com/`                                                      | **200** controlled placeholder                                                          |
| `https://www.apzprd.com/x?y=1`                                             | 301 → `https://apzprd.com/x?y=1`                                                        |
| `https://app.apzprd.com/`                                                  | 302 → `https://app.apzhub.com/login?entry=apzprd`                                       |
| `https://apzqep.com/` / `www` / `app`                                      | placeholder / 301 apex / `entry=apzqep`                                                 |
| `https://apzpen.com/` / `www` / `app`                                      | placeholder / 301 apex / `entry=apzpen`                                                 |
| `https://apzhub.apzportal.apzor.com/`                                      | **200**, **not** redirected to production                                               |
| `http://arbitrary-unapproved-host.apzhub.com/` (Host header to this nginx) | **404** `Unknown host`                                                                  |
| `https://arbitrary-unapproved-host.apzhub.com/`                            | TLS handshake **rejected**                                                              |

`entry=` is preserved as post-authentication intent only. Login still uses `/api/v1/me/home-context` for landing. Entitlement checks are not bypassed.

---

## 5. Canonical public identity

Once `https://apzhub.com` served Surface 01 with valid TLS:

| Item           | State                                                                               |
| -------------- | ----------------------------------------------------------------------------------- |
| Canonical      | `<link rel="canonical" href="https://apzhub.com"/>`                                 |
| Open Graph URL | `https://apzhub.com`                                                                |
| `robots.txt`   | `Host: https://apzhub.com` · `Sitemap: https://apzhub.com/sitemap.xml` · `Allow: /` |
| `sitemap.xml`  | `https://apzhub.com`                                                                |
| Staging        | Still reachable; **not** canonical                                                  |

Infrastructure URLs that must remain internal (`apzhub.apzportal.apzor.com`, `BETTER_AUTH_URL`, `APP_URL`) were **not** globally replaced.

HSTS omits `includeSubDomains` and `preload` because wildcard DNS exists without wildcard trust: forcing HTTPS on unapproved labels would only yield handshake failures.

---

## 6. Authentication impact (cutover check)

Enumerated before any `BETTER_AUTH_URL` change:

| Dependency                           | Action                                                                                                                                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_URL`                    | **Unchanged** (staging)                                                                                                                                                                  |
| `APP_URL` / `NEXT_PUBLIC_APP_URL`    | **Unchanged** (staging; confirmed `apps/web/.env.local` still points at `apzportal.apzor.com`)                                                                                           |
| `BETTER_AUTH_TRUSTED_ORIGINS`        | **Additive:** `https://apzhub.com`, `https://app.apzhub.com` (staging + loopback kept)                                                                                                   |
| Trusted origins / CSRF / CORS        | Auth client uses `window.location.origin`; CSRF origins now include commercial SaaS/public hosts. CORS/CSP remain `connect-src 'self'`                                                   |
| Callback / redirect URLs             | Nginx destinations are fixed. Login `callbackUrl` must be a same-origin path (`/` + not `//`)                                                                                            |
| Cookie configuration                 | Unchanged: host-only, `HttpOnly`, `SameSite=lax`, `Secure` in production profile. **No** `Domain=.apzhub.com`. **No** cross-root sharing with `apzprd.com` / `apzqep.com` / `apzpen.com` |
| OAuth / OIDC providers               | **None configured** in BetterAuth — no provider-console callback change required                                                                                                         |
| Password reset / verification emails | Still generated against staging `BETTER_AUTH_URL` — reason cutover is deferred                                                                                                           |
| Invitation / logout / deep links     | Relative application paths; pillar `app.*` aliases 302 into `app.apzhub.com`                                                                                                             |
| `auth.apzhub.com`                    | TLS + nginx reservation only; BetterAuth was **not** moved onto this host                                                                                                                |

**Why not cut over now.** Changing `BETTER_AUTH_URL` without proving reset/verify/invite on `https://app.apzhub.com` would leave authentication half-migrated. Staging remains the session authority until that proof exists. `auth.apzhub.com` is not justified by the current BetterAuth architecture (single origin, host-only cookies).

Next.js was restarted after the trusted-origins change so the running process loaded the additive list.

---

## 7. Security checks

| Check                                | Result                                                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| TLS hostname / SAN                   | Pass for every activated name (independent `openssl` verify)                                               |
| Certificate chain                    | Let's Encrypt; browser/OpenSSL verify 0                                                                    |
| TLS renewal                          | Timer + webroot + nginx deploy hook + dry-run                                                              |
| HTTP → HTTPS                         | Pass for explicit commercial names                                                                         |
| HSTS                                 | `max-age=15552000` on commercial TLS vhosts; no `includeSubDomains`                                        |
| Host header                          | Explicit nginx `server_name` list; default_server 404 / reject handshake                                   |
| Unknown / wildcard host              | Not a trusted origin; Next.js `isApprovedApplicationHost` also 404s `arbitrary-unapproved-host.apzhub.com` |
| Secure / HttpOnly / SameSite cookies | Policy unchanged; not weakened                                                                             |
| CSRF trusted origins                 | Additive commercial origins only                                                                           |
| Open redirect                        | Login callback restricted to internal paths; nginx redirects are constants                                 |
| Staging vs production                | Distinct vhosts; staging not redirected                                                                    |

**Wildcard DNS ≠ trusted hostname.** Confirmed in nginx and in application middleware.

---

## 8. Staging

`https://apzhub.apzportal.apzor.com` remains the staging/inspection endpoint (`05-apzhub-platform.conf` → same `:3300` app). Live proof: HTTP 200, no `Location` to `apzhub.com`.

---

## 9. Changed-file inventory (repository)

Application (no Surface 01 visual redesign):

- `apps/web/lib/marketing/commercial-hosts.ts` (+ unit test)
- `apps/web/lib/marketing/sites.ts` (`apzhub.com` public host; exact legacy host match so `apzqep.com` is not treated as the QA brand site)
- `apps/web/middleware.ts` (explicit host allowlist; public `/robots.txt` `/sitemap.xml`)
- `apps/web/next.config.ts` (`allowedDevOrigins`)
- `apps/web/app/(marketing)/page.tsx` (canonical / Open Graph metadata only)
- `apps/web/app/robots.ts`, `apps/web/app/sitemap.ts`
- `apps/web/app/(auth)/login/login-form.tsx` (internal `callbackUrl` guard)
- `.env.example` (trusted-origins comment pattern)

Nginx (repo):

- `infrastructure/nginx/000-default-unknown-host.conf`
- `infrastructure/nginx/06-apzhub-commercial-http.conf`
- `infrastructure/nginx/07-apzhub-commercial-tls.conf`
- `infrastructure/nginx/placeholders/*.html`
- `infrastructure/nginx/letsencrypt-deploy-reload-nginx.sh`

Host (not git):

- `/etc/nginx/sites-available/` + `sites-enabled/` copies above
- `/var/www/apz-commercial-placeholders/`
- `/etc/letsencrypt/live/{apzhub,apzprd,apzqep,apzpen}.com/`
- `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh`
- Root `.env` `BETTER_AUTH_TRUSTED_ORIGINS` additive update (secrets not recorded here)

Unit tests: `apps/web/lib/marketing/commercial-hosts.test.ts` — 3 passed.

---

## 10. Unresolved Owner actions

1. **BetterAuth production cutover** — deferred to the **Signup / Authentication surface**. Not an infrastructure task.
2. **Wildcard TLS** — **not required** for current V3 scope. Explicit hostnames are certified. Do not chase wildcard certificates because wildcard DNS exists.
3. **Pillar marketing surfaces** for `apzprd.com` / `apzqep.com` / `apzpen.com` remain later design surfaces.

---

**ACCEPTED · CLOSED.**

Infrastructure work is stopped. V3 continues as the customer journey.
