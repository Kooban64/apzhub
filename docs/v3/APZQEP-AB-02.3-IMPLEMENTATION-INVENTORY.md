# AB-02.3 — Finite Implementation Inventory

| Field       | Value                                                                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status      | **ACCEPTED · LOCKED**                                                                                                                                                                                                                |
| Date        | 2026-08-23                                                                                                                                                                                                                           |
| Authority   | Owner decision 2026-08-23 — finite programme **A → B → C ACCEPTED · LOCKED**. **AB-02.3-A CLOSED · ACCEPTED · FROZEN.** **AB-02.3-B CLOSED · ACCEPTED · FROZEN.** **AB-02.3-C CLOSED · ACCEPTED · FROZEN.** AB-02.3-AI **DEFERRED**. |
| Domain      | [APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md](./APZQEP-AB-02.3-DOCUMENTATION-CONDITION-AND-CLASSIFICATION.md) **ACCEPTED · FROZEN**                                                                                 |
| Acquisition | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                                       |
| AB-02.3-A   | [APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                              |
| AB-02.3-B   | [APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                              |
| AB-02.3-C   | [APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                              |
| Service     | `qep-application-baseline` — do not add a second documentation-intelligence service                                                                                                                                                  |
| QXT         | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                       |
| Wave 5      | **NOT STARTED**                                                                                                                                                                                                                      |

This inventory is **ACCEPTED · LOCKED**. The finite minimum programme is **A → B → C**. Do not expand it unless repository evidence demonstrates a genuine missing prerequisite.

**AB-02.3-A is CLOSED · ACCEPTED · FROZEN.** **AB-02.3-B is CLOSED · ACCEPTED · FROZEN.** **AB-02.3-C is CLOSED · ACCEPTED · FROZEN.** AI is not authorised from this file.

Each later slice still requires **AUTHORISE → IMPLEMENT → TEST → OWNER REVIEW → ACCEPT/FREEZE → NEXT**.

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
CLOSED · ACCEPTED · FROZEN

AB-02.3-AI:
DEFERRED

UNDERSTAND CAPABILITY RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

AB-03-I DOMAIN MODEL:
ACCEPTED · FROZEN

AB-03-I-A:
CLOSED · ACCEPTED · FROZEN

AB-03-I-B:
CLOSED · ACCEPTED · FROZEN

UNDERSTAND IMPLEMENTATION CHECKPOINT:
DESIGN / RECONCILIATION ONLY · AWAITING OWNER REVIEW

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

QEP-UX-02–09:
NOT STARTED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED
```

---

## 1. Frozen laws this programme must not violate

**Condition is not authority.**
**Condition is not a score.**
**Registration is not content understanding.**
**Content understanding is not correctness.**
**Observation is not acceptance.**
**AI proposal is not acceptance.**
**Human acceptance does not erase provenance.**

C8 is an invariant: an observation without sufficient evidence must not masquerade as analysed knowledge.

C10 is permanent: historical observations follow their historical pin.

Do not add a separate certainty model. Do not treat `locator_only` as content-analysed. Do not classify diagrams as unsupported merely because OCR is missing.

---

## 2. Repository reconciliation (inspected 2026-08-23)

Classes: **EXISTS · REUSE · EXTEND · MISSING · FORBIDDEN · OUT**.

### 2.1 Already in `qep-application-baseline`

| Piece                                                              | Class      | Honest role in AB-02.3                                                                       |
| ------------------------------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------- |
| Application Baseline versions, facets, provenance                  | **EXISTS** | Authority layer. Observations must not write `accepted`                                      |
| Documentation Item / Set / pinned membership (`adi_` / `ads_`)     | **EXISTS** | What AB-02.3 assesses. Do not reopen ingest                                                  |
| Optional Item/Set/facet `condition`                                | **EXISTS** | Primary characterisation only when one label is honest (C3)                                  |
| Condition vocabulary                                               | **EXISTS** | `complete · partial · fragmented · outdated · conflicting · absent` — never a score          |
| `PROVENANCE_KINDS`                                                 | **EXISTS** | Certainty axis for `ado_`. `HUMAN-ACCEPTED` forbidden on observations                        |
| `DocumentationConflict` `adc_`, `recordConflict`, HTTP list/record | **EXISTS** | **The** conflict SoR. **EXTEND** assessment payload later; do not add a second family        |
| Kind catalogue + filename heuristic `suggestDocumentationKind`     | **EXISTS** | Ingest hint only (`INFERRED`). Not AB-02.3 classification authority                          |
| Permissions `qep.baseline.read \| draft \| accept`                 | **EXISTS** | Read to view; draft to record observations on a **draft**; accept **forbidden** on this path |
| Application-child HTTP under `/api/v1/qep/applications/{id}/…`     | **EXISTS** | Same envelope. New observation/extraction routes belong here                                 |
| Ingest MIME allow-list (PDF, DOCX, HTML, images, text, JSON, YAML) | **EXISTS** | Envelope of **registration**. Extractability is a **subset**                                 |
| External `locator_only` (AB-02.2-D)                                | **EXISTS** | Known **reference**. Must remain `registered_not_content_understood`                         |

### 2.2 Platform Documents and extractors

| Piece                                                     | Class              | Honest role                                                                    |
| --------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| `documentStorage.storeContent` / `readContent`            | **EXISTS · REUSE** | Bytes for captured pins. Extraction reads here; QEP Postgres is not a blob SoR |
| UTF-8 / markdown / plain text                             | **REUSE**          | First deterministic extractor                                                  |
| `JSON.parse`                                              | **REUSE**          | JSON / OpenAPI-as-JSON                                                         |
| `yaml` package (`platform-runtime` already depends)       | **REUSE**          | YAML / OpenAPI-as-YAML                                                         |
| HTML text extraction library                              | **MISSING**        | Allowed MIME; not in the minimum programme                                     |
| PDF **generation** (`reporting-core` `renderPdfDocument`) | **EXISTS**         | **Wrong direction.** Do not reuse as a parser                                  |
| PDF text extraction                                       | **MISSING**        | Visible gap. Do not silently add `pdf-parse` / unpdf / pdfjs                   |
| DOCX (`mammoth` or equivalent)                            | **MISSING**        | Visible gap                                                                    |
| OCR / Tesseract / vision                                  | **MISSING**        | Visible gap. Images stay `metadata_understood`                                 |
| External URL fetch                                        | **FORBIDDEN**      | Still forbidden as a side effect of “understanding”                            |

### 2.3 AI

| Piece                                      | Class              | Honest role                                                                                                                                                                                                            |
| ------------------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qep-ai` proposal types                    | **EXISTS**         | `user_story`, `acceptance_criterion`, `test_case`, suite/plan/charter, UX criteria, `trace_link`, plus forbidden destinations (risk/defect/gate/certification). **No** documentation-kind, condition, or conflict type |
| `ACCEPT_ACTIONS` includes `analyse_only`   | **PARTIAL**        | Enum exists. `acceptActionFor()` today returns only `accept` or `forbidden`. Analyse-only is **not wired**                                                                                                             |
| AI review queue `/workspace/qep/ai-review` | **EXISTS**         | Human review UX pattern. QEP-UX / AB-03 territory for customer use, not a substitute for AB-02.3 persistence                                                                                                           |
| Guards: AI does not certify                | **EXISTS · REUSE** | Extend later so documentation-analysis types cannot accept Documentation                                                                                                                                               |

### 2.4 Persistence gap (this is why A exists)

Inspected schema `qep_documentation_item` / `_set` / `_set_member` / `_conflict` (migration `0165`). **No** observation table. **No** extraction table. **No** `ado_` identifier. Content-understanding states are **not** stored.

AB-02.3 cannot be “a few observation strings on Item.condition”. That would violate C3/C8/C10.

### 2.5 Customer surface gap

QEP-UX-01 is frozen six-heading IA. QEP-UX-02 (Overview composition) is **NOT STARTED** and must not fake Baseline authority. There is **no** customer surface that can show: known documentation, inspected content, observations, conflicts, evidence, and unknowns. AB-02.2 acquisition was API-only (no ingest UI). A usable _engine_ can exist before UX; a usable _product_ cannot leave this unexplained.

---

## 3. Slice-shape reconciliation (do not assume A–D)

The earlier design listed six slices (A observation, B extractors, C `adc_` payload, D missingness, E PDF/DOCX, F AI). Owner’s expected shape was four (A foundation, B deterministic understanding, C assessment, D AI).

Repository + frozen boundary amend that as follows:

| Candidate                                   | Verdict                                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A — Observation Authority Foundation**    | **IN minimum.** Nothing persists `ado_` or the C8 envelope today.                                                                                                                                            |
| **B — Deterministic Content Understanding** | **IN minimum.** `readContent` + text/JSON/YAML exist; derived artefacts do not. No AI.                                                                                                                       |
| **C — Documentation Assessment**            | **IN minimum.** Absorb former “C conflicts” and “D missingness” into **one** assessment slice. Splitting them would ship observations without using them.                                                    |
| **D — AI-Assisted Documentation Analysis**  | **NOT in the minimum programme.** Analyse-of-supplied-docs belongs to AB-02.3 _if later authorised_; reconstruct-what-is-missing belongs to **AB-03**. Do not sequence AI as the fourth implementation step. |
| Former E PDF/DOCX                           | **Visible capability gap.** Not a silent dependency. Not in the minimum.                                                                                                                                     |
| OCR / semantic image understanding          | **Later than PDF/DOCX.** Images remain `metadata_understood`.                                                                                                                                                |
| HTML text extraction                        | **Later than B.** HTML is a registered MIME, not first-class understanding.                                                                                                                                  |
| Customer Documentation Review UX            | **Named in this programme, implemented later** (QEP-UX-02 + a review surface). Not a seventh IA heading. Not inside A–C code.                                                                                |

**Minimum finite programme: A → B → C.**

A usable Quality Engineering capability after C: APZQEP can persist scoped, evidence-backed, pin-bound observations; understand captured text/JSON/YAML; record missingness, uninspected locators, metadata-only diagrams, duplicates, and `adc_` conflicts **without** inventing requirements or scores.

---

## 4. Minimum slices

### AB-02.3-A — Observation Authority Foundation

**Class:** EXTEND `qep-application-baseline` persistence + API.

**In**

- Identifier prefix `ado_` (and a derived extraction identity, recommended `ade_`, not a second SoR).
- Persist `DocumentationObservation` with mandatory scope, statement, frozen provenance (never `HUMAN-ACCEPTED`), `recordedAt`, `cause`, and the C8 evidence envelope.
- Persist pin-bound extraction/understanding records, including rows that are **not** content extracts: `registered_not_content_understood` (locator_only) and `metadata_understood` (MIME/size/hash/filename, including images and opaque PDF/DOCX).
- Historical pin binding (C10): insert-only observations; same-pin replacement is a new row with `supersedesObservationId`; a newer pin must not rewrite an older pin’s rows.
- Reject incomplete evidence when the statement implies analysis.
- Optional primary `condition` on Item/Set/facet remains; A must not collapse mixed facts into that field.
- HTTP: Application-child list/get/create on a **draft**. `qep.baseline.draft` to write; `qep.baseline.read` to read; `qep.baseline.accept` unused.
- Tests: C8 incomplete-evidence rejection; C9 provenance; C10 v7/v8 immutability; locator_only cannot be `content_understood`; image not auto-`unsupported`.

**Out**

- Parsers, PDF/DOCX/OCR, AI, customer UI, search-index SoR, fetching locators, AB-07 accept.

**Depends on:** frozen AB-02.2 Items/Sets/pins.

---

### AB-02.3-B — Deterministic Content Understanding

**Class:** REUSE Platform Documents `readContent` + existing text/JSON/YAML parsers.

**In**

- For captured pins whose MIME is markdown / plain text / JSON / YAML: produce a pin-bound extraction artefact and mark `content_understood` **for that method**.
- Idempotent: same pin + same content digest ⇒ reuse the derived record.
- Failed UTF-8/JSON/YAML parse ⇒ `failed` / `unextractable` observation via A, not a deleted Item.
- Opaque PDF/DOCX: stay `metadata_understood`; do **not** add libraries.
- Images/SVG: stay `metadata_understood`; do **not** add OCR.
- `locator_only`: skip byte read; remain `registered_not_content_understood`.

**Out**

- HTML Cheerio/browser runtime, PDF/DOCX parsers, OCR, Tika, report-PDF generation as a parser, AI, fetch, source-code walk (AB-04).

**Depends on:** A (somewhere to store understanding state and artefacts).

---

### AB-02.3-C — Documentation Assessment

**Class:** deterministic observation writers inside `qep-application-baseline`.

**In** — only where genuinely supportable:

- Inventory: what Items are in **this** Set / pin snapshot.
- Missingness: `kind_not_identified` as identification (“No architecture documentation has been identified.”), **not** `kind_required` / BRD templates.
- Uninspected known references (`locator_only`).
- Metadata-only vs content-understood (from A/B states).
- Duplicate content already known by SHA-256.
- `appears_outdated` only with pin evidence (e.g. a later pin of the same kind exists); never “ignore v7”.
- Conflicts: **reuse `adc_`**. EXTEND assessment payload with statements + pins when the contradiction is deterministic from extracted literals (e.g. two OpenAPI documents disagree). AI must not pick a winner.
- Optional primary condition headline when **one** frozen label is honest for that scope.
- Human-authored observation via draft command (`USER-PROVIDED`) still requires C8 evidence.

**Out**

- Completeness %, traffic lights, Application documentation score.
- Invented expected-kind checklists.
- Reconstruction of missing specs (AB-03).
- Code↔docs comparison (AB-05).
- Customer UI.

**Depends on:** A required. Uses B artefacts when present. Inventory / locator / missingness must work even when many Items are not `content_understood`.

---

## 5. Deferred — not the next four-slice ladder

### AB-02.3-AI — AI-assisted analysis of _understood_ content (deferred)

**Do not implement as AB-02.3-D in this programme.**

| Question                                          | Answer                                                                                                                                                                        |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is classifying supplied docs AI work for AB-02.3? | **Yes, later.** “What does this material appear to be / appear to say / appear to conflict with?” is analysis of supplied documentation.                                      |
| Is reconstructing missing documentation AB-02.3?  | **No. That is AB-03.**                                                                                                                                                        |
| Does the repo already have this?                  | **No.** No documentation proposal types. `analyse_only` is not wired.                                                                                                         |
| Why defer?                                        | A→B→C already yields a usable deterministic capability. Wiring `qep-ai` now would mix AB-03’s reconstruction workflow with AB-02.3’s observation SoR and duplicate review UX. |

If later authorised, constraints:

- EXTEND `qep-ai` with analyse-only types (e.g. kind / condition / conflict **proposals**).
- Proposals may create `ado_` with `AI-PROPOSED` and C8 (model, run, extraction id, pin). They must **not** set `accepted`, rewrite v7 after v8, or generate missing BRDs/ADRs.
- Accept-into-authority remains **forbidden** for those types (same class as certification guards).
- Must not become the place AB-03 writes reconstructed Intent/docs.

AB-03 remains: owner description → propose structured documentation/requirements → human amend/accept.

### PDF / DOCX text extraction (deferred capability gap)

Allowed at ingest; understanding **MISSING**. A later slice may add a named library **only after Owner authorisation**. Report-PDF generation is not that slice.

### OCR / semantic diagram understanding (deferred)

Images/diagrams stay `metadata_understood`. Do not auto-`unsupported`. Whether this ever joins AB-02.3 or a later capability is **not decided here**.

### HTML text extraction (deferred)

Registered MIME; not in B.

### Derived search index (deferred)

Platform Search (020) may later index extracted text. Never SoR. Not required for A–C.

---

## 6. Customer-facing review experience (do not lose this)

AB-02.2 and AB-02.3 A–C are correctly **API-first**, like acquisition. The product still needs a later way for a human to understand:

- what documentation APZQEP **knows about**;
- what it could **actually inspect**;
- what it **observed**;
- what **conflicts or gaps** exist;
- **why** it reached those observations (C8);
- and what remains **unknown**.

| Surface                                 | Role                                                                                                                                                                                                                                                   | When                                                                                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **QEP-UX-02 Overview**                  | Consume a **summary**: Documentation facet authority vs condition-as-assessment; known vs inspected vs observed vs unknown. No completeness %, no traffic-light “docs passed”, no fake accepted intent.                                                | After AB has something true to show. **NOT STARTED.** Must not implement AB inside Overview. |
| **Documentation Review** (working name) | The place a person inspects Items, understanding states, `ado_` statements, evidence, `adc_` conflicts, and unknowns. Application **context**, not a seventh IA heading. Not Evidence (execution proof). Not a Define requirements library. Not a DMS. | Later authorised UX slice. Depends on A–C APIs.                                              |
| **AB-07**                               | Human Baseline/Set **acceptance ceremony** uses the same observations. It is not the only way to see them on a draft.                                                                                                                                  | NOT STARTED.                                                                                 |
| **QEP-UX-08 AI overflow**               | If AB-02.3-AI is later authorised, review stays non-authoritative.                                                                                                                                                                                     | Do not start from this inventory.                                                            |

Do **not** build A–C customer UI in this implementation programme. Do **not** drop the review experience from the finite map: Overview summary + Documentation Review drill-down is how C8 becomes visible to a Quality Engineer.

---

## 7. Service, HTTP, events (when a slice is authorised)

| Rule    | Decision                                                                                                  |
| ------- | --------------------------------------------------------------------------------------------------------- |
| Service | `qep-application-baseline` owns `ado_` / extractions. No second intelligence service                      |
| HTTP    | `/api/v1/qep/applications/{id}/…` only                                                                    |
| Authz   | draft writes; read lists; accept never on observation/extraction paths                                    |
| Events  | New observation/extraction recorded events when implemented; do not reuse conflict-recorded as a dump     |
| Jobs    | First extractors are bounded and synchronous (same class as AB-02.2-A). Do not invent a QEP job framework |
| Modules | Presentation only. No module-to-module coupling. No connector calls                                       |

---

## 8. Required tests (when a slice is authorised)

- C8: observation without pin/rule/extraction (as applicable) is rejected.
- C9: no parallel certainty field; `HUMAN-ACCEPTED` rejected on `ado_`; no confidence %.
- C10: Architecture v7 outdated remains after v8 extract/observe; v8 does not supersede v7.
- C4: `locator_only` never `content_understood`; PNG `metadata_understood`.
- C1/C7: no score endpoint; no `kind_required`.
- C6: two items remain; conflict is `adc_`; no merge.
- Authority: observation write cannot set Documentation facet `accepted`.
- Isolation: tenant/application RLS on new tables.
- Not QXT. Not APZPEN. Not live-Postgres reopening of Foundation.

---

## 9. Explicitly out of this inventory’s implementation (even later A–C)

- AB-03 reconstruction / silent intent
- AB-04 source acquisition
- AB-05 cross-domain comparison
- AB-06 production safety
- AB-07 accept ceremony
- Wave 5; QXT; seventh customer heading
- Completeness scores, traffic lights, generic BRD mandates
- Silent PDF/DOCX/OCR/Tika/mammoth/unpdf
- SSRF fetch of external locators
- Treating report-PDF generation as understanding

---

## 10. Authorisation gate

This document is **not** an implementation licence for later slices.

**AB-02.3-C is CLOSED · ACCEPTED · FROZEN.** UNDERSTAND recon **ACCEPTED · CLOSED · FROZEN**. Do not start AB-02.3-AI. Do not start AB-03-R from this inventory. AB-03-I design: [APZQEP-AB-03-I-INTENT-AUTHORITY.md](./APZQEP-AB-03-I-INTENT-AUTHORITY.md). Do not start QEP-UX-02 because assessments exist.

---

## STOP FOR OWNER REVIEW

AB-02.3 **DOMAIN MODEL ACCEPTED · FROZEN**. Implementation inventory **ACCEPTED · LOCKED**. **AB-02.3-A CLOSED · ACCEPTED · FROZEN.** **AB-02.3-B CLOSED · ACCEPTED · FROZEN.** **AB-02.3-C CLOSED · ACCEPTED · FROZEN.** AB-02.3-AI deferred. Do not start AB-03.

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
CLOSED · ACCEPTED · FROZEN

AB-02.3-AI:
DEFERRED

UNDERSTAND CAPABILITY RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

AB-03-I DOMAIN MODEL:
ACCEPTED · FROZEN

AB-03-I-A:
CLOSED · ACCEPTED · FROZEN

AB-03-I-B:
CLOSED · ACCEPTED · FROZEN

UNDERSTAND IMPLEMENTATION CHECKPOINT:
DESIGN / RECONCILIATION ONLY · AWAITING OWNER REVIEW

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

QEP-UX-02–09:
NOT STARTED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED
```
