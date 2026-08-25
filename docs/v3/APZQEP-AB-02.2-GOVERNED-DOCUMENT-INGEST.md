# AB-02.2 — Governed Document Ingest

| Field         | Value                                                                                                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status        | **DOMAIN DESIGN ACCEPTED · FROZEN**                                                                                                                                                                               |
| Date          | 2026-08-23                                                                                                                                                                                                        |
| Mode          | Design frozen. **AB-02.2-A–D CLOSED · ACCEPTED · FROZEN.** **AB-02.2 GOVERNED DOCUMENT ACQUISITION COMPLETE.** AB-02.3 domain model **ACCEPTED · FROZEN**; implementation **NOT STARTED**. No customer ingest UI. |
| Authority     | Owner decision 2026-08-23 — D1–D12 accepted with D6/D10 clarifications                                                                                                                                            |
| Domain model  | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) **ACCEPTED · FROZEN** — do not reopen                                                                                |
| Foundation    | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                |
| APIs          | [APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                           |
| Documents SoR | [SYSTEM-OF-RECORD.md](../products/apzdocuments/SYSTEM-OF-RECORD.md)                                                                                                                                               |
| QEP boundary  | [PRODUCT-BOUNDARIES.md](../products/apzqep/product-definition/PRODUCT-BOUNDARIES.md) — QEP is not a generic DMS                                                                                                   |
| QXT           | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                    |
| Wave 5        | **NOT STARTED**                                                                                                                                                                                                   |

This is the customer-facing acquisition path that feeds the frozen Documentation authority model. It does not reconstruct missing documentation, classify condition as authority, acquire source trees, or accept Baselines.

```text
files → extracted information → AI understanding → human authority
```

AB-02.2 owns only the first hop: **files and governed references become Documentation Items with provenance**. Everything after that is a later slice.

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

STOP FOR OWNER REVIEW
```

---

## 1. Objective

Determine how APZQEP safely acquires documentation that describes an Application and converts **selected** material into governed **Documentation Items**, without confusing files with understanding or understanding with authority.

APZQEP must support Applications arriving with:

**complete · partial · fragmented · outdated · conflicting · no documentation**

It must not require every project to look the same. Sparse Sets are valid. Empty Sets are valid (`absent` / Documentation facet `missing`).

Customer IA remains **Overview · Define · Test · Issues · Evidence · Release**. Application remains context. Ingest is not a seventh heading.

---

## 2. Frozen laws (do not reopen)

| Law                                       | Consequence for ingest                                                                          |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Condition ≠ Authority                     | Include/exclude, partial packs, and unsupported files are **ingest outcomes**, not facet states |
| Discovery ≠ Acceptance                    | Finding a README later (AB-04) does not accept it                                               |
| Ingest ≠ Acceptance                       | `createItem` remains `known` / `IMPORTED` or `USER-PROVIDED` / `OBSERVED`. Never `accepted`     |
| AI Proposal ≠ Acceptance                  | Kind _suggestion_ is not classification authority (AB-02.3) and not reconstruction (AB-03)      |
| Acceptance ≠ Completeness                 | A later human accept may still hold a partial Set                                               |
| Human authority does not erase provenance | Ingest provenance is retained after AB-07                                                       |

Architecture remains:

**Document/File Plane → QEP Documentation Item → QEP Documentation Set → Application Baseline**

Permissions remain frozen: ingest uses **`qep.baseline.draft`**. `document.write` / `document.storage.write` are Documents machinery grants, not QEP accept. `qep.baseline.accept` is forbidden on this path.

---

## 3. Pipeline — Acquire → Inspect → Select → Register → Pin → Assess

This is the finite ingest model. Each stage is a recordable outcome. Stages after Select must not run for excluded or rejected material.

```text
Acquire    receive bytes or a locator
Inspect    identity, size, type, hash, archive listing — before permanent storage where practical
Select     human (or explicit default policy) chooses what to keep
Register   persist bytes in Platform Documents *or* record an external/source locator
Pin        create/update a Documentation Item; optionally add to the draft Set
Assess     ingest outcome only (registered / excluded / duplicate / failed / unsupported)
```

| Stage        | Owns                                                                          | Does not own                                                               |
| ------------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Acquire**  | Arrival channel                                                               | Source clone (AB-04); Evidence capture                                     |
| **Inspect**  | MIME, size, hash, archive member list, default excludes                       | OCR, text extraction, semantic classification                              |
| **Select**   | Default exclusion policy before permanence, with audited override             | Rigid closed filename blacklist; silent keep-all of generated trees        |
| **Register** | Documents identity+version **or** governed locator                            | A QEP blob store                                                           |
| **Pin**      | Item + optional draft Set membership via frozen `createItem` / `addItemToSet` | `recordHumanAcceptance`                                                    |
| **Assess**   | Per-entry ingest result                                                       | Documentation **condition** (`complete`/`partial`/…) — that is **AB-02.3** |

**Assess in AB-02.2 is operational.** It answers “what happened to this arrival?” It does **not** answer “is this Application’s documentation complete?”

Long archive inspect/select/register must be a **job** (Constitution 012). A small single file may complete in-request under an explicit byte threshold. Workers use a dedicated identity (013).

---

## 4. Acquisition methods

### 4.1 Upload — individual files and archives

**Class today:** QEP path **MISSING**. Native Documents HTTP multipart **MISSING**. In-process `DocumentContentService.storeContent` **EXISTS**. Paperless DMS multipart (`/api/v1/documents/dms`, 10 MiB) **EXISTS** and is **out** — not the SoR.

**Design:** Application-child ingest API (same family as frozen FND-04), not Documents Workbench and not Paperless.

1. Client uploads one file, many files, or one archive (zip / tar.gz).
2. QEP inspects **before** calling Documents to store, except a short-lived staging object if the byte stream cannot be listed in memory.
3. Selected members are captured into **Platform Documents** (create metadata + `storeContent` → immutable version + SHA-256).
4. QEP registers a `platform_document` locator (`documentId` + **pinned** `versionId` + integrity). Never `currentVersionId`.
5. Frozen `createItem` runs with provenance **USER-PROVIDED** (single human upload) or **IMPORTED** (archive/pack).

Gateway today exposes Documents **metadata** only — `documentStorage.storeContent` is **not** on `DocumentPlatformGateway`. AB-02.2 implementation must add a Documents Platform Service capture operation and consume it from QEP. UI/modules must still never call `@apzhub/document-storage` providers.

JSON API body cap is **1 MiB** (`PLATFORM_API_MAX_BODY_BYTES`). Upload **cannot** travel that path. Multipart (as Documents DMS already does) or a signed/direct-to-storage pattern owned by Documents is required. QEP must not raise the global JSON cap to smuggle binaries.

### 4.2 Platform Documents — select / reference

**Class today:** Locator `platform_document` **EXISTS** in the frozen service. FND-04 already creates Items from a locator without copying bodies.

**Design:** Prefer reference over copy. Human selects an existing tenant-visible Document version. QEP validates the pin (Documents available → `not_found` rejects; outage → do not erase historical pins; never live-follow head). Provenance **OBSERVED** or **USER-PROVIDED** per frozen AB-02 table.

No second copy of the blob.

### 4.3 External governed reference

**Class today:** Locator `external_reference` **EXISTS** on the Item. No catalogue of allowed systems. No snapshot mandate.

**Design:** Register `system` + `reference` + optional `revision` + optional integrity. Copying is not required. Identity, provenance, revision/version and integrity/context must be retained. Snapshot/capture of externals remains a **later** decision (frozen F2/F7) — not this design’s default.

Do not build Confluence/SharePoint/GitBook connectors in AB-02.2.

### 4.4 Source-discovered documentation

**Class today:** Locator `source_discovered` **EXISTS**. README / `/docs` / ADRs / specs **may become Items**. Acquisition of the repository is **AB-04**.

**Design:** AB-02.2 defines the **entry contract** (path, `scmRepositoryId`, revision, integrity, provenance **OBSERVED**, Item never `accepted`). AB-02.2 does **not** clone, walk, or watch git. A future AB-04 job calls the same Register → Pin path.

An uploaded zip of a repo is an **archive ingest** (4.1), not Source Context.

---

## 5. Intelligent ingest (not “upload PDF”)

| Concern                                | Design                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Formats**                            | QEP MIME allow-list enforced at Inspect even though Documents `allowedMimeTypes` is currently unused. Seed: PDF, Markdown, HTML, plain text, DOCX, OpenAPI/JSON/YAML, PNG/SVG/JPEG diagrams. Reject generic `application/octet-stream` unless a recognised extension maps to an allowed type                                                                                              |
| **Archives**                           | zip and tar.gz only in v1. List members during Inspect. Do not persist the whole archive as one Documentation Item unless the human selected “keep archive as a pack artefact” **and** it is itself documentation (unusual)                                                                                                                                                               |
| **Include/exclude before persistence** | Governed **default exclusion policy** for obviously irrelevant / generated / dependency / secrets-named material. Inspect-before-persist where practical. Explicit audited override. Not a rigid closed filename blacklist                                                                                                                                                                |
| **Duplicates**                         | SHA-256 match **within Application** → reuse existing Documents version and offer existing Item; do not silently create a second Item. Same hash in another Application is allowed                                                                                                                                                                                                        |
| **Hashes / revisions**                 | SHA-256 hex is canonical (Documents ADR). Pins store algorithm + hex. ETags are never integrity                                                                                                                                                                                                                                                                                           |
| **Versions**                           | New bytes of the same logical document → new Documents **version** + new current Item; previous Item `current: false`. Frozen Sets keep the old pin                                                                                                                                                                                                                                       |
| **Size / resources**                   | Per-object cap = Documents `maxObjectBytes` (config; examples 8–32 MiB). QEP should not exceed it. Archive uncompressed total cap (recommended 256 MiB) and member count cap. Sync threshold (recommended 8 MiB) vs job                                                                                                                                                                   |
| **Malware / file safety**              | No scanner EXISTS. Do not claim one. Quarantine may exist as a state, but **quarantined / uninspected content must never become usable Documentation Item content** or contribute to Baseline authority until the applicable inspection policy permits release. For AB-02.2-A the inspection policy is MIME + size + default exclusion. Passing it is `released`. Never pin `quarantined` |
| **Tenant isolation**                   | Documents RLS + QEP Item/Set tenant + Application isolation. Staging keys under `tenants/{tenantId}/…`                                                                                                                                                                                                                                                                                    |
| **Temporary upload**                   | Documents `stagingDirectory` is config-only today. Use tenant-scoped temp objects with TTL (recommended 24h) and cleanup job. Permanent store only after Select                                                                                                                                                                                                                           |
| **Retention / cleanup**                | Abandoned staging deleted. Rejected/unsupported files not retained. Documents retention remains Documents’ engine; QEP references it                                                                                                                                                                                                                                                      |
| **Provenance**                         | USER-PROVIDED / IMPORTED / OBSERVED as frozen. Never HUMAN-ACCEPTED from ingest                                                                                                                                                                                                                                                                                                           |
| **Kind suggestion**                    | Filename/extension/path heuristic only, stored as a **suggestion**. Item `kind` may be set to seed catalogue or `other`. Semantic classification is AB-02.3                                                                                                                                                                                                                               |
| **Conflicts**                          | Two surviving Items if both selected. Use frozen `recordConflict` when the human or a later AB-02.3 job records disagreement. Ingest does not merge                                                                                                                                                                                                                                       |
| **Replacement / supersession**         | Live catalogue only. Historical pins immutable                                                                                                                                                                                                                                                                                                                                            |
| **Partial imports**                    | Archive may register 7 of 40 members. Outcome list is first-class. Condition of the Application is still AB-02.3                                                                                                                                                                                                                                                                          |
| **Failed extraction**                  | Out of AB-02.2. Opaque files may still be registered and pinned                                                                                                                                                                                                                                                                                                                           |
| **Unsupported files**                  | Inspect reject. No Documents object. No Item                                                                                                                                                                                                                                                                                                                                              |
| **Production DB contents**             | Forbidden as ingest (programme rule)                                                                                                                                                                                                                                                                                                                                                      |
| **Secrets-bearing files**              | Default exclude `.env`, `*.pem`, credential-like names. If forced include, still no logging of content                                                                                                                                                                                                                                                                                    |

### Default exclusion policy (reusable principle; deeper source policy is AB-04)

This is a **default exclusion policy**, not a closed filename blacklist. Unusual but legitimate documentation must remain ingestible via explicit audited override.

Default exclusions include generated and non-authoritative trees and secrets-named files — for example `node_modules/`, `vendor/`, `.git/`, `dist/`, `build/`, `coverage/`, `.next/`, `__pycache__/`, OS junk (`__MACOSX`, `Thumbs.db`), and secrets-named files (`.env`, `*.pem`).

APZQEP acquires what it needs to understand and engineer quality. It does not indiscriminately copy entire project payloads.

---

## 6. AI boundary

AB-02.2 **may** prepare material for later extraction (stable pins, hashes, kinds-as-hints).

It does **not**:

- reconstruct missing documentation (AB-03)
- establish accepted Intent
- silently resolve conflicts
- accept Documentation or the Baseline
- write `AI-PROPOSED` as if it were ingest (that provenance is for AB-03)

Result of ingest: **governed material with provenance — not human authority.**

---

## 7. Reuse before build — exists versus add

Inspected 2026-08-23.

| Capability                                                               | Class                 | Use in AB-02.2                                                                                     |
| ------------------------------------------------------------------------ | --------------------- | -------------------------------------------------------------------------------------------------- |
| Platform Document identity, versions, SHA-256, audit, RLS, S3/filesystem | **EXISTS**            | Machinery for captured bytes                                                                       |
| `DocumentContentService.storeContent`                                    | **EXISTS** in-process | Server capture path                                                                                |
| `DocumentPlatformGateway` storeContent                                   | **MISSING**           | **Add** — QEP must not import storage SDKs                                                         |
| Native `/api/v1/documents` multipart                                     | **MISSING**           | Do not wait for Documents Workbench UX; QEP Application-child multipart calling the new gateway op |
| Documents MIME allow-list enforcement                                    | **PARTIAL**           | Enforce in QEP Inspect regardless                                                                  |
| Paperless `/api/v1/documents/dms`                                        | **EXISTS**            | **Do not use** as Application documentation SoR                                                    |
| Evidence capture, hash, quarantine state                                 | **EXISTS**            | Copy **patterns** only. Wrong SoR. 1 MiB JSON cap. Separate disk                                   |
| Frozen `createItem` / `addItemToSet` / locators                          | **EXISTS**            | Register → Pin                                                                                     |
| FND-04 Application-child HTTP                                            | **EXISTS**            | Extend this family; do not invent a Documents-shaped QEP API                                       |
| `qep.baseline.draft`                                                     | **EXISTS**            | Ingest permission                                                                                  |
| OCR / Tika / mammoth / unpdf                                             | **MISSING**           | Out — AB-02.3                                                                                      |
| Malware scanner                                                          | **MISSING**           | Quarantine **pattern** only                                                                        |
| Platform job/worker for ingest                                           | **PARTIAL**           | 012 requires jobs; wire to existing job lifecycle when implementing                                |
| Law documents                                                            | **EXISTS** elsewhere  | Not this SoR                                                                                       |

**Do not create a second document-management system inside QEP.**

---

## 8. Explicit slice separation

| Slice                                                | Owns                                                                                                  | Does not own                                                                                              |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **AB-02.2 governed ingest**                          | Acquire → Inspect → Select → Register → Pin → operational Assess                                      | Condition vocabulary as authority; extraction; AI reconstruction; git clone; accept ceremony; Overview UI |
| **AB-02.3 documentation condition / classification** | Derived kind/condition **proposals**; conflict identification from content; failed-extraction records | Ingest bytes; `accepted`; Intent; completeness %                                                          |
| **AB-03 AI-assisted understanding / reconstruction** | Propose missing docs / intent / explanations with `AI-PROPOSED`                                       | Silent accept; becoming the DMS                                                                           |
| **AB-04 source acquisition**                         | Connected SCM, snapshots, walking README/`docs`                                                       | Treating the repo as a Documentation Set; discovery = acceptance                                          |

AB-07 remains the Baseline acceptance ceremony. QEP-UX-02 remains Overview honesty, not the ingest engine.

---

## 9. Owner decisions — ACCEPTED (2026-08-23)

**D1–D12 ACCEPTED**, with two clarifications:

| #       | Decision                                                                                                                                                                                                                                    | Outcome                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **D1**  | Pipeline **Acquire → Inspect → Select → Register → Pin → Assess** with Assess = ingest outcome, not documentation condition                                                                                                                 | **ACCEPTED**             |
| **D2**  | Capture bytes only into Platform Documents via a new Documents Platform Service store operation; QEP orchestrates; never Evidence, Paperless, or a QEP blob store                                                                           | **ACCEPTED**             |
| **D3**  | Prefer referencing existing Documents versions over copying                                                                                                                                                                                 | **ACCEPTED**             |
| **D4**  | External references allowed without mandatory snapshot                                                                                                                                                                                      | **ACCEPTED**             |
| **D5**  | Source-discovered is a **slot** in AB-02.2; AB-04 implements discovery                                                                                                                                                                      | **ACCEPTED**             |
| **D6**  | Governed **default exclusion policy** for obviously irrelevant / generated / dependency material, inspect-before-persist where practical, explicit audited override. **Not** a rigid closed filename blacklist                              | **ACCEPTED** (clarified) |
| **D7**  | MIME allow-list enforced by QEP; opaque binaries rejected                                                                                                                                                                                   | **ACCEPTED**             |
| **D8**  | Ingest permission remains `qep.baseline.draft`; do not add `qep.baseline.ingest` in this slice                                                                                                                                              | **ACCEPTED**             |
| **D9**  | If no draft Baseline exists, ingest **may** create a draft version; it must never create `accepted`                                                                                                                                         | **ACCEPTED**             |
| **D10** | Quarantine may exist before a scanner is integrated, but quarantined / uninspected content must **not become usable Documentation Item content** or contribute to Baseline authority until the applicable inspection policy permits release | **ACCEPTED** (clarified) |
| **D11** | Customer ingest UI is **out** of AB-02.2-A. First implementation is Application-child API. Do not let an engineering upload form become product UX                                                                                          | **ACCEPTED**             |
| **D12** | Do not reopen AB-FND-01–04; live Postgres remains the separate certification item                                                                                                                                                           | **ACCEPTED**             |

---

## 10. Implementation programme (A→D)

These are slices of **one** governed-ingest capability, not independent products.

| Slice         | In                                                                                                                                                                                    | Status                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| **AB-02.2-A** | Documents gateway `storeContent`; single-file Application-child multipart; Inspect → Store → Register → Pin; MIME/size/hash; duplicate-within-Application; draft Baseline if required | **CLOSED · ACCEPTED · FROZEN** |
| **AB-02.2-B** | Reference existing Documents versions (no copy)                                                                                                                                       | **CLOSED · ACCEPTED · FROZEN** |
| **AB-02.2-C** | Archive inspect/select, default exclusion policy, partial import report, bounded operation states                                                                                     | **CLOSED · ACCEPTED · FROZEN** |
| **AB-02.2-D** | External reference registration                                                                                                                                                       | **CLOSED · ACCEPTED · FROZEN** |

Capability closed: [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md). AB-02.3 domain: [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) **ACCEPTED · FROZEN**. Implementation inventory: [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) — **NOT STARTED**.

---

## STOP FOR OWNER REVIEW

Do not implement AB-02.3 from this ingest design. Do not start AB-03–07 or QEP-UX-02 from this slice. AB-04 remains the source-code acquisition capability.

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

STOP FOR OWNER REVIEW
```
