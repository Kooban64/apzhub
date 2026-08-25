# APZQEP Quality Context Binding

| Field            | Value                                                                                                                                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status           | **DOMAIN MODEL ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                         |
| Date             | 2026-08-24                                                                                                                                                                                                                                                                                                                 |
| Mode             | **FROZEN domain.** QC-A **CLOSED · ACCEPTED · FROZEN**. Thin AB-07 **ACCEPTED · CLOSED · FROZEN**. Do **not** implement AB-07-B from this file.                                                                                                                                                                            |
| Authority        | Owner decision 2026-08-24 — this domain **ACCEPTED · FROZEN**. QC1–QC12 **ACCEPTED · FROZEN**. Owner Decisions 1–12 **ACCEPTED**. QC-A **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                     |
| Sequencing       | [APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md](./APZQEP-QEP-CAPABILITY-GAP-AND-SEQUENCING-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. This file is slice 1 of that chain. It does **not** authorise slices 2–5.                                                                                     |
| QC-A             | [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Binding ≠ acceptance. Do not reopen.                                                                                                                                                                      |
| Thin AB-07       | [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-07-B is **not** the next implementation. |
| AB-01            | [APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md](./APZQEP-QEP-AB-01-APPLICATION-BASELINE-AUTHORITY.md) — **DOMAIN MODEL ACCEPTED · FROZEN**. §4.5 Quality Context. Do not reopen.                                                                                                                                      |
| UNDERSTAND recon | [APZQEP-UNDERSTAND-CAPABILITY-RECONCILIATION.md](./APZQEP-UNDERSTAND-CAPABILITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Owner decision 8: Quality Context = references/bindings only; no second SoR.                                                                                                          |
| Release recon    | [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Implementation **NOT AUTHORISED**.                                                                                                                                    |
| Intent analogue  | [APZQEP-AB-03-I-INTENT-AUTHORITY.md](./APZQEP-AB-03-I-INTENT-AUTHORITY.md) — write ≠ accept. Same class.                                                                                                                                                                                                                   |
| Service          | `qep-application-baseline` — do not add a Quality Context service                                                                                                                                                                                                                                                          |
| QXT              | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                                                             |
| Wave 5           | **NOT STARTED**                                                                                                                                                                                                                                                                                                            |

This file answers the Owner instruction:

> Design and reconcile **Quality Context binding only**. Existing Requirements, Test/Verification, Issues, Evidence and Gates remain their own SoRs. The Baseline gains governed references to them; we do not copy or rebuild them. Binding must never imply acceptance. Quality Context binding must not become a second Quality Graph or another integration layer that copies QE state into the Baseline. The Baseline should record _what governed QE context this authority boundary relied upon_, through stable references/pins where appropriate. Produce a finite implementation inventory and Owner decisions. **Do not authorise implementation of the whole chain.**

The customer question this capability must later be able to answer:

**What governed Quality Engineering objects did this Application Baseline version rely upon?**

It is not: what quality objects exist somewhere in the tenant; what the live Graph currently connects; whether those objects are complete; or whether the Application is Ready.

---

```text
DO NOT IMPLEMENT AB-07-B
DO NOT START AB-04 / AB-06 / QEP-UX-07
DO NOT START AB-03-R / AB-02.3-AI / AB-05
DO NOT TOUCH QXT OR WAVE 5
DO NOT REOPEN FROZEN UX-01–06 OR THE FROZEN RELEASE RECON
DO NOT COPY QE STATE INTO THE BASELINE
DO NOT BUILD A SECOND QUALITY GRAPH

QEP CAPABILITY GAP AND SEQUENCING:
ACCEPTED · CLOSED · FROZEN

QUALITY CONTEXT BINDING DOMAIN:
ACCEPTED · FROZEN

QC1–QC12:
ACCEPTED · FROZEN

OWNER DECISIONS 1–12:
ACCEPTED

QC-A:
CLOSED · ACCEPTED · FROZEN

THIN AB-07:
ACCEPTED · CLOSED · FROZEN

AB-07-A:
CLOSED · ACCEPTED · FROZEN
AB-04 / AB-06 RECON:
ACCEPTED · CLOSED · FROZEN
AB-04-A CLOSED · ACCEPTED · FROZEN
AB-06-A CLOSED · ACCEPTED · FROZEN
AB-06-B CLOSED · ACCEPTED · FROZEN
NOT AUTHORISED FROM THIS FILE

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```

---

## 1. Why this is next, and why it must stay small

Overview through Evidence already **show** existing QE facts. Those facts still live in their own SoRs. The Baseline Quality Context facet exists as a shell: `objects: []`, authority `missing`, `kind` untyped. There is no bind command. Overview already tells the truth: existing QEP records elsewhere are not inferred as Baseline Quality Context.

Without binding, APZQEP can display requirements, tests, defects, evidence and gates. It cannot say they constituted the **governed context this Baseline version’s authority boundary relied upon**. Release’s second clause — what conclusion is actually authorised **from** recorded information — needs that distinction. Showing a module list is not that distinction.

This slice is therefore the first move in the frozen minimum chain:

**Existing QE facts → Baseline Quality Context → Human authority → Source/Environment context → defensible scoped Release statements**

It is **not** the whole chain. Thin AB-07 recon is **ACCEPTED · CLOSED · FROZEN**. AB-07-A is separately implemented. AB-07-B, AB-04, AB-06 and Constrained Release remain later, separately authorised. Binding must never become acceptance.

The Owner’s firm guardrail is the design constraint:

> Quality Context binding must not become a second Quality Graph or another integration layer that copies QE state into the Baseline.

That rules out auto-harvest, live-follow membership, copied titles/status/counts, and treating Application-associated records as already bound.

---

## 2. Frozen laws (QC1–QC12)

Owner accepted and froze these laws on 2026-08-24. Do not reopen.

| ID       | Law                                                                                                                                                                                                                                                                                          |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **QC1**  | **Quality Context is references/pins only.** The Baseline records _which_ governed QE objects this version relied upon. It does not become their SoR.                                                                                                                                        |
| **QC2**  | **Do not copy QE state.** No title, body, status, severity, result, coverage, counts, bytes, or derived Graph into the facet payload. Underlying SoRs remain authoritative for those facts.                                                                                                  |
| **QC3**  | **Do not live-follow.** Binding is not a subscription to “everything currently associated with this Application.” Association filters (`projectId`, Application selector) remain composition, not Baseline authority.                                                                        |
| **QC4**  | **Pins record historical identity, not a second snapshot of content.** Where the source SoR has a version/revision/evaluation identity, the bind stores that identity. Where it does not, `objectId` plus bind provenance is the identity. Pins are pointers. They are not copied documents. |
| **QC5**  | **Binding ≠ acceptance.** Bind/unbind may move the facet to `missing` or `known`. They must never set `accepted`. Thin AB-07 is the later accept path. Same class as ingest ≠ accept and Intent write ≠ accept.                                                                              |
| **QC6**  | **Missing Quality Context ≠ “no quality problems.”** Empty `objects[]` is unbound context, not a clean bill of health. Existing QE records elsewhere remain true in their own SoRs.                                                                                                          |
| **QC7**  | **Explicit bind only.** No auto-harvest of tenant or Application-associated objects. No inferred bind from coverage, Evidence counts, Overview widgets, or Quality Graph.                                                                                                                    |
| **QC8**  | **Closed kind vocabulary.** Untyped `kind: string` is not a contract. First implementation binds only the catalogue in §5. Unknown kinds fail closed.                                                                                                                                        |
| **QC9**  | **Application association must be honest.** Bind is refused when the object cannot be shown to belong to this Application by an existing association. Do not add `applicationId` to Evidence. `projectId` remains the Evidence association (QEP-UX-06 freeze).                               |
| **QC10** | **One Platform Service.** `qep-application-baseline`. No Quality Context SoR, ID prefix, Graph service, or parallel integration layer.                                                                                                                                                       |
| **QC11** | **Draft-only mutation.** Bind/unbind on a draft current version. Accepted/superseded versions stay frozen. Amend via successor draft.                                                                                                                                                        |
| **QC12** | **No customer bind workbench in the first implementation slice.** Overview may continue to report bound count honestly. Define / Test / Issues / Evidence must not grow “add to Baseline” theatre. Review/accept of the bound set is thin AB-07, later.                                      |

**Baseline version accepted does not mean Quality Context accepted. Quality Context accepted does not mean Baseline complete. Bound objects do not mean those objects are complete, passing, or Ready.**

---

## 3. What Quality Context binding is

AB-01 §4.5 already locks the meaning: which quality objects belong to this Application’s understanding — requirements, verification assets, risks, defects, evidence, gates — **by reference**.

This reconciliation **tightens** the sequencing file’s earlier phrasing (“objects this version knows about”) to the Owner’s freeze language:

**What governed QE context this authority boundary relied upon.**

|               | Binding is                                                                   | Binding is not                                                |
| ------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Object**    | A governed reference on the current Baseline version’s Quality Context facet | A copy of a requirement, test, defect, evidence item, or gate |
| **Time**      | The identity in view when the bind was recorded (pin where the SoR has one)  | A live index that silently tracks later SoR edits             |
| **Scope**     | Explicit members of _this_ version                                           | Every Application-associated QE record                        |
| **Authority** | At most `known` after bind                                                   | Human acceptance of the facet                                 |
| **Use**       | Later statements can name the bound set as context                           | A quality score, Graph, or Ready verdict                      |

Work may exist before Baseline acceptance. That remains lawful. Unbound work is still real in Define / Test / Issues / Evidence. It is not this facet.

Requirement Baseline (`rbl_`) remains a **different object**. It may be _referenced_ as one kind of Quality Context member. It is not merged into Application Baseline, and Application Baseline is not a second requirement baseline.

---

## 4. Existing SoRs stay SoRs

| Concern                 | Authoritative SoR                    | What the Baseline may store                                                    | What the Baseline must not store                   |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------- |
| Requirements            | `qep-requirements`                   | `requirement` and/or `requirement_baseline` refs + version pin                 | Requirement text, AC, lifecycle, coverage          |
| Requirement Baseline    | `qep-requirements` (`rbl_`)          | The baseline’s own id + its existing integrity identity                        | A copy of member requirement snapshots             |
| Verification definition | Testing / definition SoRs            | `test_plan`, `test_suite`, `test_case` refs + case version pin where it exists | Steps, expected results, suite trees               |
| Verification activity   | Execution SoRs                       | `test_run` / execution refs                                                    | Logs, traces, copied outcomes                      |
| Defects                 | Defect SoR                           | `defect` ref                                                                   | Title, severity, workflow state                    |
| Quality risk            | Risk SoR                             | `quality_risk` ref                                                             | Risk body, scores                                  |
| Evidence                | Evidence SoR                         | `evidence` ref + version identity if the SoR has one                           | Bytes, proof payload, documentation text           |
| Gates                   | Gate / certification-evaluation SoRs | `quality_gate` and/or `gate_evaluation` refs                                   | Copied `ready` posture, certification as authority |

Documentation Items/Sets remain the **Documentation** facet. Intent remains the **Intent** facet. Source repositories remain **Source Context**. Environments remain **Environments**. Those must not be smuggled into Quality Context.

Quality Graph, Early Check, PR Quality, Journey, coverage metrics and traceability links remain DEFINE / TEST / ENGINEER facts. They may _cite_ bound objects later. They are not Quality Context members in this slice.

---

## 5. Closed kind catalogue (first slice)

`QualityContextRef.kind` is untyped today. First implementation must close it.

**In the first authorised bind slice:**

| `kind`                 | Binds                                | Pin when the SoR has one                                              | Notes                                                                                                      |
| ---------------------- | ------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `requirement`          | A requirement identity               | Content version id                                                    | Individual requirement. Do not explode relationships.                                                      |
| `requirement_baseline` | An `rbl_` aggregate                  | That baseline’s existing integrity identity                           | Preferred when a governed requirement set already exists. Does not copy members into Application Baseline. |
| `test_plan`            | A test plan                          | Plan revision if the SoR exposes one                                  | Aggregate. Prefer this over exploding every case.                                                          |
| `test_suite`           | A test suite                         | Suite revision if exposed                                             |                                                                                                            |
| `test_case`            | A test case                          | `TestCaseVersionId`                                                   | Allowed; not a licence to bind every step.                                                                 |
| `test_run`             | A recorded run / execution aggregate | Run identity is usually already historical                            | Activity, not definition.                                                                                  |
| `defect`               | A defect                             | None required beyond `objectId` unless the SoR later gains a revision | Issues SoR remains owner of state.                                                                         |
| `quality_risk`         | A quality risk                       | Same                                                                  |                                                                                                            |
| `evidence`             | An evidence item                     | Evidence version identity if the SoR has one                          | Never copy bytes. Association via existing `projectId` resolver.                                           |
| `quality_gate`         | A gate definition                    | Definition revision if exposed                                        | Gate SoR remains owner.                                                                                    |
| `gate_evaluation`      | A recorded evaluation                | Evaluation identity is historical                                     | Evaluation is a fact in the gate SoR, not a Ready-to-ship conclusion.                                      |

**Out of the first-slice catalogue:**

- Test steps, attachments, coverage metrics, traceability links
- Quality Graph nodes / edges
- Documentation items, Intent, source repos, environments
- Certification _records_ as Quality Context (certification remains human authority on Release; do not launder it through this facet)
- QXT runs, CI jobs, search hits, notifications
- “all requirements for this Application” as a synthetic kind

Prefer **aggregate refs** (`requirement_baseline`, `test_plan`) when those aggregates already express the set the authority boundary relied upon. Individual binds remain valid when no such aggregate exists. First implementation must **not** invent a bulk “bind everything currently listed under this heading” command.

Unknown `kind` → fail closed.

---

## 6. Reference and pin model

Analogue: Documentation Set members already store a `DocumentationPin` (locator + revision identity + optional integrity + `pinnedAt`). Quality Context needs a **smaller** pin. Documentation pins protect inspectable bytes. Quality Context pins protect **which identity was in view**. They must not grow into a second snapshot store.

Proposed shape (now implemented in QC-A):

```text
QualityContextRef
  kind: closed vocabulary (§5)
  objectId: stable SoR identity
  pin?:
    identity: source SoR version / revision / evaluation / integrity identity
    pinnedAt: when this Baseline version recorded the pin
```

Rules:

1. **`objectId` names the object. `pin.identity` names the revision in view.** Later SoR edits do not rewrite the pin. Reading current title/status/result always goes back to the SoR.
2. **If the SoR has no version identity, omit `pin.identity`.** Bind provenance (`recordedAt`, actor) still exists on the facet. Do not invent a content hash of title or body — that would be copying state.
3. **Requirement Baseline is the model to reuse, not to duplicate.** An `rbl_` already pins requirement content versions inside _its_ SoR. Binding `requirement_baseline` records that this Application Baseline version relied upon _that_ `rbl_` identity (plus its integrity identity). It does not copy the requirement snapshots into `quality_context.objects`.
4. **Unbind deletes the reference, not the SoR object.**
5. **Re-bind of the same `kind` + `objectId` replaces the pin** on the draft version (new `pinnedAt`, current source identity). It is not a history log inside the facet. Facet provenance records that a bind occurred.
6. **Do not store denormalised display fields** “for Overview convenience.” Overview may resolve live labels from the SoR when a later surface needs them. Until then, bound count without copied titles remains honest.

This is how the facet records _relied upon_ without becoming a Graph or a warehouse.

---

## 7. Authority, empty, and honesty

| Situation                                   | Facet state                            | Meaning                                                                                                       |
| ------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Default / never bound                       | `objects[]`, authority `missing`       | No governed Quality Context for this version. Not “no defects.”                                               |
| One or more explicit binds                  | `objects` non-empty, authority `known` | These identities were recorded as the context this version relies upon. Not accepted.                         |
| Last object unbound                         | `objects[]`, authority `missing`       | Same as never bound.                                                                                          |
| `known` or `provisional` with empty objects | **Forbidden** once bind exists         | Same class as Intent `known` with no statement.                                                               |
| `accepted`                                  | **Forbidden in this slice**            | Thin AB-07 only. `setFacetAuthority(..., accepted)` already fails `application_baseline.accepted.human_only`. |
| Coarse all-five `recordHumanAcceptance`     | Unchanged                              | Still too coarse. Must not be treated as “the bound set was reviewed.”                                        |

`provisional` remains a lawful AB-01 authority state. This slice must **not** use it as a completeness remainder (“some objects still missing”). First implementation: bind → `known`; unbind last → `missing`. A later human may still set `provisional` via existing `setFacetAuthority` only while `objects` is non-empty. That is not a score.

Existing dishonest path to close in QC-A: `PATCH .../facets` can mark `quality_context` `known` / `provisional` with `objects[]`. That must fail once bind is the payload path.

Overview copy already frozen:

- Empty: “No quality objects are bound to this Baseline.” / “Existing QEP records elsewhere are not inferred as Baseline Quality Context.”
- Non-empty: bound count only. “Unrelated requirements, tests or evidence elsewhere are not this facet.”

Do not change that into a live inventory, health strip, or Graph.

---

## 8. Association honesty

Bind is an Application-child command on an existing Baseline version, same family as Intent write.

| Check                | Rule                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tenant               | Object tenant must match. Fail closed.                                                                                                           |
| Application          | Object must belong to this Application by an **existing** association.                                                                           |
| Evidence             | Use the existing `projectId` → Application resolution. If it cannot be established, **refuse the bind**. Do not add `applicationId` to Evidence. |
| Requirement Baseline | Must already be this Application’s `rbl_`, not another Application’s.                                                                            |
| Cross-kind           | `kind` must match the object’s actual SoR. A defect id must not bind as `evidence`.                                                              |
| Missing object       | Unknown id → fail closed. Do not create a dangling “known” ref.                                                                                  |
| Permissions          | Same Baseline draft permission family as other facet writes. Inspect remains inspect.                                                            |

If a later SoR genuinely cannot express Application association, **STOP AND REPORT**. Do not invent a silent tenant-wide bind.

---

## 9. HTTP / service boundary

Remain on `qep-application-baseline`. Application-child routes, same pattern as Intent:

```text
GET    /api/v1/qep/applications/{applicationId}/baselines/{baselineVersionId}
         already returns facets.quality_context

POST   .../quality-context/objects          bind (kind, objectId; pin resolved from SoR)
DELETE .../quality-context/objects          unbind (kind, objectId)
```

No new service. No new ID prefix. Events: `quality_context.bound` / `quality_context.unbound` (or reuse `application_baseline.facet_recorded` with field `objects`). Not “quality changed.” Not Graph invalidation.

Customer UI, Overview redesign, Define/Test “pin this row,” and Release adapter: **out of this recon’s implementation inventory except as explicit non-goals.**

---

## 10. Finite implementation inventory

Owner authorises **one named slice at a time.** This file does not authorise thin AB-07.

### 10.1 This file

| Item                                   | Status                          |
| -------------------------------------- | ------------------------------- |
| Quality Context Binding domain / recon | **ACCEPTED · FROZEN**           |
| QC1–QC12                               | **ACCEPTED · FROZEN**           |
| Kind catalogue                         | **ACCEPTED · FROZEN** unchanged |
| Pin model                              | **ACCEPTED · FROZEN**           |
| Owner decisions §12                    | **ACCEPTED**                    |

### 10.2 Required later — separately authorised

| Order | Slice                   | Smallest boundary                                                                                                                                                                  | Depends on                                                                                                      | Must not include                                                     |
| ----- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **1** | **QC-A — bind API**     | Closed kinds; bind/unbind on draft version; resolve pin identity from the source SoR; association check; `missing`/`known` only; fail closed on empty `known`; no `accepted`       | This recon accepted; existing Baseline SoR; existing DEFINE/TEST/ISSUES/EVIDENCE/GATES SoRs                     | UI; accept; auto-harvest; Graph; copied state; AB-04; AB-06; Release |
| **2** | **Thin AB-07**          | Facet-scoped human accept of Quality Context (and Documentation). Binding must already exist so accept has a set to review. Constrained review surface. Mixed states remain honest | QC-A for Quality Context accept                                                                                 | Large AB-07 workflow; completeness wizard; reuse ceremony depth      |
| **3** | **AB-04** and **AB-06** | Independent of each other. Source identity/context; Production as operational safety                                                                                               | Thin AB-07 not a hard prerequisite for _their_ binds; they remain after QC-A in the frozen _programme_ sequence | New products; QXT/APZPEN reopen                                      |
| **4** | **QEP-UX-07**           | Strongest **scoped** conclusion supported by authority and evidence                                                                                                                | The chain above for stronger statements; frozen Release recon for the adapter boundary                          | Universal Ready / Not Ready                                          |

QC-A is **CLOSED · ACCEPTED · FROZEN**: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md). Pins belong **in QC-A**, not a later QC-B. Thin AB-07 recon: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do **not** implement AB-07-B from this freeze.

### 10.3 Valuable later — not QC-A

| Item                                    | Why later                                                                                                                    |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Customer bind/review UI                 | Thin AB-07 is the review/accept surface. QC-A is API-only, like AB-03-I-A.                                                   |
| Binding additional kinds                | Closed catalogue first. Expand only with a new Owner decision.                                                               |
| Bulk “bind this heading’s current list” | Looks like auto-harvest and completeness. Explicit aggregate refs (`requirement_baseline`, `test_plan`) are the honest bulk. |
| Resolving live labels on Overview       | Bound count is already honest. Display names can wait.                                                                       |
| Using bound refs in Constrained Release | QEP-UX-07, after the chain.                                                                                                  |

### 10.4 Out of the minimum chain (unchanged)

AB-03-R · AB-02.3-AI · AB-05 · AB-04-U source understanding · UX-09 · Wave 5 · QXT reopen.

### 10.5 Do not build

| Item                                                           | Why                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------ |
| Second Quality Graph                                           | ENGINEER change-impact already exists. This facet is not a graph.  |
| Copying QE rows into Baseline JSON                             | SoRs own truth.                                                    |
| Auto-bind from `projectId` filters                             | Composition ≠ authority.                                           |
| Inferring Quality Context from evidence/defect/coverage counts | Forbidden completeness.                                            |
| `applicationId` on Evidence from this slice                    | QEP-UX-06 freeze.                                                  |
| Quality Context condition classifier / score                   | Condition stays independent; this slice does not invent QC health. |
| Merging Requirement Baseline into Application Baseline         | Different objects. Reference only.                                 |
| Binding Documentation, Intent, Source, or Environments here    | Wrong facets.                                                      |
| Customer “Add to Baseline” on every QE table                   | Integration-layer UI.                                              |
| Authorising the whole chain from this freeze                   | Owner instruction.                                                 |

---

## 11. What this document deliberately did not do

- Did not authorise thin AB-07, AB-04, AB-06, or QEP-UX-07
- Did not start AB-03-R, AB-05, or AB-02.3-AI
- Did not reopen QEP-UX-01–06 or the frozen Release adapter
- Did not reopen QXT or Wave 5
- Did not treat remaining AB numbers as the roadmap
- Did not design a Quality Graph, warehouse, or live sync
- Did not add kinds for every testing-contracts identifier

Owner later accepted this domain and separately authorised QC-A. Implementation is recorded in [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md). This file remains the frozen domain. It does not authorise the next slice.

---

## 12. Owner decisions — ACCEPTED

| #      | Decision                                                                                                                                         | Position                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| **1**  | Accept this recon as the Quality Context binding domain                                                                                          | **ACCEPTED · FROZEN**                                           |
| **2**  | QC1–QC12                                                                                                                                         | **ACCEPTED · FROZEN**                                           |
| **3**  | Closed kind catalogue in §5 for QC-A                                                                                                             | **ACCEPTED** unchanged                                          |
| **4**  | Explicit bind only; no auto-harvest; no live-follow                                                                                              | **ACCEPTED**                                                    |
| **5**  | Pins in QC-A (identity pointer, not copied state); no QC-B pin slice                                                                             | **ACCEPTED**                                                    |
| **6**  | Prefer aggregate refs (`requirement_baseline`, `test_plan`) plus individuals; no explode-steps; no bulk-harvest command                          | **ACCEPTED**                                                    |
| **7**  | Binding ≠ acceptance; QC-A never sets `accepted`                                                                                                 | **ACCEPTED**                                                    |
| **8**  | Evidence association remains `projectId`; refuse bind if unresolved                                                                              | **ACCEPTED**                                                    |
| **9**  | QC-A is API-only; no customer bind UI; Overview bound-count copy stays                                                                           | **ACCEPTED**                                                    |
| **10** | After this freeze, the **only** implementation Owner may next authorise is **QC-A** — not thin AB-07, AB-04, AB-06, or Release in the same block | **ACCEPTED**. QC-A was separately authorised as IMPLEMENT ONLY. |
| **11** | Quality Graph remains ENGINEER; not a Quality Context source                                                                                     | **ACCEPTED**                                                    |
| **12** | Certification records stay out of the first-slice catalogue                                                                                      | **ACCEPTED**                                                    |

---

## 13. Judging standard

Quality Context binding is correctly designed when a later QC-A can answer:

**These are the governed QE identities (and, where they exist, the SoR revisions) this Baseline version relied upon.**

It has failed if the Baseline contains copied requirement text, live defect counts, a Graph of everything associated with the Application, inferred completeness, or an `accepted` facet that nobody reviewed.

---

## STOP

This reconciliation is **ACCEPTED · FROZEN**.

QC-A is **CLOSED · ACCEPTED · FROZEN**: [APZQEP-QC-A-IMPLEMENTATION-REPORT.md](./APZQEP-QC-A-IMPLEMENTATION-REPORT.md).

Thin AB-07 recon: [APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md](./APZQEP-THIN-AB-07-HUMAN-AUTHORITY-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. AB-07-A: [APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-07-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Successor: [APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md](./APZQEP-AB-04-AB-06-SOURCE-AND-ENVIRONMENT-CONTEXT-RECONCILIATION.md). AB-04-A: [APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-04-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-A: [APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-A-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. AB-06-B: [APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md](./APZQEP-AB-06-B-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Do **not** implement AB-07-B, AB-04-B, AB-05, AB-03-R, AB-02.3-AI, QXT, Wave 5, or QEP-UX-07 from this freeze.

```text
QEP CAPABILITY GAP AND SEQUENCING:
ACCEPTED · CLOSED · FROZEN

QUALITY CONTEXT BINDING DOMAIN:
ACCEPTED · FROZEN

QC-A:
CLOSED · ACCEPTED · FROZEN

THIN AB-07:
ACCEPTED · CLOSED · FROZEN

AB-07-A:
CLOSED · ACCEPTED · FROZEN
AB-04 / AB-06 RECON:
ACCEPTED · CLOSED · FROZEN
AB-04-A CLOSED · ACCEPTED · FROZEN
AB-06-A CLOSED · ACCEPTED · FROZEN
AB-06-B CLOSED · ACCEPTED · FROZEN
NOT AUTHORISED FROM THIS FILE

AB-04 / AB-06:
NOT AUTHORISED

QEP-UX-07 IMPLEMENTATION:
NOT AUTHORISED

AB-03-R / AB-02.3-AI / AB-05:
OUTSIDE THE MINIMUM CHAIN

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP
```
