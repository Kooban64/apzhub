# AB-02.3-A — Observation Authority Foundation

| Field       | Value                                                                                                                                                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status      | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                 |
| Date        | 2026-08-23                                                                                                                                                     |
| Slice       | **AB-02.3-A**                                                                                                                                                  |
| Authority   | Owner decision 2026-08-23 — **AB-02.3-A ACCEPTED · CLOSED · FROZEN**                                                                                           |
| Domain      | [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) **ACCEPTED · FROZEN** (C1–C12)  |
| Inventory   | [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) **ACCEPTED · LOCKED**                                               |
| Acquisition | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN** |
| Next        | **AB-02.3-B** — [APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md)                                                       |
| Foundation  | Do not reopen. Live Postgres remains the recorded environment item.                                                                                            |
| QXT         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                 |
| Wave 5      | **NOT STARTED**                                                                                                                                                |

Owner accepts the implementation as reported. Do not reopen this slice because `DATABASE_URL` is unavailable.

This slice gives APZQEP a durable, historically correct answer to:

**“What did APZQEP observe, about what, and what caused it to say that?”**

It does not understand content, assess documentation condition, reconstruct missing documents, or accept a Baseline.

---

```text
AB-02.2:
COMPLETE · ACCEPTED · CLOSED · FROZEN

AB-02.3 DOMAIN MODEL:
ACCEPTED · FROZEN

AB-02.3 IMPLEMENTATION INVENTORY:
ACCEPTED · LOCKED

AB-02.3-A:
CLOSED · ACCEPTED · FROZEN

AB-02.3-B:
AUTHORISED — IMPLEMENT ONLY

AB-02.3-C:
NOT AUTHORISED

AB-02.3-AI:
DEFERRED

AB-03–07:
NOT STARTED

QEP-UX-02–09:
NOT STARTED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED
```

---

## Delivered behaviour

- `ado_` identity and insert-only persistence of `DocumentationObservation`
- explicit scopes: Item · kind-group · Set · Documentation facet
- frozen observation provenance: `USER-PROVIDED · OBSERVED · INFERRED · AI-PROPOSED` only
- C8 evidence envelope: statement, scope, cause, provenance, timestamp, and only those justifying fields that actually apply
- C10 pin binding: observations belong to the pin assessed; a later document version is a new assessment context
- same-pin reassessment creates a new observation and retains the prior record (`supersedesObservationId`)
- tenant/Application isolation and RLS consistent with `qep-application-baseline`
- runtime AuthZ/audit on the existing Baseline service (`qep.baseline.draft` to write, `qep.baseline.read` to read, `qep.baseline.accept` unused)
- Application-child APIs in the existing family
- `HUMAN-ACCEPTED` rejected on observations
- no observation operation can establish Baseline or facet `accepted`
- conflicts remain `adc_`; no second conflict authority
- extraction identity is rejected rather than implied (`extraction_not_available`)

A valid observation may omit inapplicable envelope fields. AB-02.3-A does not extract content merely to fill the envelope.

---

## Delivered path

**Application → record scoped observation with cause + provenance + C8 envelope → insert-only `ado_` bound to the assessed pin → historical list/get**

| Method | Path                                                                       |
| ------ | -------------------------------------------------------------------------- |
| GET    | `/api/v1/qep/applications/{id}/documentation-observations`                 |
| POST   | `/api/v1/qep/applications/{id}/documentation-observations`                 |
| GET    | `/api/v1/qep/applications/{id}/documentation-observations/{observationId}` |

No PATCH or DELETE. No accept route on this family.

| Surface          | Location                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Domain / runtime | `packages/qep-application-baseline`                                                                   |
| Persistence      | `packages/config/drizzle/0167_apz_qep_documentation_observation_sor.sql`, `0168_…_rls.sql`            |
| HTTP             | `apps/web/app/api/v1/qep/applications/[applicationId]/documentation-observations/`                    |
| Event            | `events/qep/documentation-observation-recorded/event.yaml` (`qep.documentation_observation.recorded`) |

---

## Certification

Owner-required coverage is present:

- observation creation with each valid scope
- Application/tenant isolation
- evidence-envelope validation
- pin identity preservation
- observation history immutability
- same-pin supersession
- new-version/new-pin independence
- provenance preservation
- rejection of `HUMAN-ACCEPTED`
- inability of observation APIs to establish Baseline acceptance
- AuthZ
- audit
- direct API misuse
- frozen AB-FND and AB-02.2 regression

**Result:** `151 passed`, `1 skipped` in the AB-02.3-A plus frozen-baseline/ingest run.

The skipped test is the existing live Postgres repository contract. `DATABASE_URL` remains unset. Recorded against [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md). Persistence tests were not weakened. Foundation slices were not reopened.

---

## Explicitly not done

- text/JSON/YAML extraction and content-understanding state processing (AB-02.3-B)
- documentation condition assessment and automatic missingness detection (AB-02.3-C)
- AI analysis or reconstruction (AB-02.3-AI deferred; reconstruction is AB-03)
- PDF/DOCX/OCR or semantic diagram understanding
- customer UI, Documentation Review, Visual 01 / QEP-UX-02
- a seventh APZQEP heading
- QXT changes

The inventory’s earlier planning note that A might persist extraction/understanding rows is superseded by the Owner AUTHORISE letter: extraction is not available in A, and implying analysed content is forbidden.

---

Owner accepts the implementation as reported. Do not reopen this slice because `DATABASE_URL` is unavailable.
