# AB-02.3 — Documentation Condition & Classification

| Field                    | Value                                                                                                                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                   | **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                                                                                                                  |
| Date                     | 2026-08-23                                                                                                                                                                                                                                                          |
| Mode                     | **FROZEN DOMAIN MODEL.** Do not reopen C1–C12.                                                                                                                                                                                                                      |
| Authority                | Owner decision 2026-08-23 — **C1–C12 ACCEPTED**. AB-02.3 Documentation Condition & Classification domain model **ACCEPTED · FROZEN**. **AB-02.3-A CLOSED · ACCEPTED · FROZEN.** **AB-02.3-B CLOSED · ACCEPTED · FROZEN.** **AB-02.3-C CLOSED · ACCEPTED · FROZEN.** |
| Domain model             | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) **ACCEPTED · FROZEN** — do not reopen F1–F12                                                                                                                           |
| Acquisition              | [APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-ACQUISITION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                                                                      |
| Foundation               | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**                                                                                                  |
| Implementation inventory | [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**                                                                                                                                                  |
| AB-02.3-A                | [APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-A-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                                                             |
| AB-02.3-B                | [APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-B-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                                                             |
| AB-02.3-C                | [APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md](./APZQEP-AB-02.3-C-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**                                                                                                                                             |
| Service                  | `qep-application-baseline` remains the authoritative Platform Service boundary                                                                                                                                                                                      |
| QXT                      | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                      |
| Wave 5                   | **NOT STARTED**                                                                                                                                                                                                                                                     |

AB-02.2 answered **how documentation enters APZQEP**.

AB-02.3 must define how APZQEP understands **what documentation it has and what condition that documentation appears to be in**, without pretending inference is human authority.

This is where APZQEP begins changing from a governed document collector into a Quality Engineering system that understands the material it has been given. It is still not reconstruction (AB-03), source acquisition (AB-04), or code↔docs comparison (AB-05).

---

```text
AB-02.2 GOVERNED DOCUMENT ACQUISITION:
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

QEP-UX-02–09: NOT STARTED

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED

STOP FOR OWNER REVIEW
```

Owner accepted **C1–C12**. The following are now governing laws:

**Condition is not authority.**
**Condition is not a score.**
**Registration is not content understanding.**
**Content understanding is not correctness.**
**Observation is not acceptance.**
**AI proposal is not acceptance.**
**Human acceptance does not erase provenance.**

Every Documentation Observation remains **scoped, evidence-backed, provenance-bearing and historically bound to the document pin that caused it**.

C8 is an invariant: APZQEP must be capable of explaining **why it made an observation**. An observation without sufficient supporting provenance/evidence must not masquerade as analysed knowledge.

C10 is permanent: historical observations follow their historical pin. A newer document does not rewrite what APZQEP knew about an older document.

---

## 1. Objective

Given the governed Documentation Items/Set for an Application, determine and expose useful, evidence-backed observations such as:

**What is here?**
**What kind of material is it?**
**What does it appear to describe?**
**What is duplicated?**
**What conflicts?**
**What appears outdated?**
**What expected documentation appears absent?**
**What could not be understood?**

Never turn those observations automatically into:

**“the documentation is accepted”**
or
**“the Application is documented.”**

Permanent laws remain:

**Acquisition ≠ Understanding**
**Discovery ≠ Acceptance**
**Ingest ≠ Acceptance**
**Condition ≠ Authority**
**AI proposal ≠ Acceptance**
**Acceptance ≠ Completeness**
**Human authority does not erase provenance**

---

## 2. Four-layer rule (frozen F8 — do not collapse)

| Layer                                      | Owns                                                                                                      | Must not become                                                                          |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **1. Original document content**           | Platform Documents bytes, or an honest unfetched external/source locator                                  | QEP blob store; Evidence                                                                 |
| **2. Extracted understanding**             | Deterministic text/structure derived from a **pinned** original                                           | Authority; “the document says X because AI guessed”                                      |
| **3. AI-generated observations/proposals** | Classification, summaries, candidate conflicts, candidate gaps                                            | Silent writes to Item kind/condition as if human; reconstruction of missing docs (AB-03) |
| **4. Human authority**                     | AB-07 ceremony; optional human classification of kind; human confirmation of a condition characterisation | Erasure of layers 1–3                                                                    |

Each derived observation must retain provenance back to the material that caused it.

AI-generated classification must be distinguishable from deterministic extraction and from human classification.

---

## 3. Domain model — extracted understanding

Do not copy document bodies into the Baseline aggregate (frozen F4/011). Extraction is **derived**.

### 3.1 `DocumentationExtraction` (proposed derived object)

Bound to one Documentation Item **and** the pin it currently carries (`documentId + versionId`, or `system + reference + revision/hash`).

| Field                  | Rule                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Item id + pin identity | Extraction of v7 is not extraction of v8                                                                                |
| Method                 | `utf8_text` · `markdown` · `json` · `yaml` · `html_text` · `pdf` · `docx` · `image_metadata` · `unsupported` · `failed` |
| Content-understanding  | `registered_not_content_understood` · `metadata_understood` · `content_understood` — not a condition label              |
| Outcome                | `extracted` · `unsupported` · `failed` · `uninspected`                                                                  |
| Content digest         | SHA-256 of extracted text where extraction succeeded — not a substitute for Documents checksum                          |
| Claims excerpt         | Optional short structured claims (title, headings, declared OpenAPI version) — not a second document                    |
| Provenance             | `OBSERVED` for deterministic success; never `HUMAN-ACCEPTED`                                                            |
| Actor                  | Dedicated worker identity when a job exists; never the customer session as a silent fetcher                             |

**Uninspected / not content-understood:**

- AB-02.2-D `locator_only` (and any external reference whose content was not read) → `registered_not_content_understood`. This is a **known documentation reference**, not analysed content.
- quarantined / structurally unreleased archive members (already forbidden as authority)
- PDF/DOCX without an extractor → `metadata_understood` if identity/MIME/size/hash are known; not `content_understood`
- images/diagrams → `metadata_understood` from MIME/size/hash/filename. **Do not** treat as `unsupported` solely because OCR is missing. Semantic diagram understanding is a later Owner decision.
- encrypted/unreadable originals

Passing archive structural inspection (AB-02.2-C) still does not imply content understanding. `malwareScanning: false` remains explicit.

### 3.2 `DocumentationObservation` (proposed derived object)

This is the QE-visible fact that can **coexist** with other facts. It is **not** a second Documentation Set, not a completeness score, and not human authority.

Proposed identity prefix `ado_` (distinct from `adc_` conflicts and `adi_` items). Owned by `qep-application-baseline`.

| Field             | Rule                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope             | `item` · `kind_group` · `set` · `facet`                                                                                                                     |
| Kind              | see §7                                                                                                                                                      |
| Statement         | Honest language (“No architecture documentation has been identified.”)                                                                                      |
| Evidence envelope | §9.1 — Item ids, pin identities, extraction ids, rule/classifier ids, AI run ids, actor, timestamp, supersession. Must answer “what caused this statement?” |
| Provenance        | Frozen kinds only: `OBSERVED` · `INFERRED` · `AI-PROPOSED` · `USER-PROVIDED`. **Never** `HUMAN-ACCEPTED`. No parallel certainty enum. No percentages.       |
| Authority effect  | **None.** Recording an observation must not set `accepted`                                                                                                  |

Observations are bound to **pin identity**. A later pin (Architecture v8) is a new assessment cycle; it must not silently rewrite the observation recorded against v7. Same-pin replacement is a new record with `supersedesObservationId`; the prior record remains. Historical Baseline versions retain the observations that applied to their pinned members.

### 3.3 What already EXISTS (do not duplicate)

| Object                          | Role now                                     | Role in AB-02.3                                                        |
| ------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| Documentation Item `kind`       | Extensible catalogue; ingest may **suggest** | Classification target; record _how_ kind was assigned                  |
| Documentation Item `condition`  | Optional frozen vocabulary                   | Primary characterisation **of that item**, when one label is honest    |
| Documentation Set `condition`   | Optional frozen vocabulary                   | Optional primary characterisation **of the collection**, never a score |
| Documentation facet `condition` | Independent of facet authority               | Same vocabulary at facet scope (already on AB-01 facet)                |
| `DocumentationConflict` `adc_`  | Item A ↔ Item B + assessment                 | **The** conflict SoR — EXTEND assessment, do not replace               |
| Ingest kind heuristic           | Filename/path suggestion                     | Layer 3-adjacent deterministic hint, not extraction                    |

---

## 4. Classification model

Frozen F9 stands: kinds are an **extensible catalogue**, not a mandatory checklist. Different Applications legitimately require different documentation.

### 4.1 Seed catalogue — reconcile, do not close

Existing seed in `DOCUMENTATION_KIND_CATALOGUE`:

`product_description` · `business_requirement` · `functional_requirement` · `non_functional_requirement` · `architecture` · `technical_design` · `api_interface` · `data_model` · `deployment_environment` · `operational` · `security` · `user_journey` · `acceptance_criteria` · `other`

Owner-requested concepts map without a new Item model:

| Concept                   | Seed / extension                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| Product / business intent | `product_description` (Intent itself remains the AB-01 Intent facet, not a document kind)              |
| Requirements              | `business_requirement` / `functional_requirement` / `non_functional_requirement`                       |
| Functional specification  | `functional_requirement` or later named `functional_specification` **as an extension**, not a redesign |
| Technical specification   | `technical_design`                                                                                     |
| Architecture              | `architecture`                                                                                         |
| API/interface             | `api_interface`                                                                                        |
| Data model                | `data_model`                                                                                           |
| Security                  | `security`                                                                                             |
| Deployment/environment    | `deployment_environment`                                                                               |
| Operations                | `operational`                                                                                          |
| User experience           | `user_journey`                                                                                         |
| Test/quality              | **MISSING as named seed** — add `test_quality` when implementing, via catalogue extension              |
| ADR/decision record       | **MISSING as named seed** — add `architecture_decision`                                                |
| README/general            | Often `product_description` or `other`; named `readme` may be added as extension                       |
| Other/custom              | `other` plus any non-empty kind token (already allowed)                                                |

AB-02.2 ingest `resolveIngestKind` is a **filename heuristic only**. AB-02.3 must record kind assignment provenance:

| Assignment                                                       | Provenance                                                                                                   | Authority                                                                |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Ingest heuristic                                                 | `INFERRED`                                                                                                   | Suggestion on the Item; not human classification                         |
| Deterministic from extracted structure (e.g. OpenAPI `openapi:`) | `OBSERVED`                                                                                                   | Stronger hint; still not Set acceptance                                  |
| AI classification                                                | `AI-PROPOSED`                                                                                                | Provisional until a human confirms kind if the product later offers that |
| Human classification                                             | `USER-PROVIDED` or `HUMAN-ACCEPTED` on the **kind assignment**, never auto-accept of the Documentation facet |

Human confirmation of _kind_ is not AB-07 Baseline acceptance.

### 4.2 Duplicates

Content-hash duplicates are already reused at ingest (AB-02.2-A/C). AB-02.3 may additionally observe **near-duplicate** or **same-kind overlapping** Items as observations — not silent merges (frozen F7).

---

## 5. Condition model and scope

Frozen vocabulary is **sufficient as labels** and **insufficient as a single Application documentation score**.

**complete · partial · fragmented · outdated · conflicting · absent**

### 5.1 Scope (mandatory)

| Scope           | Honest use                                                                                     | Dishonest use                                                           |
| --------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Item**        | This artefact appears outdated / unreadable / internally fragmentary                           | “This README means the Application is documented”                       |
| **Kind-group**  | No `architecture` Item has been identified; API docs appear current                            | “Architecture is required” (see §8)                                     |
| **Set**         | Optional _primary_ characterisation of the collection relied upon by **this** Baseline version | Rolling up mixed facts into one score                                   |
| **Facet**       | Already exists beside facet authority                                                          | Mapping `partial` ingest onto `provisional` authority (forbidden by F6) |
| **Application** | **Forbidden** as a documentation score                                                         | Completeness %, traffic lights, “docs passed”                           |

A Documentation Set can legitimately contain, at the same time:

- accepted architecture documentation that is outdated
- current API documentation that is provisional
- conflicting requirements documents
- missing operational documentation
- source-discovered README material
- an external locator whose content was never inspected

Those facts **must coexist**. They cannot be stored solely as `DocumentationSet.condition = "partial"`.

### 5.2 How the frozen field and observations work together

Keep the frozen optional `condition` on Item / Set / facet as a **primary characterisation** when one label is the honest headline for that scope.

Store coexistence in `DocumentationObservation` records.

Recommended mapping of vocabulary:

| Label         | Typical scope                                                                                | Meaning                                                                                                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `absent`      | Kind-group, Set, facet                                                                       | No Items in that scope                                                                                                                                                            |
| `partial`     | Kind-group, Set                                                                              | Some relevant material identified; other expected _identified_ kinds not found — still not a template requirement                                                                 |
| `fragmented`  | Set, kind-group                                                                              | Material exists but is split without a coherent whole                                                                                                                             |
| `outdated`    | Item, kind-group                                                                             | Currency assessment with evidence (older pin vs newer pin; stated date vs later Item)                                                                                             |
| `conflicting` | Item pair via `adc_`; kind-group/Set may headline `conflicting` when ≥1 open conflict exists |
| `complete`    | Item rarely; Set almost never by machine                                                     | “This artefact appears internally coherent for its claimed kind.” **Never** “the Application is documented.” Machine assignment of Set `complete` is **forbidden** in this design |

`complete` looking material may remain **provisional** authority (frozen F6).

### 5.3 Condition is not ingest outcome

AB-02.2 Assess (`included` / `excluded` / `duplicate` / `unsupported` / `failed` / `quarantined`) remains operational ingest outcome. It is not Set condition.

---

## 6. Conflict model — reuse `adc_`

Frozen F7: do not silently merge conflicting documents into one AI interpretation.

**EXISTS:** `DocumentationConflict` (`adc_`) — `itemIdA`, `itemIdB`, `assessment` string, provenance. `recordConflict` already exists on `qep-application-baseline`.

**Do not invent a second conflict SoR.**

### 6.1 What to EXTEND later (not now)

The current `assessment` string can already hold:

> Architecture document v7 says PostgreSQL. Deployment specification says MySQL.

When implementation is authorised, extend the **payload** of the same object (structured claims), not a new table family:

| Claim       | Example                                                                            |
| ----------- | ---------------------------------------------------------------------------------- |
| Subject     | datastore / authentication / base URL                                              |
| Statement A | “PostgreSQL” — extraction/observation on Item A, pin v7                            |
| Statement B | “MySQL” — extraction/observation on Item B                                         |
| Status      | `open` · `acknowledged` · `superseded` (acknowledgement ≠ resolution ≠ acceptance) |

AI may **propose** a conflict (`AI-PROPOSED`). Deterministic extractors may **observe** contradictory literal statements (`OBSERVED`). Neither decides which document is correct. AB-03 may later propose reconciliation text. AB-07 / human review decides what the accepted Set includes. An accepted Set may still **show** an unresolved `adc_` as a known gap.

---

## 7. Observation kinds (catalogue, not checklist)

| Observation kind      | Allowed statement shape                                                       | Forbidden statement shape                                           |
| --------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `inventory`           | “These Items are in the current draft Set.”                                   | “Documentation is complete.”                                        |
| `kind_assigned`       | “This Item is classified as architecture (heuristic/AI/human).”               | Kind assignment accepts the Set                                     |
| `kind_not_identified` | “No architecture documentation has been identified.”                          | “You are missing a BRD.” / “Architecture is required.”              |
| `duplicate_content`   | “These Items share SHA-256.”                                                  | Silent delete                                                       |
| `conflict_recorded`   | Points at `adc_`                                                              | AI picked a winner                                                  |
| `appears_outdated`    | Evidence of newer pin or later dated material                                 | “Ignore v7”                                                         |
| `unextractable`       | “PDF text could not be extracted.”                                            | “Document is empty of meaning.”                                     |
| `uninspected`         | “External locator was not fetched; content not read.”                         | Treating `locator_only` as content-analysed                         |
| `metadata_only`       | “Identity/MIME/size/hash known; content not understood.” (images, opaque PDF) | Fake OCR; treating a diagram as absent documentation                |
| `unsupported_format`  | Genuinely unusable encoding                                                   | Auto-labelling ordinary PNG/SVG/JPEG as junk because OCR is missing |
| `claims_summary`      | Deterministic headings / OpenAPI title                                        | Generated specification (AB-03)                                     |

---

## 8. Missing documentation — contextual, not templated

APZQEP must not say **“You are missing a BRD”** because a generic template says every project has one.

Where context does not yet exist (no accepted Intent, no explicit quality need, no Application-specific expected kinds):

**Allowed:** “No architecture documentation has been identified.”

**Forbidden:** “Architecture documentation is required.”

`kind_required` observations are **out of AB-02.3** until a later authorised rule ties expected kinds to accepted Intent and stated quality needs. That is closer to AB-03 (propose missing material) and AB-07 (human scope), not a hidden checklist in classification.

Greenfield Applications with an empty Set remain `absent` / facet `missing`. That is valid.

---

## 9. Provenance and certainty (do not duplicate AB-01/02)

Frozen AB-01/02 provenance:

**USER-PROVIDED · IMPORTED · OBSERVED · INFERRED · AI-PROPOSED · HUMAN-ACCEPTED**

Provenance ≠ authority. Do not add a second certainty enum such as `observed · inferred · proposed`. Those words already map onto the frozen kinds:

| Informal certainty        | Frozen provenance | Use on `ado_`                                                                                                                 |
| ------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| observed                  | `OBSERVED`        | Deterministic fact from bytes, pins, membership, or hashes                                                                    |
| inferred                  | `INFERRED`        | Platform derivation without being the source artefact (heuristics, comparisons)                                               |
| proposed                  | `AI-PROPOSED`     | Model output; not authority                                                                                                   |
| human-stated              | `USER-PROVIDED`   | A person recorded the observation                                                                                             |
| ingest origin             | `IMPORTED`        | **Not** an observation method — remains on the Item arrival path                                                              |
| human Baseline/Set accept | `HUMAN-ACCEPTED`  | **Forbidden on `ado_`** — reserved for AB-07 authority ceremony. Accepting a Baseline must not rewrite observation provenance |

No fake percentages (`83% confidence`). Explainability comes from **provenance + evidence envelope (C8)**, not from a score.

---

## 9.1 Observation evidence envelope

Every `ado_` must be able to answer: **What caused APZQEP to say this?**

Required on every observation:

| Field             | Purpose                                                      |
| ----------------- | ------------------------------------------------------------ |
| `id`              | `ado_…`                                                      |
| `scope`           | Item · kind-group · Set · facet                              |
| `statement`       | Honest QE language                                           |
| `provenance.kind` | Frozen provenance (never `HUMAN-ACCEPTED`)                   |
| `recordedAt`      | When this observation was recorded                           |
| `cause`           | `deterministic_rule` · `heuristic` · `ai_proposal` · `human` |

Required **as applicable** (omit only when genuinely inapplicable, and then the statement must not imply that evidence exists):

| Reference                                                                           | When required                                                                                                                                   |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentation Item id(s)                                                            | Always when the statement is about material that exists; kind-group absence names the kind, not a fake Item                                     |
| Pin identity (`documentId+versionId`, or external `system+reference+revision/hash`) | Always when the statement is about a specific version of an artefact                                                                            |
| Extraction / derived-artifact id                                                    | When content was analysed                                                                                                                       |
| Deterministic rule or classifier id                                                 | When `cause` is `deterministic_rule` or `heuristic`                                                                                             |
| AI proposal id, provider, model, run/correlation id                                 | When provenance is `AI-PROPOSED`                                                                                                                |
| `actorId` / `actorKind`                                                             | When `cause` is `human`                                                                                                                         |
| `supersedesObservationId`                                                           | Only when replacing an observation **on the same pin**. Architecture v8 is a **new** cycle; it must not supersede or rewrite the v7 observation |

Example: **“Architecture documentation appears outdated”** is incomplete unless it can show, for example, that Architecture **v7** (hash …) was compared with Architecture **v8** (hash …), or with a dated claim extracted from v7, under named rule `architecture_superseded_by_newer_pin`, recorded at timestamp T. The observation remains bound to **v7**.

---

## 9.2 Content-understanding states

These are **not** condition labels and **not** authority states. They distinguish a known reference from analysed content.

| State                               | Meaning                                                                                      |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `registered_not_content_understood` | Item/locator is known; APZQEP has not analysed content                                       |
| `metadata_understood`               | Identity, MIME, size, hash, filename, and similar metadata are known; content meaning is not |
| `content_understood`                | A declared extraction method produced derived text/structure from **this pin**               |

**External `locator_only`:** known documentation **reference**. Must remain `registered_not_content_understood`. Never `content_understood`.

**Images/diagrams:** do **not** automatically treat as `unsupported` because OCR is missing. A PNG/SVG/JPEG pin is at least `metadata_understood`. Whether image/diagram _content_ understanding belongs in a later AB-02.3 slice or a later capability is **not decided here**.

PDF/DOCX without an extractor: captured bytes may be `metadata_understood`; they are not `content_understood`.

Activity → provenance (reuse frozen `PROVENANCE_KINDS`; do not invent a parallel enum):

| Activity                                                | Provenance on `ado_`                                                                                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| UTF-8 / markdown / JSON / YAML parse of a Documents pin | `OBSERVED`                                                                                                                                       |
| Heuristic kind from filename; comparison of two pins    | `INFERRED`                                                                                                                                       |
| AI kind/condition/conflict proposal                     | `AI-PROPOSED`                                                                                                                                    |
| Human-authored observation or kind correction           | `USER-PROVIDED`                                                                                                                                  |
| Ingest arrival                                          | **Not an observation** — remains Item `origin` (`qep.ingest.single_file`, `platform_document_reference`, `archive_member`, `external_reference`) |
| Baseline / Set / facet accept                           | **Not an observation** — `HUMAN-ACCEPTED` is reserved for AB-07. Forbidden on `ado_`                                                             |

Acceptance of a Baseline (AB-07) **must not erase** extraction, observation, or AI-proposal provenance (frozen F8).

---

## 10. Deterministic versus AI classification

| Class             | Examples                                                                                        | May write                                              |
| ----------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Deterministic** | SHA-256 duplicate; OpenAPI key present; empty Set; locator_only ⇒ uninspected; MIME unsupported | Observations `OBSERVED`; extraction records            |
| **Heuristic**     | Filename `ADR-001`, path `/docs`                                                                | Kind suggestion `INFERRED`                             |
| **AI**            | “This PDF is an architecture decision record”; “these two paragraphs disagree about auth”       | `qep-ai` proposals only; Item/Set authority unchanged  |
| **Human**         | Confirm kind; headline Set condition; acknowledge conflict                                      | Draft commands; never `accepted` facet from this slice |

`qep-ai` today: proposal types for stories, AC, tests, risks, etc. **No** documentation-classification or documentation-pack type.

**EXTEND `qep-ai` later** with analyse-only proposal types (e.g. `documentation_kind`, `documentation_condition`, `documentation_conflict`). Accept-into-authority must remain **forbidden** for those types (same class of guard as certification). Human review queue pattern **EXISTS** (`/workspace/qep/ai-review`) — QEP-UX-02/AB-03 territory for UX, not this design’s implementation.

AB-02.3 AI may say: “No accepted description of authentication behaviour was found.”

AB-03 may later say: “Based on the supplied source and owner description, here is a candidate authentication specification.”

---

## 11. Extraction capability inventory

Inspected 2026-08-23. Classes: **EXISTS · REUSE · EXTEND · MISSING**.

| Capability                                                                     | Class                      | Honest role                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform Documents identity, versions, SHA-256, `storeContent` / `readContent` | **EXISTS**                 | Layer 1 original. **REUSE** `readContent` when extracting captured bytes                                                                                                                  |
| QEP Item/Set/pin/condition/kind/`adc_`                                         | **EXISTS**                 | Meaning layer. **EXTEND** with extraction + observation records                                                                                                                           |
| UTF-8 decode of ingested text/markdown                                         | **EXISTS** in ingest path  | **REUSE** as first deterministic extractor                                                                                                                                                |
| `yaml` package in repo                                                         | **EXISTS**                 | **REUSE** for YAML/OpenAPI-as-YAML                                                                                                                                                        |
| JSON.parse                                                                     | **EXISTS**                 | **REUSE** for JSON/OpenAPI-as-JSON                                                                                                                                                        |
| HTML as allowed ingest MIME                                                    | **EXISTS** as bytes        | Text extraction library **MISSING**; browser/Cheerio not a QEP extractor today                                                                                                            |
| PDF **generation** (`reporting-core` Typst-like PDF writer)                    | **EXISTS**                 | Wrong direction. **Do not reuse** as a parser                                                                                                                                             |
| PDF text extraction (`pdf-parse`, unpdf, pdfjs)                                | **MISSING**                | Do not silently add                                                                                                                                                                       |
| DOCX (`mammoth` or equivalent)                                                 | **MISSING**                | Allowed MIME at ingest; understanding **MISSING**                                                                                                                                         |
| OCR / Tesseract                                                                | **MISSING**                | Documents non-goal; Evidence quarantine ≠ OCR                                                                                                                                             |
| Diagram/image understanding                                                    | **MISSING**                | Ingest allows PNG/SVG/JPEG. Record **`metadata_understood`**. Do **not** auto-label `unsupported` merely because OCR is missing. Semantic diagram understanding is a later Owner decision |
| Malware scanner                                                                | **MISSING**                | Unchanged; do not imply safety from extraction                                                                                                                                            |
| `qep-ai` proposal/review/guards                                                | **EXISTS**                 | **EXTEND** for classification proposals; cannot accept documentation                                                                                                                      |
| Knowledge / search index `document` kind                                       | **PARTIAL**                | Derived (020). **EXTEND** later to index _extracted_ text — never SoR                                                                                                                     |
| Platform job/worker for ingest                                                 | **PARTIAL**                | Same as AB-02.2-C: do not invent a QEP-specific job framework; bounded jobs when a genuine Platform job service exists                                                                    |
| External URL fetch / snapshot                                                  | **FORBIDDEN** in AB-02.2-D | Still forbidden as a silent AB-02.3 side effect                                                                                                                                           |
| Source-code analysis                                                           | **OUT**                    | AB-04 / AB-05                                                                                                                                                                             |

**Do not silently introduce an OCR/document-intelligence stack.**

Supported ingest MIME from AB-02.2-A remains the outer envelope. Extractability is a **subset**:

| MIME / form           | Extractability in this design                                                     |
| --------------------- | --------------------------------------------------------------------------------- |
| Markdown, plain text  | Deterministic first class                                                         |
| JSON, YAML, OpenAPI   | Deterministic first class                                                         |
| HTML                  | Text-only later; no browser runtime                                               |
| PDF, DOCX             | Unsupported until a later authorised library slice                                |
| PNG/SVG/JPEG          | `metadata_understood`; content understanding later (not automatic `unsupported`)  |
| External locator_only | `registered_not_content_understood` — known **reference**, never content-analysed |
| Source-discovered     | Slot exists; walking repos is AB-04                                               |

---

## 12. Unsupported / unextractable / uninspected

| Situation                | Content-understanding                                    | Observation                                                     | Authority                                    |
| ------------------------ | -------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------- |
| Opaque PDF, no extractor | `metadata_understood`                                    | may record `unextractable` for _text_                           | Item may stay `known`                        |
| Corrupt bytes            | `registered_not_content_understood` or failed extraction | `unextractable`                                                 | Must not imply empty meaning                 |
| Image/diagram, no OCR    | `metadata_understood`                                    | not automatically `unsupported_format` as if the Item were junk | Not “no documentation”                       |
| External locator_only    | `registered_not_content_understood`                      | `uninspected` / known reference                                 | Must not imply content matches locator today |
| Encrypted / quarantined  | not usable content                                       | cannot contribute authority                                     | Frozen ingest rule                           |

Failed extraction is Quality Engineering information. It is not a reason to delete the Item or to mark the Set `absent`.

---

## 13. Version and reassessment

Observations and extractions are bound to **pin identity**, not to “the current file”.

When:

`Architecture v7 → observation: outdated`

and the organisation later supplies:

`Architecture v8`

then:

- the v7 observation remains historically true and queryable
- APZQEP may assess v8 as a **new** extraction/observation cycle
- v8 assessment must not silently rewrite, delete, or re-stamp the v7 observation
- a Set that pinned v7 keeps the v7 pin and the observations that cited that pin
- same-pin re-run is idempotent (same digest ⇒ reuse derived extraction; new observation only if the statement/cause actually changes, and even then the prior observation remains with a supersession link)
- Set `condition` headline may be reassessed on a **draft** version; accepted Set history is immutable (frozen membership rule)
- AB-07 reuse starts from the current accepted Set and records what changed; it does not mutate old observations’ pin bindings

This is what later allows APZQEP to explain a previous quality/release decision: Baseline v4 relied on Architecture v7, and at that time APZQEP had (or had not) observed that v7 appeared outdated.

---

## 14. API / service boundaries

| Layer                                                                 | Owner                                                                               | Must not                                                              |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Original bytes                                                        | Platform Documents                                                                  | QEP Postgres as blob SoR                                              |
| Item / Set / Baseline / `adc_` / proposed `ado_` / extraction records | **`qep-application-baseline`**                                                      | A second documentation-intelligence service                           |
| AI proposals                                                          | **`qep-ai`** (EXTEND types)                                                         | Accept documentation facet; write Item.condition as if human          |
| Search                                                                | Platform Search (020) derived                                                       | Treat index as SoR                                                    |
| HTTP                                                                  | Application-child under `/api/v1/qep/applications/{id}/…`                           | Seventh customer IA heading; polished ingest/condition UI (QEP-UX-02) |
| Permission                                                            | `qep.baseline.read` to view; `qep.baseline.draft` to record observations on a draft | `qep.baseline.accept` on this path                                    |

Modules remain presentation. No module-to-module coupling. No connector calls from AB-02.3.

Registration vs retrieval remains separate: AB-02.3 must not grow an SSRF fetcher to “understand” external locators.

---

## 15. Relationships

| Slice         | Boundary                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **AB-02.2**   | Closed acquisition. AB-02.3 consumes Items/Sets/pins; does not reopen ingest                                                     |
| **AB-03**     | Reconstruct/propose missing or insufficient documentation and Intent. AB-02.3 only identifies what appears absent/unintelligible |
| **AB-04**     | Source Context acquisition. AB-02.3 must not walk git or treat the repo as a Set                                                 |
| **AB-05**     | Intent ↔ Documentation ↔ Requirements ↔ Source ↔ Tests ↔ Observed behaviour. AB-02.3 is documentation-side only                  |
| **AB-07**     | Human Baseline/Set acceptance ceremony                                                                                           |
| **QEP-UX-02** | Honest Overview of missing/known/provisional/accepted **and** condition as assessment — not this slice                           |

---

## 16. Finite implementation slices

Implementation slices are **not** this freeze. See [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md). That inventory does **not** authorise code.

---

## 17. Owner decisions C1–C12 — ACCEPTED · FROZEN

**C1–C12 are ACCEPTED.** This table is frozen. It does not authorise implementation.

Affects: **DOMAIN MODEL · EXTRACTION · AI · AUTHORITY · STORAGE · API**

| #       | Decision                    | Recommendation                                                                                                                                                                                                                                                                                                                                                                             | Reason                                                                                                                                               | Consequence                                                                                      | Affects                                    |
| ------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| **C1**  | Condition vocabulary        | Keep frozen `complete · partial · fragmented · outdated · conflicting · absent`. Forbidden as an Application documentation or quality score.                                                                                                                                                                                                                                               | F6 already unbundled condition from authority. A score would collapse mixed facts.                                                                   | Overview/AB-07 may display scoped labels, never “docs 83%”.                                      | DOMAIN MODEL, AUTHORITY                    |
| **C2**  | Scope                       | Every condition headline and every `ado_` **must** declare scope: Item · kind-group · Set · Documentation facet.                                                                                                                                                                                                                                                                           | Mixed facts cannot share one unscoped field.                                                                                                         | APIs reject unscoped observations. Kind-group is a declared kind token, not a template.          | DOMAIN MODEL, API                          |
| **C3**  | Observations vs `condition` | Introduce scoped `DocumentationObservation` (`ado_`). Optional Item/Set/facet `condition` remains a **primary characterisation** only when one label is honest.                                                                                                                                                                                                                            | Owner accepted coexistence. One Set.condition cannot hold outdated architecture + conflicting requirements + uninspected locator.                    | Do not overload `DocumentationSet.condition`. Do not invent a second Set.                        | DOMAIN MODEL, STORAGE, API                 |
| **C4**  | Content understanding       | Distinguish `registered_not_content_understood` · `metadata_understood` · `content_understood`. `locator_only` is a known reference, never content-analysed. Images/diagrams default to metadata-understood, not automatic unsupported.                                                                                                                                                    | Registration ≠ analysis. OCR gap must not erase diagrams as documentation.                                                                           | Extraction records declare method + understanding state. Fetching externals remains forbidden.   | DOMAIN MODEL, EXTRACTION                   |
| **C5**  | Kind catalogue              | Remain extensible seed (F9). When implementing, named seeds may include `architecture_decision` and `test_quality`. Not a checklist. Kind assignment has its own provenance.                                                                                                                                                                                                               | Different Applications need different docs. Closed enums force redesign.                                                                             | Kind suggestion ≠ Set acceptance. Human kind correction ≠ AB-07.                                 | DOMAIN MODEL                               |
| **C6**  | Conflicts                   | Reuse `adc_` `DocumentationConflict`. Later EXTEND assessment payload (statements + pins). No second conflict SoR.                                                                                                                                                                                                                                                                         | F7: disagreement is QE information; do not merge.                                                                                                    | AI may propose a conflict; it must not pick a winner.                                            | DOMAIN MODEL, STORAGE, AI                  |
| **C7**  | Missingness                 | Allow `kind_not_identified` (“No architecture documentation has been identified.”). Forbid generic `kind_required` / BRD templates until authorised Intent/quality-need context exists.                                                                                                                                                                                                    | Missingness must be contextual. Templates invent requirements.                                                                                       | Greenfield empty Set stays `absent` / facet `missing`. AB-03 may later propose missing material. | DOMAIN MODEL, AUTHORITY                    |
| **C8**  | Observation cause           | Every `ado_` carries the evidence envelope in §9.1 so APZQEP can answer “what caused this statement?”                                                                                                                                                                                                                                                                                      | “Architecture appears outdated” is not QE authority without v7 pin, comparison/rule, and time.                                                       | Incomplete evidence ⇒ observation must not be recorded as if analysed.                           | DOMAIN MODEL, EXTRACTION, AI, STORAGE, API |
| **C9**  | Certainty                   | Reuse frozen provenance. Do **not** add `observed · inferred · proposed` as a parallel field. No confidence percentages. `HUMAN-ACCEPTED` is forbidden on `ado_`.                                                                                                                                                                                                                          | Those informal states already exist as OBSERVED / INFERRED / AI-PROPOSED. A second axis would duplicate AB-01 and leak acceptance onto observations. | Explainability = provenance + C8 evidence, not a score.                                          | DOMAIN MODEL, AI, AUTHORITY                |
| **C10** | Historical reassessment     | Bind extraction/observation to **pin identity**. v8 assessment must not rewrite v7 observations. Same-pin replacement is a new record with `supersedesObservationId`; v8 does **not** supersede v7. History remains queryable.                                                                                                                                                             | Later release explanation needs what was known about the pin the Baseline actually relied upon.                                                      | Draft may add new observations; accepted Set membership and cited observations stay immutable.   | DOMAIN MODEL, STORAGE, AUTHORITY           |
| **C11** | Extraction machinery        | First extractors: deterministic text / JSON / YAML from Platform Document pins (**REUSE**). PDF/DOCX/OCR remain **MISSING** until separately authorised. Report-PDF generation is not understanding.                                                                                                                                                                                       | Honest inventory. Silent Tika/OCR would invent a stack.                                                                                              | HTML/PDF/DOCX/image-content understanding are later slices, not implied by this design freeze.   | EXTRACTION, STORAGE                        |
| **C12** | Boundaries and gate         | `qep-application-baseline` owns `ado_` / extractions; `qep-ai` may later propose analyse-only classifications; search may index derived text (not SoR). No observation, extraction, condition or AI result establishes `accepted`. AB-02.3 analyses documentation; AB-03 reconstructs; AB-04 acquires source; AB-05 compares domains. Implementation is a separately authorised programme. | Same gate as AB-02.2. Layers 009/020/027 and F11.                                                                                                    | No code from this domain freeze. No SSRF fetcher. No seventh IA heading.                         | API, AI, AUTHORITY, STORAGE                |

---

## 18. Explicitly out

Do not implement from this domain freeze. Implementation inventory: [APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md](./APZQEP-AB-02.3-IMPLEMENTATION-INVENTORY.md).

Do not:

- accept Documentation or Intent
- invent a completeness score or traffic light
- fetch external locators
- clone git / acquire source (AB-04)
- analyse code against docs (AB-05)
- reconstruct missing specifications (AB-03)
- add OCR/Tika/mammoth/unpdf without a later Owner authorisation
- build customer condition UI (QEP-UX-02)
- silently rewrite historical pin-bound observations
- invent confidence percentages
- treat `locator_only` as content-inspected
- treat diagrams as `unsupported` solely because OCR is missing
- reopen AB-02.2-A–D, Foundation, or QXT

---

## STOP FOR OWNER REVIEW

**AB-02.3 DOMAIN MODEL is ACCEPTED · FROZEN.** Do not reopen C1–C12. **AB-02.3-A CLOSED · ACCEPTED · FROZEN.** Do not start B from this freeze.

```text
AB-02.2 GOVERNED DOCUMENT ACQUISITION:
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

QEP-UX-02–09: NOT STARTED

QXT: CLOSED · ACCEPTED · FROZEN
WAVE 5: NOT STARTED

STOP FOR OWNER REVIEW
```
