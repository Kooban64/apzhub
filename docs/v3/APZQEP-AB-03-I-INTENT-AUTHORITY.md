# AB-03-I — Intent Authority

| Field          | Value                                                                                                                                                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status         | **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                                                                                                                      |
| Date           | 2026-08-23                                                                                                                                                                                                                                                              |
| Slice          | **AB-03-I**                                                                                                                                                                                                                                                             |
| Mode           | **FROZEN DOMAIN MODEL.** **AB-03-I-A CLOSED · ACCEPTED · FROZEN.** **AB-03-I-B CLOSED · ACCEPTED · FROZEN.**                                                                                                                                                            |
| Authority      | Owner decision 2026-08-24 — AB-03-I-A and AB-03-I-B **CLOSED · ACCEPTED · FROZEN**. Next: [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md). AB-03-R not authorised.                                                   |
| AB-03-I-A      | [APZQEP-AB-03-I-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                               |
| AB-03-I-B      | [APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-03-I-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                               |
| Reconciliation | [APZQEP-UNDERSTAND-CAPABILITY-RECONCILIATION.md](./APZQEP-UNDERSTAND-CAPABILITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**                                                                                                                                     |
| AB-01          | [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. Do not reopen.                                                                                                         |
| Foundation     | [APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md](./APZQEP-MINIMUM-APPLICATION-BASELINE-FOUNDATION-CLOSURE.md) — **COMPLETE · ACCEPTED · CLOSED · FROZEN**. `putIntentStatement` delivered in A; Intent-only accept delivered in B. Do not reopen Foundation. |
| Service        | `qep-application-baseline` — do not add a second Intent service                                                                                                                                                                                                         |
| QXT            | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                          |
| Wave 5         | **NOT STARTED**                                                                                                                                                                                                                                                         |

This slice defines the **minimum finite capability** for an organisation to **state, amend, review and govern Application Intent**.

Target chain:

**Application → Intent Statement → provenance → Baseline Intent facet → human-reviewable authority**

It is **not** requirements authoring, AI reconstruction, a BRD generator, another Define surface, documentation assessment, source acquisition, or the AB-07 Baseline ceremony.

---

```text
DO NOT START AB-03-R
DO NOT START AB-04, AB-05, AB-06 OR AB-07
DO NOT START AB-02.3-AI
DO NOT START QEP-UX-02
DO NOT CHANGE THE SIX-HEADING CUSTOMER IA
DO NOT REOPEN FROZEN AB / FOUNDATION / QXT WORK
DO NOT AUTOMATICALLY START ANOTHER SLICE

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

STOP FOR OWNER REVIEW
```

---

## 1. Why AB-03-I is next, and why it must stay small

Documentation now has a real authority chain. Intent has a **model** and **no practical path** for an organisation to say what the Application is intended to be.

Without that, APZQEP can accumulate sophisticated knowledge about documents, source and tests while still lacking the thing against which **overall quality** ultimately has meaning.

AB-01 already locks:

- Accepted Intent is required before an **overall Application quality position**.
- Greenfield may have Intent **accepted** while Documentation and Source remain **missing**.
- Missing is honest and valid.
- Human acceptance does not manufacture completeness.

AB-03-I delivers the missing Intent **artefact and facet authority**. It does not complete UNDERSTAND.

Architectural boundary (locked by the accepted reconciliation):

**UNDERSTAND establishes authoritative context. DEFINE formalises what must be built. ENGINEER evaluates change. TEST verifies. ASSURE establishes evidence/risk. RELEASE makes the decision.**

---

## 2. Frozen laws

Owner accepted **I1–I12**. They are frozen.

| ID      | Law                                                                                                                                                                                |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **I1**  | **Intent ≠ Application description.** `QepApplication.description` may be an explicit input. It must never silently become Intent. Later description edits must not mutate Intent. |
| **I2**  | **Intent ≠ formal requirements.** No stories, AC, requirement baselines, or DEFINE writes from this slice.                                                                         |
| **I3**  | **Intent ≠ documentation.** Do not store Intent as a Documentation Item/Set. Do not assess Intent with AB-02.3 classifiers.                                                        |
| **I4**  | **Writing Intent is not acceptance.** A stored statement is at most `known` (human-authored) until a human accept path.                                                            |
| **I5**  | **AI proposal ≠ Intent authority.** This slice adds **no** `qep-ai` proposal type. AI cannot call accept. Companion chat is not Intent.                                            |
| **I6**  | **Missing Intent ≠ failed quality.** Authority `missing` with no statement is valid. Do not treat it as poor documentation, failed tests, or incomplete onboarding.                |
| **I7**  | **Human acceptance of Intent does not manufacture completeness** and must **not** force the other four facets to `accepted`.                                                       |
| **I8**  | Intent is **plain text** on the existing `IntentStatement` payload. No BRD schema, sections, scores, or completeness meter.                                                        |
| **I9**  | Accepted Intent on a version is **frozen**. Amend via a **successor draft**, using existing supersession — not by rewriting history.                                               |
| **I10** | One Platform Service: `qep-application-baseline`. No new Intent SoR, ID prefix, or parallel service.                                                                               |
| **I11** | No customer UI, no Overview, no UNDERSTAND tab, no sixth IA heading.                                                                                                               |
| **I12** | Condition remains independent of authority. This slice does **not** invent an Intent condition classifier.                                                                         |

**Baseline version accepted does not mean Baseline complete.**

An accepted Baseline version is an authoritative historical statement of **what is known and accepted at that point**. It may legitimately contain mixed facet states, for example:

**Intent: accepted · Documentation: missing · Source Context: missing · Environments: known · Quality Context: provisional**

APZQEP must never translate that into “the Application baseline is complete” or imply authority over non-accepted facets. Overall quality position still requires the frozen AB-01 rule and must disclose the authority boundary.

This is the accepted meaning of Owner decision #3. It is implemented in **AB-03-I-B**, not A.

---

## 3. Repository reconciliation

Classification: **EXISTS · PARTIAL · MISSING · DEFERRED**.

### 3.1 What already exists (reuse)

| Piece                                           | Evidence                                                                                             | Honest role                                                                                                 |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Application identity                            | `qep-applications` — `key`, `name`, `description`, status                                            | Context. `description` is **unaccepted free text**                                                          |
| Intent facet                                    | `BASELINE_FACET_IDS` includes `intent`; defaults `missing`                                           | Facet shell                                                                                                 |
| `IntentStatement`                               | `models.ts` — `{ text, provenance }`. Tests assert it is **not** named `description`                 | Persistable payload. **No write command**                                                                   |
| Facet payload persistence                       | `payloadFromFacet` / `assembleFacets` already round-trip `statement`                                 | SoR shape exists                                                                                            |
| Provenance vocabulary                           | `USER-PROVIDED` · `IMPORTED` · `OBSERVED` · `INFERRED` · `AI-PROPOSED` · `HUMAN-ACCEPTED`            | Reuse. HUMAN-ACCEPTED is additive, not an overwrite                                                         |
| Authority states                                | `missing · known · provisional · accepted`                                                           | `accepted` human-only                                                                                       |
| `setFacetAuthority`                             | Draft only; **cannot** set `accepted`                                                                | May mark `known` / `provisional` **without** a statement — that is too weak to be Intent authority          |
| `setFacetCondition`                             | Independent of authority                                                                             | Exists; **do not** use it to judge Intent quality in this slice                                             |
| `recordHumanAcceptance`                         | Human + `qep.baseline.accept`; publishes `qep.application_baseline.human_accepted`                   | **Too coarse:** loops **all five facets** to `accepted`. Dishonest vs AB-01 greenfield and Owner decision 7 |
| Version statuses                                | `draft / accepted / superseded`; `current` flag                                                      | Reuse                                                                                                       |
| `supersedeAcceptedVersion`                      | Successor draft from pins                                                                            | Amend-after-accept hook. Not AB-07 reuse UX                                                                 |
| `mayRepresentOverallApplicationQualityPosition` | `status === accepted` && `current` && `intent.authority === accepted`                                | Already the overall-position rule                                                                           |
| Permissions                                     | `qep.baseline.read \| draft \| accept`                                                               | Sufficient. Do not add `qep.baseline.intent`                                                                |
| HTTP                                            | `GET/POST .../baselines`, `PATCH .../facets` (authority/condition only), `POST .../accept`, snapshot | Facets PATCH has **no** statement field                                                                     |
| `qep-ai`                                        | Proposal types for stories/AC/tests/etc.; certification **forbidden**; review queue                  | **Guard pattern only.** No intent proposal type                                                             |
| Foundation named op                             | Plan table: `putIntentStatement` — store text as known/provisional; never silently from description  | **Specified, not implemented**                                                                              |

### 3.2 Genuine missing capability

| Gap                                                      | Why it is AB-03-I                                                                                                 |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| No command to write or amend `IntentStatement.text`      | Artefact does not exist in practice                                                                               |
| No HTTP to put/get Intent as an artefact                 | Facet PATCH cannot carry statement                                                                                |
| No explicit description→Intent copy                      | Without it, teams will be tempted to treat `description` as Intent                                                |
| No Intent-only human accept                              | Using current `recordHumanAcceptance` would accept empty Documentation, Source, Environments, and Quality Context |
| Draft authority `known` can be set with **no statement** | Knowledge without content. Writing a statement must be what makes Intent `known`                                  |

### 3.3 Must not be built here

| Temptation                                                                     | Owner                                         |
| ------------------------------------------------------------------------------ | --------------------------------------------- |
| AI reconstruct Intent/docs from source or description                          | **AB-03-R** — not next                        |
| Structured BRD / goals / personas / scope sections                             | DEFINE later, or never as UNDERSTAND          |
| Documentation Item of kind “intent”                                            | Frozen Documentation kinds stay documentation |
| Facet-scoped accept for all five facets, reuse, six-arrival ceremony, Overview | **AB-07**                                     |
| Source / environment / quality-context binding                                 | AB-04 / AB-06 / Quality Context refs          |
| `qep-ai` `intent` proposal type                                                | AB-03-R at earliest; still human accept       |
| Customer Intent editor                                                         | QEP-UX-02 / later UI — not this slice         |

---

## 4. Minimum capability

Keep the object model. Add the missing **write** and **Intent-scoped accept**. Do not reopen AB-FND-01–04. Extend `qep-application-baseline`.

### 4.1 Artefact

`IntentStatement` remains:

- `text` — non-empty trimmed plain text
- `provenance` — append-only records

No new ID prefix. The statement lives on `facets.intent` of a Baseline **version**. History is version history, not a second Intent SoR.

Recommended engineering bound (not a quality score): reject empty text; reject an oversized payload (implementation may use a finite character cap). No language/locale object in this slice.

### 4.2 Write / amend (draft only)

New command (foundation name, now to be delivered):

**`putIntentStatement`**

| Field      | Rule                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Permission | `qep.baseline.draft`                                                                                                                         |
| Version    | Must be `draft`                                                                                                                              |
| Actor      | Human or system acting for a human user; **not** an AI identity establishing the statement as accepted                                       |
| Effect     | Set `facets.intent.statement`. Set Intent authority to **`known`**. Append `USER-PROVIDED` (typed) or `IMPORTED` (explicit description copy) |
| Must not   | Set `accepted`. Copy Application `description` unless the caller used the explicit copy path. Write DEFINE objects. Touch other facets       |

**`clearIntentStatement`** (draft only): remove statement; Intent authority returns to **`missing`**. Valid. Not a quality failure.

Amend is `putIntentStatement` again on the same draft. Accepted versions cannot be patched (I9).

### 4.3 Description as input — never silent

Application `description` remains independently editable on `qep-applications`.

Optional explicit path on `putIntentStatement`:

`source: "application_description"`

Rules:

1. Caller must invoke this. Creating an Application, PATCHing description, or creating a Baseline draft **must not** copy description into Intent.
2. Copy **text once** into `IntentStatement.text`. Provenance `IMPORTED` (or `USER-PROVIDED` with note `sourced_from_application_description` — Owner may pick one; recommendation: **`IMPORTED`**).
3. Subsequent Application description changes **do not** update Intent.
4. Empty Application description cannot be copied; fail closed.

### 4.4 Read / review

Reuse:

- `GET .../baselines/{id}`
- `GET .../baselines/current`
- `GET .../baselines/{id}/snapshot`

Add a dedicated Application-child read for honesty:

`GET .../baselines/{id}/intent`

Returns statement, Intent authority, Intent provenance, and **does not** return Application `description` as if it were Intent. Description may be included as a separate `applicationDescription` field labelled unaccepted input — only if that cannot be mistaken for the statement. Safer default: **do not include description on the Intent resource**.

### 4.5 Human-reviewable authority (Intent facet only)

New command:

**`recordHumanAcceptanceOfIntent`**

| Field        | Rule                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Permission   | `qep.baseline.accept`                                                                                                      |
| Actor        | `actorKind: "human"` only — same guards as foundation accept                                                               |
| Precondition | Draft version; non-empty `IntentStatement`                                                                                 |
| Effect       | Intent facet `authority = accepted`; append `HUMAN-ACCEPTED`; **leave the other four facets unchanged**                    |
| Must not     | Set Documentation/Source/Environments/Quality Context to `accepted`. Call the all-five loop. Allow AI. Accept empty Intent |

Do **not** change the behaviour of existing `recordHumanAcceptance` in this slice. AB-07 will replace that all-five ceremony. Using it for AB-03-I would violate I7.

Version-level status after Intent accept is an **Owner decision** (§8). Recommendation below.

### 4.6 HTTP (Application-child only)

All under `/api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}/intent`

| Method            | Permission            | Role                                                                         |
| ----------------- | --------------------- | ---------------------------------------------------------------------------- |
| `GET`             | `qep.baseline.read`   | Review the artefact                                                          |
| `PUT`             | `qep.baseline.draft`  | `putIntentStatement` (`{ text }` or `{ source: "application_description" }`) |
| `DELETE`          | `qep.baseline.draft`  | `clearIntentStatement` on draft                                              |
| `POST .../accept` | `qep.baseline.accept` | Intent-facet accept only                                                     |

No `PATCH` of accepted Intent. No query on Application `description` as authority.

Do not overload `PATCH .../facets` with statement text. Authority PATCH without a statement must **not** become the Intent write path. After this slice, setting Intent `known` with no statement should fail (see inventory A).

### 4.7 Events

| Event                                              | When                                  |
| -------------------------------------------------- | ------------------------------------- |
| Existing `qep.application_baseline.facet_recorded` | Statement put/cleared (facet changed) |
| New `qep.application_intent.accepted`              | Intent-facet human accept             |

Do **not** publish `qep.application_baseline.human_accepted` from Intent-facet accept unless the Owner also accepts version-level accept **and** the payload is extended with `acceptedFacetIds` so subscribers cannot assume all five facets were accepted. Recommendation: **new event only** for I-B; version-level `human_accepted` remains the all-five/AB-07 path until AB-07 is designed.

### 4.8 `qep-ai`

Reuse the **forbid-accept** pattern. Do not add proposal types. Do not send Intent through `/workspace/qep/ai-review`. Tests: an AI actor cannot `recordHumanAcceptanceOfIntent`.

---

## 5. Lifecycle ownership

| Concept        | Owns                                     | AB-03-I may                                          | AB-03-I must not                       |
| -------------- | ---------------------------------------- | ---------------------------------------------------- | -------------------------------------- |
| **UNDERSTAND** | Intent artefact + Intent facet authority | Write, amend, read, Intent-only accept               | Pretend UNDERSTAND is complete         |
| **DEFINE**     | Requirements, AC, `rbl_`                 | Nothing                                              | Promote Intent to stories/AC           |
| **ENGINEER**   | Journey / Early Check / Graph            | Nothing                                              | Treat Intent text as change-impact     |
| **TEST**       | Verification                             | Nothing                                              | Generate tests from Intent             |
| **ASSURE**     | Issues, Evidence                         | Nothing                                              | Open defects because Intent is missing |
| **RELEASE**    | Human release decision                   | Overall-position **eligibility** still follows AB-01 | Treat Intent accept as certification   |

---

## 6. Arrival types (no wizard)

| Arrival                  | Honest Intent path in this slice                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Greenfield               | Human writes statement (or explicit copy from description if they typed one). Docs/source may stay `missing` |
| Documented               | Intent is still its own artefact. Do not infer Intent from assessed documents                                |
| Partial                  | Same. Gaps elsewhere stay explicit                                                                           |
| Undocumented with source | Owner writes Intent. Do not reconstruct from source (AB-03-R / AB-04)                                        |
| Legacy                   | Same. Do not fabricate prior Intent history                                                                  |
| Returning                | Amend via successor draft after accept. Reuse ceremony remains AB-07                                         |

There is no mandatory onboarding wizard.

---

## 7. Finite implementation inventory

Finite programme: **A → B**. Do not expand unless repository evidence shows a missing prerequisite.

| Slice         | Status                         | Objective                                                     |
| ------------- | ------------------------------ | ------------------------------------------------------------- |
| **AB-03-I-A** | **CLOSED · ACCEPTED · FROZEN** | Intent statement exists and is reviewable                     |
| **AB-03-I-B** | **CLOSED · ACCEPTED · FROZEN** | Intent can be human-accepted without lying about other facets |

### 7.1 Tests required (when later implemented)

- Description is never auto-copied on Application create/update or Baseline draft create
- Explicit copy works once; later description PATCH does not mutate Intent
- Empty description copy fails closed
- Put on accepted/superseded version fails
- Put sets `known`, never `accepted`
- Clear returns `missing`
- AI actor cannot accept Intent
- Missing `qep.baseline.accept` fails closed
- Intent accept with empty statement fails
- Intent accept does **not** set other facets to `accepted`
- Existing all-five `recordHumanAcceptance` behaviour **unchanged** (AB-07 later)
- `mayRepresentOverallApplicationQualityPosition` remains false until AB-01’s version+Intent rule is actually met (depends on Owner decision 3)
- Application description field still exists and is not renamed
- No new `qep-ai` proposal type
- Tenant isolation; correlation id; audit
- Live Postgres skip remains the existing environment item — do not reopen Foundation

### 7.2 Explicit non-goals

- Implementation from this document
- AB-03-R reconstruction or document generation
- AB-04, AB-05, AB-06, AB-07
- AB-02.3-AI
- QEP-UX-02 / customer IA change / UNDERSTAND tab
- Reopening frozen Foundation or AB-02
- QXT / Wave 5
- BRD generator, requirements authoring, test generation
- Completeness scores
- Treating missing Intent as failed quality

---

## 8. Owner decisions — ACCEPTED

| #      | Decision                                                                                                      | Owner position                                  |
| ------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **1**  | I1–I12                                                                                                        | **ACCEPT · FREEZE**                             |
| **2**  | Finite inventory A → B as separately controlled slices                                                        | **ACCEPT**                                      |
| **3**  | Intent-only human acceptance may make the Baseline version `accepted + current`; other facet states untouched | **YES**. Version acceptance is not completeness |
| **4**  | Description copy provenance                                                                                   | **`IMPORTED`**                                  |
| **5**  | Expose Application description on the Intent resource                                                         | **NO**                                          |
| **6**  | Leave all-five `recordHumanAcceptance` unchanged until AB-07                                                  | **YES**                                         |
| **7**  | New `qep.application_intent.accepted` event                                                                   | **YES** (AB-03-I-B)                             |
| **8**  | Intent `known` without a statement                                                                            | **FORBIDDEN** after A                           |
| **9**  | Plain text + finite engineering cap; no structured schema                                                     | **ACCEPT**                                      |
| **10** | AB-03-R, AI Intent proposals, customer UI, AB-07 remain outside                                               | **CONFIRMED**                                   |

**AB-03-I-A and AB-03-I-B are CLOSED · ACCEPTED · FROZEN.** Remaining UNDERSTAND sequence: [APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md](./APZQEP-UNDERSTAND-IMPLEMENTATION-CHECKPOINT.md). Do not start AB-03-R from this file.

---

## 9. What this document deliberately did not do

- Did not write implementation code
- Did not start AB-03-R, AB-04–07, AB-02.3-AI, or QEP-UX-02
- Did not change customer IA
- Did not reopen frozen slices
- Did not treat Application `description` as Intent
- Did not design reconstruction or document generation

---

## STOP

AB-03-I domain is **ACCEPTED · FROZEN**. AB-03-I-A and AB-03-I-B are **CLOSED · ACCEPTED · FROZEN**. Next: UNDERSTAND implementation checkpoint. Do not start AB-03-R.

```text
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

AB-02.3-AI:
DEFERRED

QEP-UX-02–09:
NOT STARTED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```
