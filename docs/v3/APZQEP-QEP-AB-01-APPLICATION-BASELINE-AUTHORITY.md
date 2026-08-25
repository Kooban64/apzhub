# QEP-AB-01 — Application Baseline Authority

| Field          | Value                                                                                                                                                                                                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                                                                                                                               |
| Implementation | **Minimum SoR delivered in AB-FND-01–04 (CLOSED).** This document remains the frozen domain model only. Do not reopen. Ceremony remains AB-07.                                                                                                                                   |
| Date           | 2026-08-23                                                                                                                                                                                                                                                                       |
| Slice          | **QEP-AB-01**                                                                                                                                                                                                                                                                    |
| Authority      | Owner decision 2026-08-23 — _QEP-AB-01 OWNER DECISION_ (decisions 1–3, 5–7 as proposed; decision 4 accepted with scoped-authority refinement)                                                                                                                                    |
| Programme      | [APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md](./APZQEP-APPLICATION-UNDERSTANDING-BASELINE-PROGRAMME.md)                                                                                                                                                               |
| Product model  | [APZQEP-PRODUCT-MODEL.md](./APZQEP-PRODUCT-MODEL.md) **LOCKED**                                                                                                                                                                                                                  |
| Vision recon   | [APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md](./APZQEP-QUALITY-ENGINEERING-VISION-RECONCILIATION.md) **ACCEPTED**                                                                                                                                                        |
| Visual 01      | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) **ACCEPTED · FROZEN**                                                                                                                                                                                             |
| Navigation     | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) **ACCEPTED · FROZEN**                                                                                                                                                                   |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                   |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                                  |
| Next slice     | Foundation **COMPLETE · ACCEPTED · CLOSED · FROZEN**. AB-FND-01–04 **CLOSED · ACCEPTED · FROZEN**. Next: **AB-02.2 DESIGN / RECONCILIATION ONLY** — [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md). Do not reopen this domain model. |

This slice locks **what Application Baseline is**, including **scope of authority**. It does not ingest documents, acquire source, analyse code against docs, gate production execution, or present Overview.

---

