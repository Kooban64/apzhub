# AB-02.2-B — Existing Platform Documents reference

| Field         | Value                                                                                                                                                                                                |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                       |
| Date          | 2026-08-23                                                                                                                                                                                           |
| Slice         | **AB-02.2-B**                                                                                                                                                                                        |
| Authority     | Owner decision 2026-08-23 — **AB-02.2-B ACCEPTED · CLOSED · FROZEN**                                                                                                                                 |
| Design        | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) **ACCEPTED · FROZEN**                                                                                     |
| Prior         | [APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                              |
| Next          | **AB-02.2-C/D CLOSED · ACCEPTED · FROZEN**. **AB-02.3 DESIGN ONLY** — [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) |
| Foundation    | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                   |
| Live Postgres | [APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md](./APZQEP-FOUNDATION-LIVE-POSTGRES-CERTIFICATION-ITEM.md) — do not reopen Foundation or A/B                                                   |
| QXT           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                       |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                      |

Owner accepts the implementation as reported. Do not reopen this slice, AB-02.2-A, or the Minimum Application Baseline Foundation.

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

STOP FOR OWNER REVIEW
```

---

## Frozen behaviour

- existing Platform Documents may be incorporated by governed reference without copying bytes
- a specific `documentId + versionId` is pinned
- `currentVersionId` or another moving pointer is not historical authority
- Documents supplies authoritative version metadata/checksum
- caller-supplied hashes are verification only
- exact version/hash duplicates are deterministically reused
- filename is never document identity
- Documents availability is required to establish a new unverified Platform Document reference
- existing governed pins remain valid during a Documents outage
- cross-tenant/inaccessible references fail closed
- accepted historical membership remains immutable
- the operation cannot establish `accepted`
- provenance remains explicit (`origin: "qep.ingest.platform_document_reference"`)

---

## Delivered path (frozen)

**Application → select/reference existing Platform Document version → inspect authority/access → create/reuse Documentation Item → pin to Documentation Set → draft Application Baseline**

`POST /api/v1/qep/applications/{id}/documentation-references`
