# QEP-UX-06 remainder — Constrained Evidence Reconciliation

| Field                   | Value                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status                  | **ACCEPTED · CLOSED · FROZEN**                                                                                                                                                                                                                                                 |
| Date                    | 2026-08-24                                                                                                                                                                                                                                                                     |
| Mode                    | **FROZEN Constrained Evidence boundary.** Implementation is **CLOSED · ACCEPTED · FROZEN**.                                                                                                                                                                                    |
| Authority               | Owner decision 2026-08-24 — QEP-UX-06 Constrained Evidence Reconciliation **ACCEPTED · CLOSED · FROZEN**. Constrained Evidence implementation authorised separately as QEP-UX-06 remainder — implement only.                                                                   |
| Finishing programme     | [APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md](./APZQEP-REMAINING-UX-PROGRAMME-RECONCILIATION.md) — **ACCEPTED · CLOSED · FROZEN**. Five adapters. This file is adapter 4.                                                                                                  |
| Issues freeze           | [APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-05-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                      |
| Test freeze             | [APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-04-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                      |
| Define freeze           | [APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-03-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                      |
| Visual 01               | [APZQEP-VISUAL-01-OVERVIEW.md](./APZQEP-VISUAL-01-OVERVIEW.md) — **ACCEPTED · FROZEN**                                                                                                                                                                                         |
| QEP-UX-01               | [APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-01-IMPLEMENTATION-REPORT.md) — **ACCEPTED · FROZEN** IA. Evidence heading lands on the Evidence SoR (`qep-evidence`). There is **no** frozen multi-item Evidence secondary.                                        |
| QEP-UX-02               | [APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-02-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Overview already refuses to invent evidence-gap counts.                                                                                             |
| Original inventory      | [APZQEP-UX-IMPLEMENTATION-INVENTORY.md](./APZQEP-UX-IMPLEMENTATION-INVENTORY.md) — **ACCEPTED · LOCKED**. QEP-UX-06 heading is already absorbed. This file is the remaining work-surface adapter. Out of scope already locked: **new evidence engine; documentation library**. |
| Documentation authority | [APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md](./APZQEP-QEP-AB-02-DOCUMENTATION-AUTHORITY.md) — **ACCEPTED · FROZEN**. Two-plane rule: Platform Documents = machinery; Evidence = proof; QEP = meaning and human authority.                                                     |
| Live landing residue    | Evidence heading currently opens **Evidence Management workbench** at `/workspace/qep/evidence` (`HomeView` in `qep-evidence-views.tsx`). Breadcrumbs remain **QEP · Evidence**.                                                                                               |
| QXT                     | **CLOSED · ACCEPTED · FROZEN**                                                                                                                                                                                                                                                 |
| Wave 5                  | **NOT STARTED**                                                                                                                                                                                                                                                                |

This file answers the Owner instruction:

> Determine the Quality Engineering question Evidence should answer, the existing Evidence SoRs that should compose it, the distinction between evidence/proof, documentation and authority, what genuine evidence is associated with the selected Application, what is missing versus merely not associated, the finite customer adapter boundary, what remains specialist, and any backend dependency. **Do not implement.**

It applies the same product law as Define, Test and Issues:

**Evidence records remain the SoR. Evidence is the customer experience.** Constrained Evidence must not be a visual reskin of the Evidence Management workbench, a document library, or a generic upload centre.

This file does **not** authorise Constrained Release, UX-09, any AB slice, QXT, or Wave 5.

Owner accepted and froze this reconciliation on 2026-08-24. Frozen Owner refinement for implementation:

- Keep **proof**, **documentation** and **human authority** distinct. Do not collapse them into an “Evidence status”.
- **Evidence is proof. Documentation is Application knowledge. Authority is human acceptance.** None automatically implies either of the others.
- Absence of recorded proof is factual absence only. It must never imply that documentation is missing, that verification failed, that quality failed, that evidence is inadequate, that the Application is not ready, or that an evidence gap has been authoritatively established.
- Do not invent evidence-gap counts, proof-health scores, or completeness percentages. Overview already refuses fake evidence-gap counts; Constrained Evidence must not reintroduce them.
- Do **not** add Explorer · Collections · Capture as a new Evidence secondary navigation row.
- Use existing `projectId` association. If that cannot establish the Application relationship honestly, **stop and report**. Do not add `applicationId`.

**Successor:** Constrained Evidence implementation — [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md) — **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon: [APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md](./APZQEP-QEP-UX-07-CONSTRAINED-RELEASE-RECONCILIATION.md) — **AWAITING OWNER REVIEW**. Do not implement Release from this freeze.

---

```text
DO NOT START CONSTRAINED RELEASE
DO NOT START AB-03-R / AB-04–07 / AB-02.3-AI
DO NOT TOUCH QXT OR WAVE 5

REMAINING UX PROGRAMME RECONCILIATION:
ACCEPTED · CLOSED · FROZEN

QEP-UX-01:
CLOSED · ACCEPTED · FROZEN

QEP-UX-02:
CLOSED · ACCEPTED · FROZEN

QEP-UX-03 REMAINDER — CONSTRAINED DEFINE:
CLOSED · ACCEPTED · FROZEN

QEP-UX-04 REMAINDER — CONSTRAINED TEST:
CLOSED · ACCEPTED · FROZEN

QEP-UX-05 REMAINDER — CONSTRAINED ISSUES:
CLOSED · ACCEPTED · FROZEN

QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
ACCEPTED · CLOSED · FROZEN (reconciliation)
CLOSED · ACCEPTED · FROZEN (implementation)

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
RECONCILIATION COMPLETE · AWAITING OWNER REVIEW
IMPLEMENTATION NOT AUTHORISED

QEP-UX-09:
DEFERRED ENHANCEMENT

AB-03-R:
NOT STARTED

AB-04–07:
NOT STARTED

AB-02.3-AI:
DEFERRED

QXT:
CLOSED · ACCEPTED · FROZEN

WAVE 5:
NOT STARTED

STOP FOR OWNER REVIEW
```

---

## 1. Position in the frozen finishing programme

The frozen remaining customer-experience adapters are:

1. Constrained Define — **CLOSED · ACCEPTED · FROZEN**
2. Constrained Test — **CLOSED · ACCEPTED · FROZEN**
3. Constrained Issues — **CLOSED · ACCEPTED · FROZEN**
4. **Constrained Evidence** — this file
5. Constrained Release

QEP-UX-09 remains **DEFERRED ENHANCEMENT**. Backend gaps remain independent. Do not implement any of them merely because an Evidence surface encounters the gap.

This is the next lifecycle sentence after Issues: _what proof actually exists for this Application_. It is not a document-management programme, not an upload-centre programme, not a certification programme, and not a release-readiness programme.

The Owner judging standard that froze Define, Test and Issues carries forward:

> Does Overview → Define → Test → Issues → **Evidence** feel like one continuous APZQEP Quality Engineering experience, rather than an Evidence Management workbench, document library, or generic upload centre embedded inside the APZQEP shell?

The remaining UX programme already named the commercial job:

> Proof as the quality position’s backing.

That job is real. Constrained Evidence must still refuse to become “the place where files live”.

---

## 2. Customer question Constrained Evidence must answer

Define answers:

**What have we defined this Application to do, and how well is that definition connected to verification?**

Test answers:

**How are we verifying this Application, and what verification is actually in progress or recorded?**

Issues answers:

**What problems and quality risks are known for this Application, and what currently requires attention?**

Constrained Evidence must answer:

**What proof is recorded for this Application, and what is that recorded proof actually associated with?**

That is a Quality Engineering question. It is not “open Evidence Management”. It is not “browse documents”. It is not “upload files”.

The commercial product model already places Evidence, with Issues, under **Assure**. This reconciliation keeps that meaning and refuses three collapses that would destroy it:

| Role                       | Meaning                                                                                                        | Existing SoR / destination                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Recorded proof**         | Captured evidence items associated to the Application — real lifecycle status, classification, integrity flags | `qep-evidence` via `listEvidence({ projectId })` · `/workspace/qep/evidence` (landing body) and item detail |
| **Association**            | What that proof is actually linked to, when a relationship already exists                                      | `getEvidenceRelationships` · defect `evidenceRefs` as pointers into the proof SoR, not a second inventory   |
| **Integrity / provenance** | Whether recorded proof has been validated, sealed, versioned, or retained                                      | Specialist item routes: provenance, versions, integrity, retention, access                                  |
| **Collections / sets**     | Specialist grouping and sealing of already-captured proof                                                      | `/workspace/qep/evidence/collections` and set detail                                                        |

Keep those roles distinct. Do **not** collapse them into:

- evidence completeness %
- proof health / evidence score
- traffic light
- weighted Evidence status
- a synthetic “evidence gap”
- a document library
- a generic upload centre

Freeze the three-way distinction the Owner required:

- **Evidence** = proof that verification or assurance actually produced or captured.
- **Documentation** = application knowledge (UNDERSTAND / AB-02 / Platform Documents). A file that describes the Application is not proof that quality work happened.
- **Authority** = human acceptance (accepted Intent, accepted Baseline version). Neither documentation nor evidence automatically becomes authority. Quality Context must not be inferred from evidence records.

Do not subsequently collapse these into a synthetic “Evidence status”.

---

## 3. What already exists (do not rebuild)

### 3.1 Navigation — absorbed by QEP-UX-01

Frozen primary IA:

**Overview · Define · Test · Issues · Evidence · Release**

Evidence is already a first-class heading over the Evidence SoR. That heading work is **ABSORBED**. This file is the remaining work-surface adapter.

Frozen Evidence secondary in `compose-qep-sidebars.ts` is a **single leaf**:

```text
qep-sec-evidence → qep-evidence → /workspace/qep/evidence
SECTION_LANDING_ID["qep-sec-evidence"] = "qep-evidence"
```

Because that single leaf **is** the heading landing, the workbench currently **hides** the secondary band (same rule as any one-destination heading). There is no frozen Explorer · Collections · Capture row. Those destinations already exist as **module-internal** routes in `QEP_EVIDENCE_NAVIGATION`, not as customer secondary:

- `/workspace/qep/evidence/explorer`
- `/workspace/qep/evidence/collections`
- `/workspace/qep/evidence/new` (Capture)
- item detail, provenance, versions, relationships
- collection detail, set detail

Do **not** promote Explorer, Collections or Capture into a new frozen secondary row. That would add a navigation layer QEP-UX-01 did not freeze, and it would recreate the catalogue this adapter exists to replace.

### 3.2 Authoritative Evidence capabilities already implemented

| Capability                             | Client                                                                                          | Scope                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence inventory                     | `listEvidence` in `apps/web/lib/qep/qep-evidence-api.ts`                                        | **Not Application-native.** Params: `projectId`, workspaceId, status, classification, ownerId, legalHold, text, sort. Application scoping must use `application.resolver.isAssociated(projectId)`, the same class of filter Overview and Issues already use for defects, and that Application detail already uses for evidence counts. |
| Item detail                            | `getEvidence`                                                                                   | Lifecycle status, classification, sealed, legal hold, retention, hash/integrity fields                                                                                                                                                                                                                                                 |
| Relationships                          | `getEvidenceRelationships`                                                                      | Per-item `targetCapability` / `targetId` / `relationType`. What recorded proof is associated with — not a gap score.                                                                                                                                                                                                                   |
| Capture / lifecycle                    | `captureEvidence`, `performEvidenceAction`                                                      | Specialist. Constrained Evidence must open these, not rebuild them.                                                                                                                                                                                                                                                                    |
| Collections / sets                     | `createEvidenceCollection`, `getEvidenceCollection`, `sealEvidenceCollection`, `getEvidenceSet` | Specialist grouping and sealing. The HTTP client has **no** Application-scoped `listCollections`. Do not invent a collections inventory product on the landing.                                                                                                                                                                        |
| Provenance / versions / audit / access | specialist getters                                                                              | Must not be flattened onto the landing.                                                                                                                                                                                                                                                                                                |
| Application detail evidence count      | `qep-application-detail-view.tsx`                                                               | Already lists `listEvidence({ projectId })` per associated project. Same association pattern.                                                                                                                                                                                                                                          |
| Defect `evidenceRefs`                  | `qep-defects`                                                                                   | Recorded attachments on defects. Not an evidence product and not Constrained Evidence by itself. Issues already froze this: refs may be stated; they must not open an evidence inventory on Issues.                                                                                                                                    |
| Execution evidence references          | execution APIs (`listEvidenceReferences`)                                                       | Test / execution concern. May _link_ from recorded proof. Must not steal Test.                                                                                                                                                                                                                                                         |

`EvidenceDto` already carries: `id`, `projectId`, `status`, `sourceKind`, `classification`, `sealed`, `legalHold`, `retentionClass`, `title`, `verificationState`, integrity fields. Constrained Evidence may show those fields as information. It must not invent a new evidence SoR or add `applicationId` to evidence merely to make the landing prettier.

Statuses include captured, validated, classified, associated, in_review, approved, rejected, quarantined, sealed, retained, archived, disposed. Real status is information. Do not turn it into an evidence-completeness percentage or proof-health score.

### 3.3 What Overview already does — and must keep doing

QEP-UX-02 already:

- does **not** query evidence
- explicitly forbids fake **evidence-gap** counts
- omits missing signals rather than inventing them

Constrained Evidence may show genuine recorded proof for the selected Application. It must **not**:

- invent “missing evidence” KPIs
- harvest documentation condition from UNDERSTAND / AB-02
- steal uncovered-requirement attention from Define
- steal assigned-execution attention from Test
- steal defect-class attention from Issues
- fold Gates / `required_evidence_missing` / certification into Evidence (those are Release)

### 3.4 Residue that still makes Evidence feel like a module

The remaining UX programme already named the live regression:

> Evidence still presents as a **QEP Evidence** module. Breadcrumbs and chrome still say **QEP · Evidence**.

The live `HomeView` is the residue:

- title **Evidence**
- description **Evidence Management workbench — capture, validate, and govern quality evidence**
- three module cards: Inventory count (unscoped to Application), Explorer, Collections
- primary action **Open Explorer**

That is a specialist dashboard. It is the same class of residue Define, Test and Issues removed: the heading opens a module, not the next Quality Engineering sentence.

Working screens behind explorer, capture, collections, provenance, integrity, retention and access may remain specialist libraries. That is acceptable for specialist destinations. It is **not** acceptable as the Evidence landing.

Do not solve this by renaming “Evidence Management workbench” to “Evidence” in place. That would be the reskin the Owner forbade.

Do not solve this by making Capture the landing identity. Capture currently exists as a specialist form (`projectId` + `contentBase64`). That is machinery for recording proof. It must not become a generic upload centre as the customer product.

---

## 4. Proof, documentation and authority — freeze and do not undo

AB-02 already froze the two-plane rule:

> The repository has a **document plane** (Platform Documents) and a **proof plane** (Evidence). It does not have Application **documentation authority** as a file existing. No second DMS should be built to close that gap.

Constrained Evidence must not undo that distinction.

| Plane             | What it is                                                                                | What it is not                                                                   | Where it lives                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Documentation** | Application knowledge: governed ingest, observations, assessment, documentation condition | Proof that verification happened. Human authority. An Evidence item.             | UNDERSTAND / AB-02 / Platform Documents / Overview Documentation facet / later documentation review UI |
| **Evidence**      | Proof artefacts with identity, integrity, provenance, lifecycle                           | Application knowledge. A document library. Human authority. Quality Context.     | `qep-evidence` / Constrained Evidence / specialist explorer, collections, capture                      |
| **Authority**     | Human acceptance of Intent and Baseline version                                           | A count of documents. A count of evidence items. AI output. A sealed collection. | AB-03-I / AB-01 / later AB-07                                                                          |

Therefore Constrained Evidence must **never**:

- list documentation items, Platform Documents, or Baseline Documentation facet contents as proof
- treat captured evidence as accepted documentation
- infer Quality Context from evidence counts, statuses, seals, or collections
- treat sealed / approved evidence as certification or release authority
- send captured bytes into a third blob store, or treat Evidence storage as the documentation store (AB-02: when bytes are captured as _documentation_, they go to Platform Documents, never Evidence)

Capture of **proof** remains on the Evidence SoR. Capture of **documentation** remains on the documentation plane. The landing must not blur those into one upload tray.

---

## 5. What genuine evidence is associated with the selected Application

Associated, for this adapter, means:

**an evidence item whose `projectId` is associated to the selected Application**, using the same `application.resolver.isAssociated(projectId)` rule Issues uses for defects and Application detail already uses for evidence counts.

That is the honest existing association. Evidence is not Application-native (`EvidenceDto.projectId` is required; there is no `applicationId`).

Where authoritative data exists, the landing may expose:

- selected Application context
- recorded proof belonging to the Application (via existing project association), with real evidence status / classification / sealed or legal-hold flags as information
- existing relationships on those items, when retrieved without rebuilding explorer — _what this recorded proof is associated with_
- genuine actions into existing explorer, item detail, collections and capture work

Do not flatten explorer filters, capture forms, collection sealing, provenance timelines, retention, or access-grant internals onto the Evidence landing. That would recreate the module dashboard this adapter exists to replace.

Defect `evidenceRefs` and execution evidence references may be mentioned only as already-recorded pointers into the proof SoR. They are not a second inventory, not Constrained Issues, and not Constrained Test.

### 5.1 Missing versus merely not associated

Be explicit. Do not convert absence into failed quality unless an existing authoritative rule establishes failure. Gate condition `required_evidence_missing` is a **Release** concern, not an Evidence landing KPI.

| Condition                                     | Meaning                                                               | Copy discipline                                                                                                                                                                                                                                                 |
| --------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No Application                                | Evidence has no Application to associate proof to                     | **Choose an Application to see recorded proof.** Evidence does not invent proof when no Application is selected. The truthful empty state is accepted behaviour, as it was for Test and Issues.                                                                 |
| No associated evidence                        | `listEvidence({ projectId })` for associated projects returns none    | **No proof is currently recorded for this Application.** Factual absence only. Not failed quality. Not “documentation is missing”. Not “the Application has no quality problems”. Not “the quality position is unproven” as a score. Not an evidence-gap count. |
| Unassociated evidence                         | Items whose `projectId` is not associated to the selected Application | Out of this Application’s Evidence view. Do not invent Application ownership. Do not show tenant-wide inventory as if it belonged here. The current `HomeView` inventory total is exactly this error.                                                           |
| Documentation exists, evidence does not       | Knowledge without proof                                               | Documentation remains on the documentation plane. Do not harvest it into Evidence to look busier. Do not say the Application is undocumented.                                                                                                                   |
| Evidence exists, documentation does not       | Proof without application knowledge                                   | Do not treat recorded proof as documentation authority or as an accepted Baseline.                                                                                                                                                                              |
| Evidence exists, Intent/Baseline not accepted | Proof without human authority                                         | Do not treat recorded proof as Quality Context or as an overall quality position.                                                                                                                                                                               |
| No collections / unused explorer              | Specialist grouping unused                                            | Unused collections are not a failure. Do not invent a collections completeness measure.                                                                                                                                                                         |
| Relationships absent on an item               | Recorded proof is not yet linked to another capability                | Factual. Not a missing-evidence KPI.                                                                                                                                                                                                                            |

Absence of cases/executions is Test information. Absence of coverage is Define information. Absence of defects/risks is Issues information. Absence of gates/certification is Release information. Evidence must not harvest those absences.

---

## 6. Finite composition Constrained Evidence should use

Preserve the frozen primary IA. Preserve the current Evidence heading as a **one-destination heading**. Do **not** add secondary items.

### 6.1 Heading landing — recommended finite IA composition

Recommend the **Test-class** pattern, not the Define/Issues-class pattern:

| Surface  | Frozen secondary includes heading landing?          | What Constrained * did / should do                                                                                                                                                       |
| -------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Define   | No. Heading was not already a frozen secondary item | Added `/workspace/qep/define`; hid heading-landing leaf; secondary stayed **Requirements · Traceability · Coverage**                                                                     |
| Test     | Yes. Overview **is** the frozen Test landing leaf   | Replaced `/workspace/qep/test` body; did **not** hide Test Overview                                                                                                                      |
| Issues   | No. Heading previously landed **on Defects**        | Added `/workspace/qep/issues`; hid heading-landing leaf; secondary stayed **Defects · Quality Risk**                                                                                     |
| Evidence | The only frozen leaf **is** the heading landing     | **Recommend:** replace the `/workspace/qep/evidence` **home body**; keep explorer / collections / capture as specialist URLs opened from the landing; do **not** add a new secondary row |

This is the Test-class case with one important difference: Test kept a visible Overview child because UX-01 froze that row. Evidence has no such frozen secondary row. Replacing `HomeView` at the existing home route is the finite move.

**Rejected alternatives:**

| Alternative                                                                    | Why reject                                                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Keep `HomeView` and only change the title/copy                                 | Module reskin. Still an Evidence Management dashboard.                 |
| Define-parallel hidden heading-landing plus visible **Explorer · Collections** | Adds a navigation layer UX-01 did not freeze. Recreates the catalogue. |
| Make Capture the landing                                                       | Turns Evidence into a generic upload centre.                           |
| Fold documentation / Platform Documents into the landing                       | Undoes proof ≠ documentation.                                          |
| Fold Gates / certification into the landing                                    | Constrained Release.                                                   |
| Keep the unscoped Inventory total                                              | Treats unassociated tenant evidence as this Application’s proof.       |

If a later Owner visual wants a hidden heading-landing plus visible Explorer/Collections secondary, that is a **separate nav exception**, not this recon’s default.

### 6.2 Landing body

Where authoritative data exists, expose:

- selected Application context
- recorded proof associated to the Application
- what that recorded proof is actually associated with, when relationships already exist
- genuine actions into existing explorer, item detail, collections and capture

Light landing vocabulary only. Do not rewrite specialist explorer, capture, collections, provenance, integrity, retention or access internals.

### 6.3 Scores and SoR fields that must not become theatre

Evidence includes status, classification, sealed, legal hold and retention. Those are SoR fields. Constrained Evidence must **not** turn them into landing KPIs:

- no evidence-gap count or “required evidence missing” board (Release / gates)
- no proof health / evidence score
- no completeness or coverage-of-proof percentage
- no traffic lights
- no weighted Evidence status
- no “quality passed because evidence exists”

Real counts and real statuses are allowed. Aggregated “how complete is the proof” is not.

---

## 7. What remains specialist — must not be rebuilt

| Specialist capability                                            | Why it stays specialist                                                                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Explorer                                                         | Inventory browsing, status filters, search. The landing is not a second explorer.                                  |
| Capture / lifecycle actions                                      | Recording and governing proof. Must not become the product identity or a generic upload centre.                    |
| Collections / sets / sealing                                     | Grouping already-captured proof. Not a library product. No Application-scoped list API in the current HTTP client. |
| Provenance, versions, audit                                      | Integrity history. Link, do not flatten.                                                                           |
| Integrity / retention / legal hold / access grants               | Governance of recorded proof. Specialist item panels.                                                              |
| Defect board `evidenceRefs` UX                                   | Issues / Defects. Frozen.                                                                                          |
| Execution evidence-reference UX                                  | Test / executions. Frozen.                                                                                         |
| Platform Documents / documentation ingest / documentation review | Documentation plane. UNDERSTAND / AB-02.                                                                           |
| Gates, readiness, certification, `required_evidence_missing`     | Constrained Release.                                                                                               |
| QXT provider-native evidence refs                                | Machinery. Never a customer Evidence leaf.                                                                         |

---

## 8. What remains missing — keep visible, do not solve

These are independent of Constrained Evidence. If implementation would need one of them to be honest, **stop and report the dependency**. Do not grow a backend programme from this adapter.

| Gap                                                        | Why Evidence must not grow it                                                                                                                                                           |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native `applicationId` on evidence                         | Application detail and Issues already scope via project association. Do not add a new evidence SoR. If association is insufficient for an honest Application view, **stop and report**. |
| Application-scoped `listCollections`                       | The current HTTP client has no list. Do not invent a collections inventory. Open the specialist Collections destination.                                                                |
| Inferring Quality Context from evidence                    | Frozen Baseline law. Evidence counts are not Quality Context.                                                                                                                           |
| Evidence-gap completeness                                  | Overview already refuses this. Gate `required_evidence_missing` is Release.                                                                                                             |
| Documentation library / Platform Documents on this heading | Proof ≠ documentation. Bytes captured as documentation go to Platform Documents, never Evidence.                                                                                        |
| Treating sealed evidence as certification                  | Human certification is Release. AI cannot certify.                                                                                                                                      |
| Inferring risks from missing evidence                      | Issues already froze: risks are recorded explicitly.                                                                                                                                    |
| Environment safety / **AB-06**                             | Classification ≠ permission.                                                                                                                                                            |
| Source Context / **AB-04**                                 | Linked SCM ≠ understood source.                                                                                                                                                         |
| **AB-07**                                                  | Baseline review is not Evidence.                                                                                                                                                        |
| **AB-03-R**                                                | Reconstruction is not Evidence.                                                                                                                                                         |
| **AB-02.3-AI**                                             | Do not generate proof from documentation.                                                                                                                                               |
| Explorer / capture / collections / provenance redesign     | Specialist capability already exists. Deep UX is not this adapter.                                                                                                                      |
| QXT                                                        | Machinery. Never an Evidence leaf or customer surface.                                                                                                                                  |

**Backend dependency for a thin Visual 01 adapter: none**, provided implementation uses the existing project-association pattern. That matches the remaining UX programme finding. A later desire for Application-native evidence ownership is a separate backend slice and is **not** authorised here.

---

## 9. Finite implementation boundary

This section is the frozen boundary for the authorised QEP-UX-06 remainder — implement only. See [APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md](./APZQEP-QEP-UX-06-IMPLEMENTATION-REPORT.md).

**IN**

- Replace the `/workspace/qep/evidence` home body with a Constrained Evidence work surface (Test-class; do not add secondary items)
- Compose existing evidence items associated to the selected Application via project association
- Show existing relationships on those items as association information, not as gap scores
- Honest empty/missing/unassociated states, including the truthful no-Application state
- Genuine actions into existing explorer, item detail, collections and capture URLs
- Light landing vocabulary only — do not rewrite specialist explorer, capture, collections, provenance, integrity, retention or access internals
- Preserve permissions / AuthZ
- Desktop / tablet / mobile composition
- QEP-UX-01 / UX-02 / UX-03 / UX-04 / UX-05 regression

**OUT**

- Reskin of Evidence Management as the Evidence product
- Document library / generic upload centre as the landing identity
- Adding Explorer · Collections · Capture as frozen secondary navigation
- Evidence-gap %, proof health, traffic lights, weighted status, completeness, progress KPIs
- Harvesting documentation, Platform Documents, or Baseline Documentation into Evidence
- Inferring Quality Context, certification, or release authority from evidence
- Folding Gates / readiness / certification into Evidence
- Stealing defect attention from Issues or execution attachments from Test
- Redesign of explorer, capture, collections, provenance, retention or access internals
- New evidence SoR / native Application ownership unless Owner later authorises a separate backend slice after a reported gap
- Starting Constrained Release
- Any AB slice
- QXT UI
- Wave 5

---

## 10. What this reconciliation deliberately did not do

- Did not start Constrained Release
- Did not reopen QEP-UX-01, UX-02, UX-03, UX-04, or UX-05
- Did not reopen QXT or start Wave 5
- Did not treat Evidence Management, documentation, or upload as the Evidence product
- Did not fold Gates, certification, defects, or executions into Evidence
- Did not hide Quality Context, source understanding, environment safety, or Baseline review
- Did not undo the frozen distinction that **Evidence is proof, Documentation is application knowledge, and neither automatically establishes human authority**

---

## STOP

This reconciliation is **ACCEPTED · CLOSED · FROZEN**. Do not reopen it as an Evidence Management redesign. Implementation is **CLOSED · ACCEPTED · FROZEN**. Constrained Release recon is a separate document. Do not implement Release from this file.

```text
QEP-UX-06 REMAINDER — CONSTRAINED EVIDENCE:
ACCEPTED · CLOSED · FROZEN (reconciliation)
CLOSED · ACCEPTED · FROZEN (implementation)

QEP-UX-07 REMAINDER — CONSTRAINED RELEASE:
RECONCILIATION COMPLETE · AWAITING OWNER REVIEW
IMPLEMENTATION NOT AUTHORISED

AB-03-R / AB-04–07 / AB-02.3-AI / QXT / WAVE 5:
UNTOUCHED

STOP FOR OWNER REVIEW
```
