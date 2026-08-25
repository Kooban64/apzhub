# AB-02.2-C — Archive inspect / select

| Field      | Value                                                                                                                                                                                                                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                |
| Date       | 2026-08-23                                                                                                                                                                                                                                                                                    |
| Slice      | **AB-02.2-C**                                                                                                                                                                                                                                                                                 |
| Authority  | Owner decision 2026-08-23 — **AB-02.2-C ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                          |
| Design     | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) **ACCEPTED · FROZEN**                                                                                                                                                                              |
| Prior      | [APZQEP-AB-02.2-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-B-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                       |
| Next       | **AB-02.2-D CLOSED · ACCEPTED · FROZEN** — [APZQEP-AB-02.2-D-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.2-D-IMPLEMENTATION-REPORT.md). **AB-02.3 DESIGN ONLY** — [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) |
| Foundation | Do not reopen. Live Postgres remains the recorded environment item.                                                                                                                                                                                                                           |
| QXT        | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                |
| Wave 5     | **NOT STARTED**                                                                                                                                                                                                                                                                               |

Owner accepts the implementation as reported. Documentation archive acquisition remains distinct from AB-04 source acquisition. Do not reopen this slice, AB-02.2-A/B, or the Minimum Application Baseline Foundation.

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

- documentation archive acquisition remains distinct from AB-04 source acquisition
- ZIP, TAR.GZ/TGZ and TAR are the currently supported archive formats
- archive itself is temporary inspection material, not Application documentation authority
- only selected eligible members are persisted through Platform Documents
- QEP owns Documentation Item/Set/Baseline meaning only
- manifest outcomes remain `included · excluded · duplicate · unsupported · failed · quarantined`
- default exclusion remains governed and overridable with audit
- `public/` and `generated/` are not blanket-excluded
- structural archive inspection does not imply malware safety
- `malwareScanning: false` remains explicit while no scanner exists
- unsafe/quarantined material cannot contribute usable documentation authority
- no operation can establish `accepted`
- bounded synchronous/job-shaped processing is acceptable until a genuine Platform job service exists
- do not create a QEP-specific job framework

---

## Delivered path (frozen)

**Archive → temporary inspection quarantine → safe manifest → default exclusions → explicit select/override → persist selected files to Platform Documents → create/reuse Documentation Items → pin to draft Documentation Set/Baseline**

`POST /api/v1/qep/applications/{id}/documentation-archive-inspections`
`POST /api/v1/qep/applications/{id}/documentation-archive-inspections/{inspectionId}/commit`
