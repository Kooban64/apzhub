# AB-07-A — Named-facet human accept API

| Field      | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Date       | 2026-08-24                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Slice      | **AB-07-A**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Authority  | Owner decision 2026-08-24 — AB-07-A **ACCEPTED · CLOSED · FROZEN**. Freeze the implementation exactly as reported. Thin AB-07 recon remains **ACCEPTED · CLOSED · FROZEN**. T1–T12 **ACCEPTED · FROZEN**. Owner Decisions 1–12 **ACCEPTED**.                                                                                                                                                                                                                                                                                                                                                                               |
| Domain     | [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| QC-A       | [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Binding ≠ acceptance. Do not reopen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Intent-B   | [APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Unchanged. Do not duplicate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Successor  | [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-07-B is **not** the next implementation. |
| Sequencing | [APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md](./APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Service    | `qep-application-baseline` — no AB-07 service                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Wave 5     | **NOT STARTED**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

This slice gives a draft Application Baseline version a truthful way for a human to accept **already-governed** Documentation members and **already-bound** Quality Context identities.

**Governed payload → explicit human review → named-facet acceptance → preserved provenance → historical authority**

It does not freeze the version. It does not accept other facets. It does not copy QE state, refresh pins, bind objects, alter Set membership, resolve conflicts, or manufacture completeness.

**review ≠ acceptance · binding ≠ acceptance · ingest ≠ acceptance · accepted facet ≠ complete facet · accepted Baseline version ≠ complete Application · acceptance preserves provenance and historical pins**

AB-07-A is the human-authority API for the minimum chain. It is **not** Quality Context or Documentation acceptance on a customer Review Baseline surface.

---

```text
THIN AB-07 DOMAIN:
ACCEPTED · CLOSED · FROZEN

T1–T12:
ACCEPTED · FROZEN

OWNER DECISIONS 1–12:
ACCEPTED

AB-07-A:
CLOSED · ACCEPTED · FROZEN

AB-07-B / REUSE:
NOT THE NEXT IMPLEMENTATION

AB-04 / AB-06:
ACCEPTED · CLOSED · FROZEN
AB-04-A CLOSED · ACCEPTED · FROZEN
AB-06-A CLOSED · ACCEPTED · FROZEN
AB-06-B CLOSED · ACCEPTED · FROZEN
NOT AUTHORISED FROM THIS FILE

QEP-UX-07 IMPLEMENTATION:
NOT AUTHORISED

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

DO NOT REOPEN THIS SLICE
```

---

## Frozen behaviour

- Named-facet human accept is the authority model. A human names Documentation or Quality Context.
- All-five `recordHumanAcceptance` / `POST .../baselines/{id}/accept` is **retired and fail-closed** (`application_baseline.human_acceptance.retired`). It is not wrapped, harvested, or kept for later.
- Intent remains exclusively on frozen Intent-B (`recordHumanAcceptanceOfIntent` / `POST .../intent/accept`). Intent-B is the only version-freeze accept.
- Documentation accept requires a non-empty governed Set with pinned members. Empty Set fails `members_required`.
- Quality Context accept requires non-empty bound `objects[]`. Empty fails `objects_required`.
- Both are **draft-only**. Neither changes version `status`, `current`, `acceptedAt`, or `acceptedBy`.
- Neither accepts another facet. Mixed facet states remain honest. `accepted` + `partial` remains lawful.
- Acceptance appends `HUMAN-ACCEPTED`. Existing ingest / bind / observation provenance is preserved. Pins and objects are not rewritten.
- Re-accept fails `already_accepted`. Accepted Documentation membership and accepted Quality Context bind/unbind fail `facet.accepted_immutable` even while the version remains draft, so the accepted payload cannot live-follow.
- Frozen/accepted versions remain immutable (`version.frozen`). No silent successor.
- Human actor + `qep.baseline.accept` required. AI cannot accept. `setFacetAuthority(..., accepted)` remains fail-closed.
- Named-facet accept emits `qep.application_documentation.accepted` or `qep.application_quality_context.accepted`. It must **not** emit `qep.application_baseline.human_accepted` or `qep.application_intent.accepted`.
- Acceptance must never refresh pins, re-resolve live SoR state, copy QE state, alter Documentation membership, bind additional Quality Context objects, resolve conflicts, infer completeness, or manufacture readiness.
- No customer Review Baseline UI. Overview is unchanged.

---

## Delivered path

| Method | Path                                                                   | Meaning                    |
| ------ | ---------------------------------------------------------------------- | -------------------------- |
| POST   | `/api/v1/qep/applications/{id}/baselines/{vid}/documentation/accept`   | Documentation facet only   |
| POST   | `/api/v1/qep/applications/{id}/baselines/{vid}/quality-context/accept` | Quality Context facet only |
| POST   | `/api/v1/qep/applications/{id}/baselines/{vid}/intent/accept`          | **Unchanged** (Intent-B)   |
| POST   | `/api/v1/qep/applications/{id}/baselines/{vid}/accept`                 | **Retired / fail closed**  |

| Surface      | Location                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Commands     | `recordHumanAcceptanceOfDocumentation`, `recordHumanAcceptanceOfQualityContext` in `packages/qep-application-baseline`   |
| Retired path | `recordHumanAcceptance` throws `application_baseline.human_acceptance.retired`                                           |
| HTTP         | `.../documentation/accept/route.ts`, `.../quality-context/accept/route.ts`; existing `.../accept/route.ts` fail-closed   |
| Events       | `events/qep/application-documentation-accepted/event.yaml`, `events/qep/application-quality-context-accepted/event.yaml` |

---

## Explicitly not in AB-07-A

- AB-07-B customer Review Baseline UI
- Successor / reuse / copy-forward
- Source Context or Environments accept
- Pin refresh, live-follow, copied QE state, Quality Graph
- Completeness wizard, scores, Ready
- AB-04, AB-06, QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05
- QXT / Wave 5

---

## Judging standard

AB-07-A is correctly implemented when a later review can say:

**A human accepted this draft’s Documentation members (with their pins) and/or this draft’s bound Quality Context identities (with their pins) as Baseline authority. Other facets are whatever they already were. The version is not thereby complete.**

It has failed if all-five still works, if empty facets can be accepted, if Intent is re-implemented, if Source/Environments are accepted without binds, if pins are refreshed or copied, if an accepted version is mutated to add payload, or if a completeness wizard appears.

---

**STOP.** Do not reopen AB-07-A. AB-07-B is **not** the next implementation. Successor: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do not reopen AB-06-B. Do not implement QEP-UX-07, AB-03-R, AB-02.3-AI, AB-05, QXT or Wave 5 from this freeze.
