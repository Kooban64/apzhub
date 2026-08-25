# AB-02.3-B — Deterministic Content Understanding

| Field       | Value                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status      | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                |
| Date        | 2026-08-23                                                                                                                                                    |
| Slice       | **AB-02.3-B**                                                                                                                                                 |
| Authority   | Owner decision 2026-08-23 — **AB-02.3-B ACCEPTED · CLOSED · FROZEN**                                                                                          |
| Domain      | [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) **ACCEPTED · FROZEN** (C1–C12) |
| Inventory   | [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) **ACCEPTED · LOCKED**                                              |
| Predecessor | [APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                       |
| Next        | **AB-02.3-C** — [APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md)                                                      |
| Foundation  | Do not reopen. Live Postgres remains the recorded environment item.                                                                                           |
| QXT         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                |
| Wave 5      | **NOT STARTED**                                                                                                                                               |

This slice gives APZQEP a durable, historically correct answer to:

**“What content was APZQEP actually capable of understanding from this governed Documentation Item pin?”**

It is understanding machinery, not documentation judgement. Failure to parse is recorded as an APZQEP understanding limit. It does not mean the document is poor, incomplete, or unaccepted.

Protected distinction:

**“I couldn't understand this document” must never become “this document is poor.”**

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
CLOSED · ACCEPTED · FROZEN

AB-02.3-C:
AUTHORISED — IMPLEMENT ONLY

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

- `ade_` identity and insert-only persistence of `DocumentationExtraction`
- three frozen understanding states only: `registered_not_content_understood` · `metadata_understood` · `content_understood`
- no percentages, confidence scores, quality scores, or extra states
- pin-bound history: a later document version is a new understanding cycle; old-pin rows are never rewritten
- same pin + same digest/state/method/reason reuses the existing `ade_` (idempotent)
- same pin + different result creates a new `ade_` with `supersedesExtractionId`; prior retained
- deterministic extractors: UTF-8 plain text, Markdown, JSON (structure preserved), YAML (structure preserved via existing `yaml` parser)
- JSON/YAML parse failure → `metadata_understood` + `parse_failed`; Item is not discarded and is not called bad
- images/SVG/PDF/DOCX/HTML → `metadata_understood` + `extractor_unavailable` when bytes are present; HTML remains a recorded gap (`htmlExtractorAvailable() === false`)
- `locator_only` external references are not fetched and remain `registered_not_content_understood`
- revision/hash-pinned externals are not fetched; they may be `metadata_understood` with reason `locator_only`
- `content_understood` means extractable/readable, not correct, complete, current, consistent, authoritative, or accepted
- C8 may now cite a real `ade_` on observation evidence; unknown/fabricated ids fail; extraction success does **not** manufacture `ado_` observations
- tenant/Application isolation and RLS consistent with `qep-application-baseline`
- runtime AuthZ/audit on the existing Baseline service (`qep.baseline.draft` to write, `qep.baseline.read` to read, `qep.baseline.accept` unused)
- Application-child APIs in the existing family
- no understand operation can establish Baseline or facet `accepted`
- no assessment conclusions (`complete` / `partial` / `fragmented` / `outdated` / `conflicting` / `absent`)
- conflicts remain `adc_`; no content-derived conflict creation

---

## Delivered path

**Documentation Item → immutable pin → retrieve governed content where available → deterministic extract/parse → extraction artefact → understanding state**

| Method | Path                                                                     |
| ------ | ------------------------------------------------------------------------ |
| GET    | `/api/v1/qep/applications/{id}/documentation-extractions`                |
| POST   | `/api/v1/qep/applications/{id}/documentation-extractions`                |
| GET    | `/api/v1/qep/applications/{id}/documentation-extractions/{extractionId}` |

POST body: `{ "itemId": "adi_…" }`. No PATCH or DELETE. No accept route on this family.

| Surface          | Location                                                                                            |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| Domain / runtime | `packages/qep-application-baseline` (`understanding/`, `ade_` SoR)                                  |
| Persistence      | `packages/config/drizzle/0169_apz_qep_documentation_extraction_sor.sql`, `0170_…_rls.sql`           |
| HTTP             | `apps/web/app/api/v1/qep/applications/[applicationId]/documentation-extractions/`                   |
| Event            | `events/qep/documentation-extraction-recorded/event.yaml` (`qep.documentation_extraction.recorded`) |

Bytes remain in Platform Documents. `ade_` is derived understanding, not a second document SoR.

The public Documents gateway still does not return binary (APZDOCS-003). B retrieves governed bytes through an authorised `PlatformDocumentContentReader` port when a reader can supply them; HTTP tests inject pinned bytes. When only Documents metadata is available, the state is honest `metadata_understood` + `bytes_unavailable`. This is not treated as a documentation-quality failure. Do not reopen APZDOCS to close that production-readiness path in this slice.

---

## Certification

Owner-required coverage is present:

- deterministic text extraction
- Markdown
- JSON valid / invalid
- YAML valid / invalid
- immutable pin binding
- repeat / idempotent extraction
- new document version creates independent understanding
- locator-only remains not-content-understood
- metadata-only image/diagram behaviour
- unsupported / unavailable extractor behaviour
- extraction artefact integrity/hash
- tenant / Application isolation
- AuthZ
- audit
- inability to establish `accepted`
- inability to create assessment conclusions
- frozen AB-02.2 and AB-02.3-A regressions

**Result:** `169 passed`, `1 skipped` in the AB-02.3-B plus frozen-baseline / observation / ingest / HTTP run.

The skipped test is the existing live Postgres repository contract. `DATABASE_URL` remains unset. Recorded against [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md). Persistence tests were not weakened. Foundation, AB-02.2, and AB-02.3-A were not reopened.

---

## Explicitly not done

- complete / partial / fragmented / outdated / conflicting / absent assessment (AB-02.3-C)
- missing-document inference
- documentation comparison
- `adc_` conflict creation from content
- AI classification or reconstruction
- PDF / DOCX extraction
- OCR or semantic diagram understanding
- HTML text extraction (gap recorded; no Cheerio/browser extractor added)
- source acquisition
- code↔documentation analysis
- customer UI, Documentation Review, QEP-UX-02
- AB-03+
- QXT changes

---

Owner accepts the implementation as reported. Do not reopen this slice because `DATABASE_URL` is unavailable.

Preserve permanently:

**Extraction ≠ assessment.**
**Content understood ≠ content correct.**
**Failure to understand ≠ poor documentation.**
