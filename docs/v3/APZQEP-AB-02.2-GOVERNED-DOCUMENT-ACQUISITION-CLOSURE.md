# AB-02.2 — Governed Document Acquisition Closure

| Field     | Value                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status    | **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                    |
| Date      | 2026-08-23                                                                                                                                                                                                   |
| Authority | Owner decision 2026-08-23 — **AB-02.2-D ACCEPTED · CLOSED · FROZEN**; **AB-02.2 GOVERNED DOCUMENT ACQUISITION COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                        |
| Design    | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) **ACCEPTED · FROZEN**                                                                                             |
| Domain    | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) **ACCEPTED · FROZEN** — do not reopen                                                                           |
| Next      | **AB-02.3 DOMAIN MODEL ACCEPTED · FROZEN. IMPLEMENTATION NOT STARTED.** [domain](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) · [inventory](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) |
| QXT       | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                               |
| Wave 5    | **NOT STARTED**                                                                                                                                                                                              |

APZQEP now has four governed documentation entry paths. They are acquisition mechanisms, **not four authority models**. All terminate in the same frozen chain.

---

```text
AB-02.2-A: CLOSED · ACCEPTED · FROZEN
AB-02.2-B: CLOSED · ACCEPTED · FROZEN
AB-02.2-C: CLOSED · ACCEPTED · FROZEN
AB-02.2-D: CLOSED · ACCEPTED · FROZEN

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

## Four paths, one authority model

```text
Document/File Plane → Documentation Item → Documentation Set → Application Baseline
```

| Path                                | Flow                                                                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **A — Direct file acquisition**     | Customer file → inspect → Platform Documents → Documentation Item → Documentation Set → draft Application Baseline                             |
| **B — Existing Platform Document**  | Existing pinned Platform Document version → Documentation Item → Documentation Set → draft Application Baseline                                |
| **C — Documentation archive**       | Archive → temporary inspection → manifest → select → Platform Documents → Documentation Items → Documentation Set → draft Application Baseline |
| **D — External governed reference** | External locator/revision identity → Documentation Item → Documentation Set → draft Application Baseline                                       |

Reports: [A](./APZQEP-AB-02.2-A-IMPLEMENTATION-REPORT.md) · [B](./APZQEP-AB-02.2-B-IMPLEMENTATION-REPORT.md) · [C](./APZQEP-AB-02.2-C-IMPLEMENTATION-REPORT.md) · [D](./APZQEP-AB-02.2-D-IMPLEMENTATION-REPORT.md)

Platform Documents owns captured bytes/version/hash. QEP owns Documentation Item/Set/Baseline meaning. External material may be represented without copying or fetching. Source-code acquisition remains **AB-04**.

---

## Permanent laws (unchanged)

**Acquisition ≠ Understanding**

**Discovery ≠ Acceptance**

**Ingest ≠ Acceptance**

**Condition ≠ Authority**

**AI proposal ≠ Acceptance**

**Acceptance ≠ Completeness**

**Human authority does not erase provenance**

AB-02.2 does not determine whether documentation is complete, correct, current or internally consistent.

That is AB-02.3.

---

## Explicitly closed

Do not reopen AB-02.2-A–D, the ingest design, or the Minimum Application Baseline Foundation to add condition assessment, extraction, AI classification, source acquisition, or customer ingest UI.

Do not implement AB-02.3 from this closure. Domain frozen: [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md). Inventory: [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) — **PLANNING ONLY · NOT STARTED**.
