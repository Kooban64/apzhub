# APZHUB V3 — Commercial Domain & DNS Authority

| Field                               | Value                                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Status                              | **OWNER DIRECTION — AUTHORITATIVE** · **ACTIVATION ACCEPTED · CLOSED**                                               |
| Date                                | 2026-08-22                                                                                                           |
| DNS (apex + sampled wildcards)      | Resolves to `32.192.31.113`                                                                                          |
| TLS / reverse-proxy for these names | **LIVE** for explicit commercial hostnames — [activation report](./APZHUB-V3-COMMERCIAL-DOMAIN-ACTIVATION-REPORT.md) |
| Implementation                      | **INFRASTRUCTURE STOPPED**                                                                                           |
| Surface 01                          | Unchanged — not reopened                                                                                             |
| Surface 02                          | Visual-first — not implemented                                                                                       |

Companion: [APZHUB-V3-COMMERCIAL-DOMAIN-RECONCILIATION.md](./APZHUB-V3-COMMERCIAL-DOMAIN-RECONCILIATION.md)

---

## Purpose

Record the permanent commercial domain architecture for APZHUB V3 **before** additional public, authentication or application surfaces are designed.

The current `*.apzportal.apzor.com` addresses are infrastructure/deployment addresses. They are **not the intended commercial identity** and must not leak into customer-facing navigation, generated emails, canonical URLs, product documentation or future SaaS configuration.

Apex DNS resolution (and wildcard support) establishes the **intended namespace**. It does **not** mean every hostname in this document is technically live. `app.*`, `auth.apzhub.com`, TLS coverage, cookies, OAuth callbacks and reverse-proxy routing must be proven before cutover.

---

## 1. Authoritative commercial domains

```text
APZHUB Suite
apzhub.com

APZPRD Pillar
apzprd.com

APZQEP Pillar
apzqep.com

APZPEN Pillar
apzpen.com
```

Wildcard DNS is available for each domain:

```text
*.apzhub.com
*.apzprd.com
*.apzqep.com
*.apzpen.com
```

Do not create separate commercial product identities for Projects, Time, Support, Workflow, Knowledge or Analytics at this stage. They remain Products within the APZPRD Pillar.

Wildcard availability must **not** be interpreted as authority to dynamically create arbitrary customer-facing subdomains.

---

## 2. Public marketing architecture

```text
https://apzhub.com     APZHUB Suite marketing
https://apzprd.com     APZPRD Pillar marketing
https://apzqep.com     APZQEP Pillar marketing
https://apzpen.com     APZPEN Pillar marketing
```

These domains may have their own compelling marketing experiences while maintaining the common APZ V3 design language.

They are **not four independent SaaS platforms**.

Preferred canonical hostnames are the apex names. If `www` is configured, it must permanently redirect to the corresponding apex. Do not maintain separate www and apex sites.

---

## 3. Authenticated SaaS authority

Preferred authenticated Suite entry point:

```text
https://app.apzhub.com
```

This is the common authenticated APZHUB SaaS.

Customer identity, Organisation, membership, central administration, entitlements and Hub-level navigation belong to this common SaaS authority.

A customer buying only APZQEP or APZPEN must not be forced through irrelevant APZHUB marketing before using the purchased Pillar.

After authentication, the customer remains part of an **APZHUB Organisation** so additional Pillars/Products can later be enabled without creating another account or tenant.

---

## 4. Pillar application subdomains

Reserve:

```text
app.apzprd.com
app.apzqep.com
app.apzpen.com
```

These may provide clean direct entry for customers who purchased or bookmarked a specific Pillar.

They must resolve into the **same Organisation/identity/entitlement architecture**, not create separate user or tenant systems.

```text
app.apzhub.com
      │
      ├── APZPRD
      ├── APZQEP
      └── APZPEN

app.apzprd.com ───────► same APZHUB identity → APZPRD landing
app.apzqep.com ───────► same APZHUB identity → APZQEP landing
app.apzpen.com ───────► same APZHUB identity → APZPEN landing
```

Do not implement duplicate applications merely to support these hostnames.

**Cookie constraint (locked):** `app.apzhub.com` and `app.apzqep.com` (and the other Pillar `app.*` hosts) are **different registrable domains**. They cannot share ordinary browser cookies. Direct Pillar entry must use the common authentication/SSO architecture. Do not weaken cookie security or pretend they are one cookie domain.

---

## 5. Authentication

Reserve:

```text
auth.apzhub.com
```

as the preferred common authentication authority **if** the existing architecture supports separating authentication by hostname.