```text
QEP-UX-01: ACCEPTED · FROZEN
QEP-AB-01 DOMAIN MODEL: ACCEPTED · FROZEN
QEP-AB-02 DOMAIN MODEL: ACCEPTED · FROZEN

MINIMUM BASELINE FOUNDATION PLAN:
ACCEPTED · LOCKED

qep-application-baseline:
AUTHORITATIVE PLATFORM SERVICE BOUNDARY · LOCKED

AB-FND-01:
CLOSED · ACCEPTED · FROZEN

AB-FND-02:
CLOSED · ACCEPTED · FROZEN

AB-FND-03:
CLOSED · ACCEPTED · FROZEN

AB-FND-04:
CLOSED · ACCEPTED · FROZEN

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

## Owner freeze (2026-08-23)

Owner accepted all seven AB-01 decisions, with one refinement to **#4**:

**Authority is scoped, not binary.**

A current human-accepted Application Baseline version establishes the boundary within which APZQEP may make authoritative quality statements. Acceptance does not magically make missing knowledge known. Each quality statement must remain bounded by the accepted and known Baseline context supporting it.

Governing principle:

**APZQEP may be authoritative about what it knows and has human authority for. It must be explicit about what it does not know.**

This is a commercial as well as technical lock. APZQEP must not say **“quality passed”** when what it actually knows is **“the tests we knew about passed.”**

Do not create an overall numeric Baseline completeness or quality-confidence score from this rule. Do not turn the four facet states into a traffic-light health system.

This document is the AB-01 domain-model authority. Implementation remains **NOT STARTED**.

---

## 1. Why this object exists

Locked commercial principle:

**Quality cannot be engineered against an unknown or unaccepted intent. Every Application must establish a proportionate, human-accepted Application Baseline before APZQEP can treat its quality position as authoritative.**

Visual 01 amendment, now refined by this freeze:

An incomplete baseline **does not prevent useful work**. It prevents representing an **overall Application quality position** as authoritative until Intent is human-accepted on a current Baseline version. Even then, APZQEP must not imply coverage of dimensions it cannot actually know.

That is the difference between APZQEP and a conventional test-management product. Documents, source and environments are **not** peripheral setup data. They are how APZQEP knows **what the application actually is**.

Customer IA stays:

**Overview · Define · Test · Issues · Evidence · Release**

Understand lives on **Overview + Application context**. There is no seventh tab.

---

## 2. Repository reconciliation (honest)

Inspected live objects. Classification: **EXISTS** (usable as-is) · **PARTIAL** (related, not this authority) · **MISSING**.

| Needed for Baseline                       | What exists                                                                                                  | Class                 | Honest role                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------- | --------------------------------------------------------------------------- |
| Application identity                      | `packages/qep-applications` — `key`, `name`, `description`, status `setup \| active \| archived`             | **EXISTS**            | Identity. `description` is **not** accepted intent                          |
| Environments                              | `QepApplicationEnvironment`; categories `development \| test \| staging \| production \| custom`             | **EXISTS** as records | Facet substrate. Category is a **label today**, not dispatch policy (AB-06) |
| PRODUCTION cue                            | UX-01 `isProductionEnvironmentCategory`; option label `· PRODUCTION`                                         | **EXISTS** visual     | Safety identity in chrome. **Not** policy                                   |
| Source links                              | `qep_application_repository.scmRepositoryId`; multiple links allowed                                         | **EXISTS**            | Source **reference**. Not acquisition                                       |
| Live source view                          | `/workspace/source`; `SOURCE_SLICE3_READ_CONTEXT_ONLY`                                                       | **PARTIAL**           | On-demand proxy. Not QEP source SoR                                         |
| SCM change events                         | `qep-scm` / `platform-scm`                                                                                   | **PARTIAL**           | Change-quality substrate (Release → Changes). Not Baseline Source Context   |
| Requirements / AC                         | `qep-requirements`, `qep-definition`                                                                         | **EXISTS**            | Quality-context **objects**. Not Application Baseline                       |
| Requirement Baseline                      | lock / compare / verify (`rbl_…`)                                                                            | **EXISTS**            | Requirements snapshot. **Must not be renamed** into Application Baseline    |
| Requirement approval                      | `not_submitted \| pending \| approved \| rejected`                                                           | **PARTIAL**           | Human-accept **pattern** to learn from                                      |
| Definition origin                         | `human \| import \| migration \| api \| ai_accepted`                                                         | **PARTIAL**           | Provenance fragments. No unified Baseline enum                              |
| AI accept guards                          | `packages/qep-ai` `guards.ts` — `certification`, `defect`, `quality_risk`, `gate_evaluation` → **forbidden** | **EXISTS**            | Authority pattern. Extend later to intent/docs; do not weaken               |
| AI proposals                              | story / AC / test / suite / plan / charter / UX / trace                                                      | **PARTIAL**           | No documentation-pack or intent artefact type                               |
| Evidence                                  | `qep-evidence` (`manual_upload`, integrity, provenance history)                                              | **EXISTS**            | **Proof of quality/execution**. Not Application documentation               |
| Platform Documents                        | `/workspace/documents`                                                                                       | **EXISTS** elsewhere  | Generic document workbench. **Not** Application quality-authority docs      |
| Requirements import route                 | Permission `qep.requirements.import`                                                                         | **HIDDEN**            | Permission without import route. Not documentation ingest                   |
| Named Application Baseline                | —                                                                                                            | **MISSING**           | This slice’s object                                                         |
| Accepted intent artefact                  | Application `description` only                                                                               | **MISSING**           | Unaccepted free text                                                        |
| Documentation-as-authority                | —                                                                                                            | **MISSING**           | AB-02 implements ingest; this slice names the facet                         |
| Source snapshot / archive                 | —                                                                                                            | **MISSING**           | AB-04                                                                       |
| Code↔docs analysis                        | Quality Graph path matching is **change impact**                                                             | **MISSING**           | AB-05. Do not pretend Graph is this                                         |
| Production dispatch policy                | Environment `category`                                                                                       | **MISSING**           | AB-06. Do not treat category as cosmetic in **this** model                  |
| Baseline accept / version / reuse journey | Application `setup \| active \| archived` is **not** that                                                    | **MISSING**           | AB-07                                                                       |

**Verdict:** the repository has **identity, environment records, source links, and quality engines**. It does not have Application Baseline authority.

---

## 3. Locked object

**Application Baseline** is a **named Platform Service authority aggregate** owned by APZQEP, bound to **one Application**.

Application identity remains in `qep-applications`.

It is:

- versioned
- facet-stated
- provenance-bearing
- the boundary within which APZQEP may make authoritative quality statements, once a version is human-accepted

It is **not**:

- Application identity
- a projection that pretends existing Application fields already constitute accepted authority
- Requirement Baseline (`rbl_…`)
- Evidence
- Platform Documents
- an SCM host
- a completeness score
- a traffic-light health system
- a mandatory onboarding wizard

### Shape (conceptual — no schema)

When implementation is later authorised (not now):

- **Application** remains the identity SoR (`qep-applications`).
- **Application Baseline** is a **new** authority SoR (Platform Service, `service.yaml` before code per 027).
- Facets **reference** existing or future objects; they do not copy engine business data (011).
- Modules present; they do not own acceptance.

Do not decide tables in this freeze.

---

## 4. Five facets

Locked:

**Intent · Documentation · Source Context · Environments · Quality Context**

Each facet has exactly one current **authority state**:

**missing · known · provisional · accepted**

| State           | Meaning                                                                                                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **missing**     | APZQEP has no usable material for this facet. Honest. Valid. Especially greenfield / undocumented                                                                                         |
| **known**       | Material exists and is identifiable, but it has not been human-accepted as baseline authority (example: repo **linked**; environments **recorded**; requirements **authored**)            |
| **provisional** | Material is partial, inferred, imported pending review, or AI-proposed. May inform work and analysis. Must not be shown as accepted. Must not silently enlarge the authoritative boundary |
| **accepted**    | A human has accepted this facet as baseline authority for the current Baseline version                                                                                                    |

**`accepted` is human-only.** AI may propose, infer, reconstruct, analyse and recommend. AI cannot accept.

Facet **state** and **provenance** are different concepts. See §6.

### 4.1 Intent

What the organisation **intends this Application to be**.

|               |                                                                                           |
| ------------- | ----------------------------------------------------------------------------------------- |
| Today         | `QepApplication.description` — unaccepted free text                                       |
| This model    | A reviewable intent artefact. Description may be **input**. It is never silently promoted |
| Accepted when | A human accepts the intent statement for this Baseline version                            |
| Later         | AB-03 may propose intent/docs from authorised context. Human still accepts                |

Accepted Intent is required before an **overall Application quality position** may be represented as authoritative. Greenfield may have Intent **accepted** while Documentation and Source Context remain **missing**. Those gaps remain explicit; they do not become implied coverage.

### 4.2 Documentation

**First-class Application Baseline facet.** Explicit Application understanding. Not an Evidence attachment. Not a wiki. The generic Documents product does **not** become APZQEP’s documentation-authority SoR.

|                |                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Today          | Authored requirements if someone writes them. No documentation-authority object. Evidence upload is a different SoR                 |
| This model     | The set of documents (and their classification/version identity) that constitute **what this Application is**, as quality authority |
| Known          | Documents are associated but not accepted (after AB-02 exists)                                                                      |
| Provisional    | Partial ingest, AI-proposed pack, or incomplete set                                                                                 |
| Missing        | No documentation authority — including greenfield and undocumented-with-source                                                      |
| Accepted       | Human accepted the documentation set for this Baseline version                                                                      |
| Not this slice | Ingest, classification pipeline, storage — **AB-02**. AI reconstruction — **AB-03**                                                 |

Requirements remain the Define SoR. Documentation **informs** requirements; it does not replace them. Silent conversion of files into accepted requirements is forbidden.

Missing Documentation does not invalidate authoritative Test results. APZQEP must not imply documentation conformity.

### 4.3 Source Context

What actually exists in engineering source, enough to quality-engineer the Application.

|                |                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today          | `scmRepositoryId` links; live `/workspace/source` proxy; SCM change events                                                                                    |
| This model     | The Application’s source understanding: which repositories, which identity (commit/revision when known), that this is **the** source context for quality work |
| Missing        | No source linked or acquired                                                                                                                                  |
| Known          | One or more repositories **linked** (current EXISTS capability)                                                                                               |
| Provisional    | Partial snapshot, upload pending review, or identity not pinned (after AB-04)                                                                                 |
| Accepted       | Human accepted this source context for the Baseline version                                                                                                   |
| Not this slice | Clone, archive upload, inclusion/exclusion, secret scanning — **AB-04**. Code↔docs analysis — **AB-05**                                                       |
| Boundary       | QEP is **not** an SCM product. Linking is in-boundary. Hosting is not                                                                                         |

Missing Source Context does not invalidate accepted requirements or execution evidence. APZQEP must not imply source-to-intent conformity.

### 4.4 Environments

Where the Application runs, as **safety-classed context**, not cosmetic tags.

Customer safety language (locked):

**DEVELOPMENT · STAGING · PRODUCTION**

Stored categories already exist: `development | test | staging | production | custom`.

| Rule             |                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `production`     | Always **PRODUCTION**. Unmistakable. Never success-green camouflage. Never blended with Staging                                                                                                                          |
| `staging`        | **STAGING**                                                                                                                                                                                                              |
| `development`    | **DEVELOPMENT**                                                                                                                                                                                                          |
| `test`, `custom` | Remain valid recorded values. They **must not** be interpreted as, displayed as, or silently promoted to PRODUCTION                                                                                                      |
| This model       | Environments are a Baseline facet. Presence, category, and selected context are part of understanding the Application                                                                                                    |
| Known            | At least one environment recorded with an honest category                                                                                                                                                                |
| Missing          | No environments                                                                                                                                                                                                          |
| Provisional      | Environments recorded but category/safety class not yet accepted as baseline context                                                                                                                                     |
| Accepted         | Human accepted the environment set / safety classes for this Baseline version                                                                                                                                            |
| AB-06            | Will use this facet as **upstream** policy input (may this execution be dispatched here?). **Not implemented now.** Category must already be a safety class in the model so AB-06 is not forced to invent identity later |
| Not this slice   | Dispatch denial, QXT changes, APZPEN RoE                                                                                                                                                                                 |

AB-01 establishes **semantics only**. Enforcement remains AB-06.

Missing Production context does not invalidate Development or Staging results. APZQEP must not imply Production readiness because staging passed.

### 4.5 Quality Context

Which quality objects currently belong to this Application’s understanding — requirements, verification assets, risks, defects, evidence, gates — **by reference**.

|            |                                                                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today      | `projectRefs` / legacy associations; engines exist independently                                                                                                                                  |
| This model | Association + honesty: quality work may exist before Baseline acceptance. The facet records whether that context is missing, known, provisional, or accepted as the Application’s quality context |
| Not        | A copy of Requirements, Executions, or Evidence into the Baseline SoR                                                                                                                             |
| Not        | Requirement Baseline                                                                                                                                                                              |

Missing Quality Context must not be silently interpreted as “no quality problems.”

---

## 5. Scope of authority (locked)

Authority is **scoped**, not binary.

| Fact                                     | Rule                                                                                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Work allowed**                         | Incomplete Baseline **does not** block Define, Test, Issues, Evidence, or Release work (permissions still apply)                             |
| **Boundary**                             | A current human-accepted Application Baseline version establishes the boundary within which APZQEP may make authoritative quality statements |
| **Overall Application quality position** | May be represented as authoritative only when **Intent is accepted** on that current Baseline version                                        |
| **Each statement**                       | Must remain bounded by the **accepted and known** Baseline context supporting it                                                             |

Human acceptance establishes authority. It does **not** manufacture completeness. Acceptance does not magically make missing knowledge known.

### 5.1 What a statement may and must not imply

| If this is missing     | Authoritative statements that remain valid                    | Must not imply                                                                   |
| ---------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Documentation**      | Test results, executions, accepted requirements as themselves | Documentation conformity                                                         |
| **Source Context**     | Accepted requirements; execution evidence                     | Source-to-intent conformity (“this Application conforms to its intended design”) |
| **Production context** | Development or Staging results in their own safety class      | Production readiness                                                             |
| **Quality Context**    | Whatever quality objects are actually known                   | “No quality problems”                                                            |

Provisional or AI-proposed information may inform analysis. It **cannot silently enlarge** the authoritative boundary.

### 5.2 Overview and later surfaces

- Overview / readiness / “quality at a glance” **must not** present an overall Application quality position as the platform’s authority while Intent is not accepted on a current Baseline version.
- When an overall position _is_ permitted, it must still be explicit about unknown and missing facets. It must not read as a total “quality passed.”
- Missing Documentation or Source Context remains visible after acceptance. Acceptance is not completeness.
- PRODUCTION safety identity exists whether or not the Baseline is accepted. A missing Baseline does not make Production look like Staging.
- Do **not** derive an overall numeric Baseline completeness or quality-confidence score from these states.
- Do **not** turn `missing · known · provisional · accepted` into a traffic-light health system.

**Human acceptance establishes authority. AI does not.** Same class of guard as certification.

---

## 6. Provenance

Baseline provenance vocabulary (new, for this SoR — do not force-migrate Evidence or Definition in AB-01):

| Term               | Meaning                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| **USER-PROVIDED**  | Human supplied the material directly                                         |
| **IMPORTED**       | Brought from an external artefact or system                                  |
| **OBSERVED**       | Seen in connected systems (example: linked repository, recorded environment) |
| **INFERRED**       | Derived by the platform without being the source artefact                    |
| **AI-PROPOSED**    | Proposed by AI; not authority                                                |
| **HUMAN-ACCEPTED** | A human accepted it as baseline authority                                    |

**Provenance and authority state are different concepts.**

Example: material may have provenance **AI-PROPOSED** and state **provisional**. Human review may subsequently establish **accepted** authority **without erasing** where the information originated. Do not rewrite history as though the human authored the information.

Programme rules that bind this vocabulary:

1. **Original artefacts remain distinguishable** from extracted, inferred, or AI-generated material. AI must not silently overwrite originals.
2. **Acceptance does not destroy history.** HUMAN-ACCEPTED sits on top of prior provenance; it does not erase USER-PROVIDED / IMPORTED / OBSERVED / INFERRED / AI-PROPOSED.

Existing fragments (`human`, `import`, `ai_accepted`, Evidence `manual_upload`, legacy ref `observed`) are **closest relatives**, not this enum. Map later. Do not alter existing Evidence/Definition enums merely to make them match this model.

---

## 7. Versioning (domain meanings; ceremony is AB-07)

Application Baseline is versioned. AB-01 locks the meanings. AB-07 later implements review / accept / supersede / reuse.

| Term           | Meaning                                                                                                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **version**    | An identified set of facet states + references + provenance for one Application                                                                                                    |
| **current**    | The Baseline version presently in force for the Application. Draft work is not current authority. After acceptance, that version is current until superseded                       |
| **accepted**   | A human has accepted this version (and, for overall Application quality position, Intent on it). Authority is still scoped per §5                                                  |
| **superseded** | A previously current accepted version, retained. History is not fabricated or deleted                                                                                              |
| **reused**     | A returning Application or new release starts from the current accepted Baseline rather than being forced through onboarding again. Change is recorded; onboarding is not repeated |

Do not fabricate history for legacy arrivals. If the prior baseline was never accepted, say **missing**, then accept a first version honestly.

---

## 8. Arrival conditions (not six onboarding workflows)

These are conditions APZQEP understands. They are **not** six onboarding workflows. Do not build a universal setup wizard.

| Condition                    | Honest starting facets                                                                                     | Primary later path                                                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Greenfield**               | Intent may become accepted; Documentation / Source often **missing**; Environments may be missing or known | AB-03 → AB-07. Work allowed. Overall Application quality position not authoritative until Intent accepted. Other gaps stay explicit |
| **Documented**               | Documentation **known** then accepted via AB-02; Intent accepted from or with those docs                   | AB-02 → human accept → AB-07                                                                                                        |
| **Partially documented**     | Some Documentation **known/provisional**; gaps stay **missing**                                            | AB-02 + optional AB-03. Do not fabricate completeness                                                                               |
| **Undocumented with source** | Source Context **known** (links) or later provisional snapshot; Documentation **missing**                  | AB-04 + AB-03 proposals + AB-05 findings → **human** AB-07. AI never silent intent                                                  |
| **Legacy**                   | Same as undocumented/partial. History incomplete                                                           | **Do not fabricate history**                                                                                                        |
| **Returning / new release**  | Accepted Baseline already exists                                                                           | **AB-07 reused**. Assess change (AB-04/AB-05). Do not repeat onboarding                                                             |

`custom` / `test` environment categories stay representable on every path. They never become PRODUCTION.

---

## 9. What later slices consume (and must not reinvent)

The AB sequence is powerful because AB-01 established **what knowledge means**. Later slices bring bodies of knowledge under that meaning. They must not replace this model.

| Slice         | Consumes from AB-01                                            | Must not do in that slice                                                                                    |
| ------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **AB-02**     | Documentation facet + provenance + “not Evidence”              | Invent a second Baseline object; treat docs as Evidence                                                      |
| **AB-03**     | Intent facet; AI-PROPOSED vs HUMAN-ACCEPTED                    | Let AI accept; silently enlarge authority                                                                    |
| **AB-04**     | Source Context facet; OBSERVED vs accepted; not an SCM product | Host git                                                                                                     |
| **AB-05**     | INFERRED findings against accepted/known docs and source       | Treat Graph as this analyser; imply conformity the Baseline cannot support                                   |
| **AB-06**     | Environment **safety class** PRODUCTION/STAGING/DEVELOPMENT    | Reopen QXT; camouflage Production; treat staging pass as production readiness                                |
| **AB-07**     | Version / current / accepted / superseded / reused meanings    | Replace this model; force onboarding on returning release                                                    |
| **QEP-UX-02** | Honest facet states + scoped authority + explicit unknowns     | Fake Accepted; lock work; completeness %; traffic-light facets; “quality passed” covering unknown dimensions |

Do **not** begin AB-02 automatically from this freeze.

---

## 10. Explicit non-goals (this freeze)

- Implementation, schema, APIs, `service.yaml` files on disk, UI
- Documentation ingest (**AB-02**)
- AI-assisted intent/document reconstruction (**AB-03**)
- Source acquisition, Git/SCM connection as a product, intelligent packaging (**AB-04**)
- Intent/docs/requirements/source analysis (**AB-05**)
- Production safeguards / dispatch policy (**AB-06**)
- Baseline review / accept / version / supersede / reuse workflow UX (**AB-07**)
- Visual 01 Overview body (**QEP-UX-02**)
- Completeness scores, quality-confidence scores, 100-page specification gates, a documentation-management product
- Traffic-light health from facet states
- New Engineer engine; QXT; Wave 5
- Renaming Requirement Baseline

---

## 11. Locked decisions

| #     | Lock                                                                                                                                                                                                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | New named **Application Baseline authority aggregate**, bound to one Application. Identity stays in `qep-applications`. Not identity, not a projection, not Requirement Baseline, not Evidence, not Platform Documents                                                                                                                           |
| **2** | Four facet **authority states:** missing · known · provisional · accepted. `accepted` is human-only. AI may propose/infer/analyse; AI cannot accept                                                                                                                                                                                              |
| **3** | Five facets: **Intent · Documentation · Source Context · Environments · Quality Context**. Documentation is first-class Application understanding, not Evidence, not the generic Documents SoR                                                                                                                                                   |
| **4** | **Scoped authority.** Work may continue incomplete. Human acceptance establishes a boundary; it does not manufacture completeness. Each statement is bounded by accepted/known context. Accepted Intent is required before an **overall Application quality position**. Unknowns remain explicit. No completeness score. No traffic-light facets |
| **5** | **DEVELOPMENT · STAGING · PRODUCTION** are safety classes. `test` and `custom` remain and must never be interpreted as or silently promoted to PRODUCTION. Semantics now; enforcement is AB-06                                                                                                                                                   |
| **6** | Provenance: **USER-PROVIDED · IMPORTED · OBSERVED · INFERRED · AI-PROPOSED · HUMAN-ACCEPTED**. Provenance ≠ authority state. Preserve original history. Do not rewrite Evidence/Definition enums in AB-01                                                                                                                                        |
| **7** | Versioned. Domain meanings: **current · version · accepted · superseded · reused**. Ceremony is AB-07. Returning / new release can reuse an accepted Baseline                                                                                                                                                                                    |

---

## STOP

**QEP-AB-01 DOMAIN MODEL is ACCEPTED · FROZEN.** Do not reopen this model. Foundation: [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) **COMPLETE · ACCEPTED · CLOSED · FROZEN**. APIs: [APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md](./APZQEP-AB-FND-04-IMPLEMENTATION-REPORT.md) **CLOSED · ACCEPTED · FROZEN**. Next: [APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md](./APZQEP-AB-02.2-GOVERNED-DOCUMENT-INGEST.md) — **DESIGN / RECONCILIATION ONLY**.

```text
QEP-UX-01: ACCEPTED · FROZEN
QEP-AB-01 DOMAIN MODEL: ACCEPTED · FROZEN
QEP-AB-02 DOMAIN MODEL: ACCEPTED · FROZEN

MINIMUM BASELINE FOUNDATION PLAN:
ACCEPTED · LOCKED

qep-application-baseline:
AUTHORITATIVE PLATFORM SERVICE BOUNDARY · LOCKED

AB-FND-01:
CLOSED · ACCEPTED · FROZEN

AB-FND-02:
CLOSED · ACCEPTED · FROZEN

AB-FND-03:
CLOSED · ACCEPTED · FROZEN

AB-FND-04:
CLOSED · ACCEPTED · FROZEN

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
