# AB-FND-04 — Application-child API Integration

| Field      | Value                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                     |
| Date       | 2026-08-23                                                                                                                                         |
| Slice      | **AB-FND-04**                                                                                                                                      |
| Authority  | Owner decision 2026-08-23 — **AB-FND-04 ACCEPTED · CLOSED · FROZEN**                                                                               |
| Foundation | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN** |
| AB-FND-01  | [APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-01-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                            |
| AB-FND-02  | [APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-02-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                            |
| AB-FND-03  | [APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-03-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                            |
| Next       | **AB-02.2-A CLOSED · ACCEPTED · FROZEN** — [APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md)                |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                     |
| Wave 5     | **NOT STARTED**                                                                                                                                    |

Owner accepts the Application-child API implementation. No ingest, UI, or AB-07 ceremony was introduced.

---

```text
AB-FND-01: CLOSED · ACCEPTED · FROZEN
AB-FND-02: CLOSED · ACCEPTED · FROZEN
AB-FND-03: CLOSED · ACCEPTED · FROZEN
AB-FND-04: CLOSED · ACCEPTED · FROZEN

MINIMUM APPLICATION BASELINE FOUNDATION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.2 DOMAIN DESIGN:
ACCEPTED · FROZEN

AB-02.2-A:
CLOSED · ACCEPTED · FROZEN

AB-02.2-B:
CLOSED · ACCEPTED · FROZEN

AB-02.2-C:
CLOSED · ACCEPTED · FROZEN

AB-02.2-D:
CLOSED · ACCEPTED · FROZEN

AB-02.2 GOVERNED DOCUMENT ACQUISITION:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.3 DOMAIN MODEL:
ACCEPTED · FROZEN

AB-02.3 IMPLEMENTATION:
NOT STARTED

AB-03–07: NOT STARTED
QEP-UX-02–09: NOT STARTED

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED
```

---

## Frozen API rules

- `/api/v1/qep/applications/{id}/baselines…` is the Application-scoped API composition.
- HTTP delegates to `createApplicationBaselineService`.
- Application remains context.
- No seventh Baseline customer heading.
- Authenticated server context establishes human actor identity.
- Request bodies cannot manufacture `actorKind: human`.
- `qep.baseline.accept` remains required for acceptance.
- AI/non-human paths cannot establish `accepted`.
- Historical pins, provenance, condition/authority separation and tenant/Application isolation remain enforced.

Do not reopen this slice. Live Postgres certification is tracked separately and is not an FND-04 defect.

---

## 1. What was implemented

HTTP delegates only to frozen `createApplicationBaselineService`. There is no second runtime behind the API.

| Surface                 | Location                                                          |
| ----------------------- | ----------------------------------------------------------------- |
| Handlers                | `apps/web/lib/api/v1/handlers/qep-application-baselines.ts`       |
| Strict bodies           | `apps/web/lib/api/v1/schemas/qep-application-baseline.ts`         |
| Per-request composition | `apps/web/lib/qep/application-baseline-runtime.ts`                |
| Human actor binding     | `apps/web/lib/qep/application-baseline-actor.ts`                  |
| App Router routes       | `apps/web/app/api/v1/qep/applications/[applicationId]/baselines…` |
| API tests               | `apps/web/lib/api/v1/handlers/qep-application-baselines.test.ts`  |

Application-child routes (Requirement Baseline `rbl_` APIs under `/api/v1/qep/requirements/baselines` are unchanged):

| Method   | Path                                                                | Permission            |
| -------- | ------------------------------------------------------------------- | --------------------- |
| GET      | `/api/v1/qep/applications/{id}/baselines`                           | `qep.baseline.read`   |
| POST     | `/api/v1/qep/applications/{id}/baselines`                           | `qep.baseline.draft`  |
| GET      | `/api/v1/qep/applications/{id}/baselines/current`                   | `qep.baseline.read`   |
| GET      | `/api/v1/qep/applications/{id}/baselines/{abl_…}`                   | `qep.baseline.read`   |
| PATCH    | `/api/v1/qep/applications/{id}/baselines/{abl_…}/facets`            | `qep.baseline.draft`  |
| POST     | `/api/v1/qep/applications/{id}/baselines/{abl_…}/accept`            | `qep.baseline.accept` |
| GET      | `/api/v1/qep/applications/{id}/baselines/{abl_…}/snapshot`          | `qep.baseline.read`   |
| GET      | `/api/v1/qep/applications/{id}/baselines/{abl_…}/documentation-set` | `qep.baseline.read`   |
| POST     | `…/documentation-set/members`                                       | `qep.baseline.draft`  |
| GET/POST | `/api/v1/qep/applications/{id}/documentation-items`                 | read / draft          |
| GET/POST | `/api/v1/qep/applications/{id}/documentation-conflicts`             | read / draft          |

Additive read projections on the same frozen service (`getCurrentVersion`, `listItems`, `listConflicts`, `getSetForVersion`) exist so HTTP does not bypass the service onto the repository.

Customer IA is unchanged: **Overview · Define · Test · Issues · Evidence · Release**.

## 2. AuthN / AuthZ

- Routes use `withPlatformApiAuth`.
- Tenant is taken from the session.
- Permissions are explicit `qep.baseline.read|draft|accept`.
- `actorKind: "human"` is stamped from the authenticated server context.

## 3. Historical truth

API behaviour returns honest domain state: no live-follow locators, no rewriting accepted Set membership, provenance survives acceptance, condition remains independent of authority, conflicts remain two surviving items.

## 4. Foundation certification (stands)

Contracts, manifests, persistence, runtime, API, AuthZ, Application identity, sidebar/IA, package typecheck and lint passed. Live Postgres remained skipped for absent `DATABASE_URL` — now a production-readiness evidence item, not a reason to reopen this slice.