Do **not** implement a new identity provider solely to achieve this URL.

Existing authentication (BetterAuth), sessions and RBAC remain authoritative unless later reconciliation proves a change is required.

Direct Pillar entry should behave conceptually as:

```text
apzqep.com → Sign in → common APZHUB authentication → entitlement check → APZQEP authenticated landing
```

The same applies to APZPRD and APZPEN.

`auth.apzhub.com` and `app.apzhub.com` share the **same registrable domain** (`apzhub.com`) and may later share a cookie `Domain=.apzhub.com`. That sharing **does not** extend to `apzqep.com` / `apzprd.com` / `apzpen.com`.

---

## 6. Commercial / platform subdomain reservations

Reserve without assuming they all require applications:

```text
app.apzhub.com
auth.apzhub.com
status.apzhub.com
docs.apzhub.com
support.apzhub.com
```

Potential future commercial surfaces:

```text
marketplace.apzhub.com
developers.apzhub.com
```

**RESERVED ≠ IMPLEMENT.**

Do not build any of these merely because the namespace has been identified. Marketplace remains a later V3 surface.

---

## 7. Temporary / infrastructure domains

Existing addresses such as `apzhub.apzportal.apzor.com` may remain available for infrastructure, development, testing and controlled preview.

They are **non-commercial infrastructure hostnames**.

They must not become: canonical URLs; marketing links; public email links; OAuth branding; permanent redirect destinations; sitemap authority; customer documentation URLs; generated customer-facing URLs.

V3 must progressively remove assumptions that `apzportal.apzor.com` is the product namespace.

---

## 8. Customer tenancy

Do not use wildcard DNS to introduce `customername.apzhub.com` in V3 unless separately authorised.

Organisation identity is a domain/data concern, not something to expose through customer-specific DNS.

Keep the first commercial architecture simple:

**one SaaS → many Organisations → entitlements determine experience.**

---

## 9. RBAC and entitlement principle

DNS must never determine authorisation.

- Hostname determines **entry context**.
- Entitlements determine **which Pillars/Products the Organisation owns**.
- Hub membership determines **what the person can see**.
- Product/Pillar RBAC determines **what that person can do inside each entitled capability**.

The same person may simultaneously be Organisation Member in APZHUB, Project Manager in Projects, User in Time, Supervisor in Support, Tester in APZQEP, Viewer in APZPEN — without separate accounts.

---

## 10. Permanent host-trust rule

**Wildcard DNS does not imply wildcard application trust.**

This is a frozen operating rule, not a temporary activation choice.

- Wildcard DNS may remain available.
- Wildcard TLS is **not required** for current V3 scope.
- Unapproved hostnames must **fail closed** (no matching certificate presentation as a trusted app origin; no application session; no authentication origin).
- nginx `server_name` lists and application host allowlists remain **explicit**.
- Do not add `server_name *.apzhub.com` (or the other commercial wildcards) merely because DNS resolves those labels.

---

## 11. Current authority and stop

| Record                     | Value                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| This document              | `docs/v3/APZHUB-V3-COMMERCIAL-DOMAIN-AND-DNS-AUTHORITY.md`                                      |
| DNS namespace              | **LOCKED**                                                                                      |
| Activation                 | **ACCEPTED · CLOSED** — [activation report](./APZHUB-V3-COMMERCIAL-DOMAIN-ACTIVATION-REPORT.md) |
| `apzhub.com`               | **PRODUCTION PUBLIC AUTHORITY**                                                                 |
| `app.apzhub.com`           | **AUTHENTICATED SAAS AUTHORITY — HOST LIVE**                                                    |
| Pillar apex domains        | **LIVE AS CONTROLLED COMMERCIAL PLACEHOLDERS**                                                  |
| Pillar `app.*`             | **LIVE AS REDIRECT ENTRY POINTS**                                                               |
| Wildcard application trust | **PROHIBITED**                                                                                  |
| Wildcard TLS               | **NOT REQUIRED FOR CURRENT V3 SCOPE**                                                           |
| BetterAuth cutover         | **DEFERRED TO AUTHENTICATION SURFACE**                                                          |
| Staging                    | **PRESERVED**                                                                                   |
| Surface 01                 | **Not reopened**                                                                                |
| Infrastructure             | **STOPPED** — no extra subdomains, no wildcard cert chasing, no BetterAuth migration            |

Architecture in this document remains locked.

**Do not resume commercial-domain infrastructure work unless the Owner explicitly authorises it.**
