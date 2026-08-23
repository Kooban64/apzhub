# APZHUB V3 — Commercial Experience Owner Decisions

| Field          | Value                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status         | **LOCKED**                                                                                                                                                                     |
| Date           | 2026-08-22                                                                                                                                                                     |
| Reconciliation | [APZHUB-V3-COMMERCIAL-EXPERIENCE-RECONCILIATION.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-RECONCILIATION.md) — **ACCEPTED**                                                        |
| Direction      | [APZHUB-V3-COMMERCIAL-EXPERIENCE-DIRECTION.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-DIRECTION.md)                                                                                 |
| C5 SoR         | [APZHUB-V3-C5-PRODUCT-ACCESS-SOR-RECONCILIATION.md](./APZHUB-V3-C5-PRODUCT-ACCESS-SOR-RECONCILIATION.md)                                                                       |
| Implementation | **WAVES 1–3 ACCEPTED · CLOSED · FROZEN.** Wave 4 **IMPLEMENTED · AWAITING OWNER REVIEW**. Wave 5 **NOT STARTED**.                                                              |
| Visual family  | **RECORDED** — directional family only; **not** implementation status — [APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md](./APZHUB-V3-COMMERCIAL-EXPERIENCE-VISUAL-FAMILY.md) |
| Surface 01     | **FROZEN**                                                                                                                                                                     |
| Surface 02     | **IMPLEMENTED · ACCEPTED · FROZEN**                                                                                                                                            |
| Programme      | [Implementation authority](./APZHUB-V3-COMMERCIAL-EXPERIENCE-IMPLEMENTATION-AUTHORITY.md) · [Master Execution List](./APZHUB-V3-MASTER-EXECUTION-LIST.md)                      |

The existing backend/domain capability is reused wherever identified. V3 is predominantly a commercial UX replacement, not a platform rewrite.

---

## C1 — Commercial sequence

**KEEP ORGANISATION-BEFORE-PAY.**

Do not restructure the domain merely to manufacture pay-before-organisation.

Authoritative new-customer sequence:

```text
Discover → Choose → Create Account → Create Organisation → Configure Subscription → Pay → Entitlements → Welcome → APZHUB
```

This matches Stream 1 backend truth (`/onboarding/organisation` then `/pricing/checkout` / PayFast). Design UI around that order.

---

## C2 — Self-service registration

**COMMERCIAL-JOURNEY ENTRY ONLY.**

Do not expose unrestricted generic registration as the primary public journey.

- New customers enter account/organisation creation through an intentional Marketplace / Subscribe flow.
- Invited users use the invitation flow.
- Existing users use Sign In.

---

## C3 — `/build`

**RETIRE.**

Do not create another competing configurator merely to satisfy stale links. Replace `/build` references with the authoritative V3 configuration/checkout journey based on existing `/pricing/checkout` capability.

Route naming may later be cleaned up as part of V3 surface design. Backend payment behaviour is reused.

---

## C4 — Email verification

**REQUIRED FOR COMMERCIAL USERS.**

Verification is part of the coherent V3 Auth experience.

Do not independently cut production URLs until Sign In / Verification / Forgot / Reset / Invitation are reconciled as one set.

---

## C5 — Product Access SoR

**UNIFY BEFORE COMMERCIAL/HUB ACCESS UX RELIES ON IT.**

Runtime product access and Organisation Administration must not disagree because one reads a file ledger and another reads Postgres.

Reconcile and establish one durable authoritative Product Access SoR.

This is bounded domain-integrity work, not permission redesign.

Preserve:

```text
Subscription entitlement → Organisation → User product access → Product-specific RBAC
```

How the file/Postgres split is resolved: [C5 reconciliation](./APZHUB-V3-C5-PRODUCT-ACCESS-SOR-RECONCILIATION.md). **Implemented as Wave 4 W4-02.** Postgres is the durable Product Access SoR. File is transitional dual-write.

---

## C6 — Customer invitation

**USE `/invite/[token]`.**

This is the V3 customer-facing invitation journey. Do not create a second customer invitation experience around the gated Identity API.

---

## C7 — Authenticated Hub

**CREATE THE SIMPLE V3 HUB ENTRY EXPERIENCE IN FRONT OF THE EXISTING PRODUCT WORKBENCHES.**

Surface 16 is not permission to rebuild Projects, Time, Support, QEP, PEN, etc.

The Hub answers:

- Who am I?
- Which Organisation am I in?
- What products can I access?
- What needs my attention?
- Where do I go next?

A normal user must not encounter platform complexity merely because the backend is sophisticated.

---

## C8 — BetterAuth production cutover

**OWNED BY WAVE 3 (W3-10). CORRECTLY DEFERRED ON THIS RUNTIME.**

Login, verification, reset, invitation, transactional URLs, trusted origins and production authentication authority must cut over coherently to `https://app.apzhub.com` on the dedicated production runtime.

Do not partially migrate authentication. Preserve staging as a separately valid staging environment. **Do not point the staging runtime at `app.apzhub.com`.** The production configuration pack remains the cutover deliverable.

---

## Commercial access model — lock

```text
ORGANISATION SUBSCRIPTION
         ↓
ORGANISATION ENTITLEMENTS
         ↓
USER PRODUCT ACCESS
         ↓
PRODUCT-SPECIFIC RBAC
```

Do not collapse these layers.

Example (intentional flexibility):

```text
User: Alex
APZPRD
  Projects    Project Manager
  Time        User
  Support     Supervisor
  Workflow    No Access
  Knowledge   User
  Analytics   Viewer
APZQEP        Tester
APZPEN        No Access
```

---

## Next step

Wave 4 is **IMPLEMENTED · AWAITING OWNER REVIEW**. C5 Product Access SoR is implemented in Wave 4 (Postgres durable). File remains transitional dual-write.

**STOP FOR OWNER REVIEW.** Do not start Wave 5. Do not start any Product UX programme.
