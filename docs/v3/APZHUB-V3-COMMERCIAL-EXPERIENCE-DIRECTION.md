# APZHUB V3 — Commercial Experience Direction

| Field                  | Value                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Status                 | **LOCKED**                                                                                                              |
| Date                   | 2026-08-22                                                                                                              |
| Owner visual direction | **APPROVED**                                                                                                            |
| Implementation         | **NOT AUTHORISED** for remaining surfaces. Surfaces 01–02 remain **FROZEN**.                                            |
| Surface 02             | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                     |
| Surface 03             | **RECONCILIATION COMPLETE** · implementation **NOT AUTHORISED**                                                         |
| Reconciliation         | [APZHUB-V3-COMMERCIAL-EXPERIENCE-RECONCILIATION.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-RECONCILIATION.md) — **ACCEPTED** |
| Owner decisions        | [APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-OWNER-DECISIONS.md) — **LOCKED** |
| Visual system          | [Landing Visual 01](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md)                                                            |

This supersedes any approach that designs public, marketplace, authentication and authenticated-entry surfaces independently.

Approval of this direction is **not** implementation authority for all surfaces.

---

## Product taxonomy (mandatory)

```text
APZHUB = Suite

APZPRD / APZQEP / APZPEN = Pillars

Projects / Time / Support / Workflow / Knowledge / Analytics = Products within APZPRD
```

Do not interchange Pillar, Product and Tool.

“Tool” may describe underlying technical utilities internally. It is not the commercial product taxonomy.

Do not expose underlying OSS engines, infrastructure, repositories, internal services or development tooling to customers.

---

## Commercial experience set

```text
01 Public APZHUB Landing
02 Product Discovery
03 APZPRD Pillar Landing
04 APZQEP Pillar Landing
05 APZPEN Pillar Landing
06 Marketplace / Plans
07 Product / Plan Configuration
08 Organisation Signup + First Organisation Admin
09 Checkout / Subscription
10 Subscription Success / Provisioning / Getting Started
11 Sign In
12 Forgot Password
13 Reset Password
14 Invitation Acceptance
15 First Login / Welcome
16 Authenticated APZHUB Home
```

Supporting journeys in the same family: email verification, organisation administration, invite users, assign product access and product roles.

---

## Experience chain

```text
DISCOVER
APZHUB Landing
    ↓
Product Discovery
    ↓
APZPRD / APZQEP / APZPEN

CHOOSE
    ↓
Marketplace / Plans
    ↓
Product / Plan Configuration

BUY & ESTABLISH  (C1 — organisation before pay)
    ↓
Create Account
    ↓
Create Organisation + First Organisation Admin
    ↓
Configure Subscription
    ↓
Pay
    ↓
Entitlements
    ↓
Welcome

ENTER
    ↓
Sign In
    ↓
APZHUB

OPERATE
    ↓
Organisation Administration
    ↓
Invite Users
    ↓
Assign Product Access + Product Roles
    ↓
Users work in their authorised products
```

**New customer (C1 locked):** Discover → Choose → Create Account → Create Organisation → Configure Subscription → Pay → Entitlements → Welcome → APZHUB.

**Invited user:** invitation → establish/sign into account → join organisation → APZHUB → see only authorised Pillars/products/functions.

**Existing customers** enter through Sign In.

---

## Access principle

Keep these layers separate:

```text
Subscription → Organisation Entitlement → User Product Access → Product Role/Permission
```

- The Organisation’s subscription determines what the Organisation owns.
- The Organisation Admin determines what each person can access.
- Product-specific RBAC determines what that person can do inside that product.

A person may legitimately be Project Manager in Projects, User in Time, Supervisor in Support, Tester in APZQEP, and have no access to APZPEN.

Do not flatten these into one global role catalogue.

---

## Visual system

Surface 01 remains the V3 visual-system authority.

The complete experience must inherit: clean white/off-white surfaces; deep navy/charcoal typography; slate secondary content; `#2563EB` primary APZ blue; restrained borders and shadows; generous whitespace; strong hierarchy; professional line icons; modern B2B SaaS composition; progressive disclosure; responsive behaviour; accessible interaction.

Neutral-first:

```text
#0F172A · #1E293B · #334155 · #64748B · #E2E8F0 · #F8FAFC · #FFFFFF
Primary accent: #2563EB
```

No Pillar-specific purple/green/orange palettes. Semantic colours are reserved for genuine state/status.

---

## UX principle

Complexity may exist in the platform. Complexity must not become the user’s experience.

Each screen answers: Where am I? What can I do here? What should I do next?

A normal user should not need knowledge of APZHUB architecture to use APZHUB.

---

## Constraints

- Do not modify the backend merely to accommodate speculative visual concepts.
- Do not redesign authentication or create new subscription architecture from this direction.
- Do not generate a large backlog.
- Do not start Surface 02 implementation.
- Next visual work is a **family board** after reconciliation review — not another isolated screen.

---

**STOP.** Implementation of further surfaces is not authorised from this document.
