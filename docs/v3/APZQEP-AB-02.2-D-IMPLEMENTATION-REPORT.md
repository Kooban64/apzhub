# AB-02.2-D — Governed external references

| Field      | Value                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                            |
| Date       | 2026-08-23                                                                                                                                                                |
| Slice      | **AB-02.2-D**                                                                                                                                                             |
| Authority  | Owner decision 2026-08-23 — **AB-02.2-D ACCEPTED · CLOSED · FROZEN**                                                                                                      |
| Design     | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) **ACCEPTED · FROZEN**                                                          |
| Prior      | [APZQEP-AB-02.2-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-C-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                   |
| Capability | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**            |
| Next       | **AB-02.3 DESIGN / RECONCILIATION ONLY** — [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) |
| Foundation | Do not reopen. Live Postgres remains the recorded environment item.                                                                                                       |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                            |
| Wave 5     | **NOT STARTED**                                                                                                                                                           |

Owner accepts the implementation as reported. Do not reopen this slice or AB-02.2-A–C.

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

- external documentation may be represented without copying or fetching its content
- locator and document identity/revision are distinct concepts
- `locator_only` is explicitly mutable
- `revision_pinned`, `hash_pinned`, and `revision_and_hash_pinned` represent only authority actually supplied
- revision/hash information is never invented
- duplicate identity is governed identity, not display name
- a locator-only reference and a later pinned revision are different identities
- registration performs no network content fetch
- unsafe/credential-bearing/internal-network locators fail closed
- audit records must not leak credentials or unsafe locator data
- external-reference registration cannot claim content was inspected or remains unchanged
- external-reference registration cannot establish `accepted`
- provenance remains `qep.ingest.external_reference`

---

## Delivered path (frozen)

**Application → register external locator/revision identity → validate → create/reuse Documentation Item → pin to draft Documentation Set/Baseline**

`POST /api/v1/qep/applications/{id}/documentation-external-references`
