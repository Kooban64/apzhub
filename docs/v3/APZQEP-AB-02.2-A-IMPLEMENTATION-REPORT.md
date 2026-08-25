# AB-02.2-A — Single-file capture + pin

| Field         | Value                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                         |
| Date          | 2026-08-23                                                                                                                                                                                             |
| Slice         | **AB-02.2-A**                                                                                                                                                                                          |
| Authority     | Owner decision 2026-08-23 — **AB-02.2-A ACCEPTED · CLOSED · FROZEN**                                                                                                                                   |
| Design        | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) **ACCEPTED · FROZEN**                                                                                       |
| Next          | **AB-02.2-B/C/D CLOSED · ACCEPTED · FROZEN**. **AB-02.3 DESIGN ONLY** — [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) |
| Foundation    | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                     |
| Live Postgres | [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md) — do not reopen this slice                                                            |
| QXT           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                         |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                        |

Owner accepts the implementation as reported. Do not reopen this slice.

---

```text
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

## Frozen behaviour

- single-file Application-child governed ingest
- bytes stored only through Platform Documents
- QEP stores meaning/authority references, not duplicate document bodies
- immutable `documentId + versionId + SHA-256` pin
- never live-follow a newer document version
- draft Baseline creation when required
- ingest can never establish `accepted`
- duplicate SHA-256 within an Application deterministically reuses the existing Documentation Item
- MIME allow-list and 8 MiB limit
- malware scanning is explicitly reported as unavailable rather than implied
- no quarantined/uninspected content may become usable authority
- no OCR, extraction, AI, condition assessment, archives or customer UI

---

## Delivered path (frozen)

**Customer file → Platform Documents → immutable version/hash → QEP Documentation Item → Documentation Set → draft Application Baseline**

`POST /api/v1/qep/applications/{id}/documentation-ingest`

| Surface                               | Location                                                   |
| ------------------------------------- | ---------------------------------------------------------- |
| Inspect / exclusion / kind suggestion | `packages/qep-application-baseline/src/ingest/`            |
| Orchestrator                          | `ingestSingleFile`                                         |
| Documents gateway `storeContent`      | `DocumentStorageService.storeContent`                      |
| Capture adapter                       | `apps/web/lib/qep/governed-document-capture.ts`            |
| HTTP                                  | `apps/web/lib/api/v1/handlers/qep-documentation-ingest.ts` |

Provenance: `origin: "qep.ingest.single_file"`; frozen `createItem` maps `platform_document` → **IMPORTED**. Do not reopen FND-03.

The live-Postgres certification limitation remains the previously recorded environment evidence item. Do not reopen the Foundation or AB-02.2-A for it.
