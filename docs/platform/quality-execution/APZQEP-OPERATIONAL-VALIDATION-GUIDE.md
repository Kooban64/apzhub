# APZQEP Operational Validation Guide

> **Status:** Operational Learning · 2026-08-21  
> **Audience:** QA testers, QA leads, release owners  
> **How you work:** in the **browser**. Follow the clicks below. Do not wait for engineering to walk you through it.  
> **Accounts:** [APZQEP-OPERATIONAL-VALIDATION-TESTER-ACCOUNTS.md](./APZQEP-OPERATIONAL-VALIDATION-TESTER-ACCOUNTS.md)  
> **Feedback form:** copy [APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md](./APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md) for every meaningful problem.

This is the tester pack for the Operational Validation exercise. It maps every numbered step to the live APZQEP workbench so the team can run Scenario A and Scenario B end to end without asking where to click.

This is **not** a new programme. APZQEP v1 is closed. You are validating whether the product supports real Quality Engineering work.

---

## 0. How to start (browser)

1. Open the APZHUB landing page (local default: `http://127.0.0.1:3300`).
2. Click **Sign in**.
3. Sign in as **QA Tester**:
   - Email: `qa.tester@demo-org.local`
   - Password: `DemoPassword123!`
4. Wait until the workspace shell loads (Activity Bar on the left).
5. In the Activity Bar, click **APZQEP** / **Quality**.
6. Wait until **Opening your workbench…** disappears.
7. Confirm the sidebar shows **Applications** under **Portfolio**.
8. For every later screen, use the **application selector** at the top of the QEP workbench and choose the Application you are working on. If you cannot tell which Application and Environment you are on, record that as usability friction.

**Certification roles (section 15 / 25 only):**

| Person        | Email                          | In Certification, choose |
| ------------- | ------------------------------ | ------------------------ |
| QA Lead       | `qa.lead@demo-org.local`       | Quality Certifier        |
| Release Owner | `release.owner@demo-org.local` | Quality Co-Approver      |

Sign out and sign in again when you change person. Do not share one session for dual authority.

---

## 1. Purpose

APZQEP has entered Operational Learning.

The purpose of this exercise is to validate APZQEP through normal Quality Assurance work on real projects rather than through artificial product demonstrations.

Testing will be conducted using two scenarios:

- **Scenario A — Existing Project.** A project/application that is already under development and already has requirements, functionality, code and possibly existing test material.
- **Scenario B — New Project.** A new application or substantial new project that begins its quality journey in APZQEP from the outset.

The objective is different in each case.

- For an existing project, determine how effectively APZQEP can adopt, understand and manage an existing quality position.
- For a new project, determine whether APZQEP can become the normal end-to-end QA workspace from the beginning of the project.

This is not simply a test of whether individual buttons or screens work.

We are validating whether APZQEP makes the entire Quality Engineering journey easier, clearer, more controlled and more auditable.

---

## Where to click (screen map)

All of these are in the APZQEP sidebar after you open Quality.

| Guide step | Sidebar section            | Sidebar item                         | What you do there                                                                                                              |
| ---------- | -------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| 3 / 17     | Portfolio                  | **Applications**                     | Register or open the Application. Tabs: Overview, Repositories, Environments, Execution Targets, Integrations, People & Access |
| 4 / 18     | Define                     | **Requirements**                     | Requirement → User Stories → Acceptance Criteria                                                                               |
| 5 / 19     | Test                       | **Test Cases**                       | Design cases, link Acceptance Criteria on the **Links** tab                                                                    |
| 5          | Assure                     | **Traceability** and **Coverage**    | See linked / unlinked verification. Coverage may show calculated percentages — **do not treat those as a quality score**       |
| 6 / 19     | Test                       | **Test Suites**                      | Group reusable Test Cases                                                                                                      |
| 7 / 20     | Test                       | **Test Plans**                       | Plan, suites, **Execution Strategy**, then start execution                                                                     |
| 8 / 21     | Test                       | **Executions**                       | Inspect runs. Manual recording also under Verify → **Manual Execution**                                                        |
| 8 / 21     | Verify                     | **Automation**                       | Automated verification when that capability is genuinely in the Plan                                                           |
| 9 / 22     | Assure                     | **Evidence** and **Defects**         | Inspect evidence; defects also created from a failed execution                                                                 |
| 10 / 22    | Test                       | **Executions**                       | Failed result → Defect tab → **Create retest**                                                                                 |
| 11 / 21    | Verify                     | **Exploratory Sessions**             | Charter → Explore → Observe → Capture                                                                                          |
| 12 / 21    | Verify                     | **UI / UX Plans**                    | Structured experience verification                                                                                             |
| 13 / 24    | Assure                     | **Quality Risk**                     | Human-created risks only. A failed test is not automatically a risk                                                            |
| 14 / 24    | Assure + Release Assurance | **Quality Gates** then **Readiness** | Gates evaluate. Readiness shows Current Readiness Posture — not a percentage score                                             |
| 15 / 25    | Release Assurance          | **Certification**                    | Human decision: GO / CONDITIONAL GO / NO-GO / DEFER                                                                            |
| 23         | Insights                   | **AI Quality Companion**             | Ask for proposals. Review them. Do not accept them blindly                                                                     |

If a sidebar item is missing, that is a **product defect** or **missing operational capability**. Record it. Do not stop the rest of the scenario unless you cannot continue.

---

# SCENARIO A — EXISTING PROJECT

## 2. Objective

Select one real application that is already in development or operation.

The QA team must bring the application into APZQEP and establish its current quality position without artificially recreating the project's history.

Do not manufacture historical information merely to make APZQEP look complete.

Where information does not exist, record the gap honestly.

## 3. Establish the Application

**Go to:** Portfolio → **Applications**

1. Click **+ Register Application**.
2. Fill **Application name**, **Application key**, optional description.
3. Set Status to **Active** if this application is already in use; use **Setup** only if it is still being stood up.
4. Click **Register Application**.
5. Click the row, then **Open Application**.
6. Open tab **Environments**.
   - Name (example: `QA`)
   - Base URL of the real environment
   - Type (Development / Test / QA / Staging / Production / Custom)
   - Click **+ Environment**
7. Open tab **Execution Targets** if you will run automation. Add only a target you actually have (for example a managed runner). Do not invent runners.
8. Open **Repositories**, **Integrations**, and **People & Access** only where authorised and where the information is real.
9. Confirm a tester can see **which Application** (header selector) and **which Environment** they are working against.

Record anything confusing or unnecessarily difficult.

## 4. Establish Existing Requirements

**Go to:** Define → **Requirements**  
Select the Application in the header selector.

Bring the project's genuine requirements into the quality process.

1. Click create / **Create requirement**.
2. Enter the real Key, Title, Description. Do not rewrite good existing requirements simply for APZQEP.
3. Open the requirement.
4. Tab **User Stories** → add the real stories.
5. Tab **Acceptance Criteria** → add the real criteria.

Review: Requirements → User Stories → Acceptance Criteria.

Where the existing project has incomplete requirements, missing Acceptance Criteria or unclear behaviour, **leave them incomplete** and record those as genuine quality gaps.

The tester should be able to answer:

> What is this application supposed to do, and what proves that requirement has been verified?

If you cannot answer that from APZQEP, that is the finding.

## 5. Establish Existing Test Coverage

**Go to:** Test → **Test Cases**  
Then check: Assure → **Traceability** and Assure → **Coverage**

1. Create or open a Test Case that already exists in the project.
2. On the designer, add **Steps** (action and expected result). Do not create cases with empty expected results merely to fill the library.
3. Save.
4. Open tab **Links**. Select an Acceptance Criterion and click **+ Add Link**.
5. Repeat only for genuine cases.

Where appropriate, map existing Test Cases to Acceptance Criteria.

Do not create meaningless Test Cases simply to achieve apparent coverage.

Identify honestly, in your notes:

- Acceptance Criteria with Test Cases
- Acceptance Criteria without Test Cases
- Duplicate or obsolete Test Cases
- Test Cases with unclear expected results
- Functionality that is currently tested informally

If Coverage shows a percentage, **do not treat it as a quality score**. Use it only as a derived view of what is linked. Section 14 is answered from Readiness, Gates, Defects, Risks and Evidence — not from a percentage.

## 6. Build Test Suites

**Go to:** Test → **Test Suites**

1. Enter a suite name that is a real verification group (Authentication, Payments, Regression, or another application-appropriate grouping).
2. Add the suite.
3. Open the suite.
4. Select a Test Case and click **Add**.

Suites should represent meaningful reusable verification groups rather than arbitrary collections created for the exercise.

## 7. Create a Real Test Plan

**Go to:** Test → **Test Plans**

1. Enter Plan title and objective for an **actual** test cycle.
2. Add the plan and open it.
3. Add the suite(s) you will really run.
4. Open tab **Execution Strategy**.
5. Add only the strategy groups that QA would genuinely run before accepting the application/change.

Available capabilities in the Plan (select only what applies):

| Capability in the dropdown | Use when                                                |
| -------------------------- | ------------------------------------------------------- |
| Browser Automation         | You will run browser automation against the environment |
| API Verification           | You will verify APIs                                    |
| Accessibility              | You will run accessibility verification                 |
| Unit / Component           | Unit/component verification is in this cycle            |
| SAST / DAST / SCA          | Those security verifications are in this cycle          |
| Performance                | Performance verification is in this cycle               |
| Manual Verification        | Testers will record results in APZQEP                   |

For each group: name, capability, surface (Web / API / Repository / Manual), and the **Environment** you added in section 3. Click **Add strategy group**.

Do not select every capability merely to exercise the system.

If you are including browser automation, it must be a real strategy for this cycle — not a demonstration.

## 8. Execute the Plan

**Go to:** the Plan → tab **Executions** → **Start execution**  
Then: Test → **Executions** (or Verify → **Manual Execution** / **Automation**)

1. Start the execution from the Plan.
2. Open the execution from **Executions**.
3. For **manual** work: record the actual result, set the step outcome (including **Failed** when it failed), **Attach evidence**, complete the execution.
4. For **automated** work: start/inspect through **Automation** or the execution that the Plan created. Wait for a result. Then **read the result**.

Testers must inspect the results rather than merely confirming that execution occurred.

Remember:

> Execution completed does not mean the test passed.

For every significant failure, you must be able to understand:

what was tested → what failed → why it failed → what evidence exists.

If you cannot follow that chain in the product, record it (usually usability friction or missing operational capability).

## 9. Evidence and Defects

**From the failed execution**, and also: Assure → **Evidence** / **Defects**

1. Attach genuine evidence (URI/reference, screenshot store, or the product's evidence capture).
2. Create a Defect only where a genuine defect exists.
   - Title
   - Tick **I confirm creating this defect**
   - **Create defect**
3. Open Assure → **Defects** and Assure → **Evidence** and confirm you can find the same items without already knowing the execution id.

Do not create Defects merely because an Observation exists.

Test the natural workflow:

Failed verification → Evidence → Defect → Correction → Retest

The original failure must remain historically visible after correction.

## 10. Retest

When the defect is ready for retest:

1. Open the **original** execution (Test → **Executions**).
2. Confirm the original result still shows the failure.
3. Open the Defect relationship on that result.
4. Click **Create retest**.
5. Confirm:
   - The original Execution remains unchanged.
   - The original failure remains visible.
   - The Defect remains linked.
   - The Retest is a **new** Execution.
   - The new outcome can be understood independently.

If **Create retest** errors or overwrites the original run, that is a product defect. Stop and report it with screenshot.

## 11. Exploratory Testing

**Go to:** Verify → **Exploratory Sessions**

1. Click **+ New Session**.
2. Name and mission/charter must be meaningful (not “test exploratory”).
3. Create, open, **Start**.
4. Capture at least one honest Observation (title + body).
5. Complete the session.

Use the session to: Explore → Observe → Capture → Learn.

Do not automatically turn every Observation into a Defect.

Where an Observation reveals a genuine issue, follow the Issue/Defect process.

## 12. UI/UX Verification

**Go to:** Verify → **UI / UX Plans**

Where applicable:

1. Click **+ New UI / UX Plan**.
2. Name and mission for structured experience verification (not a copy of a functional Test Case).
3. Use appropriate experience contexts: Desktop, Tablet, Mobile, relevant viewports, relevant accessibility considerations.
4. Record criterion results, observations and evidence.

The purpose is to determine whether APZQEP supports structured experience verification without confusing it with scripted functional testing.

If the Plan cannot hold criterion results or evidence, record that as missing operational capability.

## 13. Quality Risk

**Go to:** Assure → **Quality Risk**

Review the accumulated quality information.

1. Click **+ Create Risk** only where genuine risk exists.
2. Title and save.

A failed test does not automatically become a Risk.

The tester/QA lead should determine whether the available facts expose meaningful quality risk to the Application.

The screen itself says signals are not automatically risks. If the product auto-creates risks from failures, record that — it contradicts this rule.

## 14. Quality Gates and Readiness

**Go to:** Assure → **Quality Gates**, then Release Assurance → **Readiness**

1. Create a gate that is real for this cycle (example: no unresolved blocking risks). **Save definition**.
2. Select the Environment and the change/version identifier you are actually evaluating.
3. Click **Evaluate**.
4. Open **Readiness**.
5. Read **Current Readiness Posture**. It is a posture label, not a percentage. Do not attempt to produce or infer a percentage quality score.

The team should be able to understand, from APZQEP:

- What has been verified?
- What remains unverified?
- What has failed?
- Which Defects remain?
- Which Risks remain?
- Which Gates passed or failed?
- What Evidence supports the position?

If you have to leave APZQEP (spreadsheet, chat, memory) to answer those, record that.

## 15. Certification Exercise

**Go to:** Release Assurance → **Certification**

For a suitable real change/version:

1. Select Environment.
2. Enter the change/version identifier.
3. Start the certification evaluation.
4. Review the quality information on that screen (do not ignore failures to finish the exercise).
5. Sign in as **QA Lead**. Choose outcome. Authority: **Quality Certifier**. Enter rationale. **Record Decision**.
6. For GO or CONDITIONAL GO, sign in as **Release Owner**. Authority: **Quality Co-Approver**. Record the co-approval. Dual authority is required for those two outcomes.
7. Allowed outcomes:

| Button             | Meaning                                                                               |
| ------------------ | ------------------------------------------------------------------------------------- |
| **GO**             | Proceed. Dual authority required. Do not choose this merely to complete the exercise. |
| **CONDITIONAL GO** | Proceed only with a valid authorised exception. Dual authority required.              |
| **NO-GO**          | Do not proceed. Distinct from Defer.                                                  |
| **DEFER**          | Postpone the decision. Distinct from No-Go.                                           |

The Certification decision must reflect the actual quality position.

---

# SCENARIO B — NEW PROJECT

Use a **different Application** from Scenario A. Same screens. Different intent: quality work starts here, it is not an import of history.

## 16. Objective

Select a genuine new project/application or substantial new initiative.

For this scenario, APZQEP should be used from the beginning, rather than adopting an existing quality position.

The objective is to determine whether APZQEP naturally supports Quality Engineering as the application evolves.

## 17. Begin with the Application

Repeat section 3 for the new Application.

From this point forward, quality work for the selected project should be performed through APZQEP wherever the product provides that capability.

Avoid maintaining duplicate QA spreadsheets or separate informal test registers merely out of habit.

If the team genuinely needs an external tool because APZQEP cannot perform something required, record that as **missing operational capability** (type C). That is valuable information.

## 18. Requirements Before Testing

As project requirements become available, establish:

Requirement → User Story → Acceptance Criteria

Same clicks as section 4.

Quality Engineering should begin before development is complete.

Testers should review Acceptance Criteria for:

- clarity
- ambiguity
- testability
- missing behaviour
- edge cases

The purpose is to identify quality problems before they become software defects.

If APZQEP has no place to record an AC review finding that is not yet a Defect, record that (type C) and keep the finding in the feedback form — do not invent a fake Defect.

## 19. Design Verification Early

Same clicks as sections 5 and 6.

Develop Test Cases against Acceptance Criteria as functionality is defined.

Create reusable Test Suites.

Do not wait until development is finished before thinking about testing.

The desired lifecycle is:

Requirement defined → Acceptance Criteria established → verification designed → functionality developed → verification executed.

## 20. Build the Test Plan

Same clicks as section 7, before the application/change is considered ready for release.

APZQEP should become the point where the team can understand:

> What verification are we intending to perform before this change can be accepted?

## 21. Execute Continuously

Same clicks as sections 8, 11 and 12.

As functionality becomes testable, execute the relevant verification.

Do not wait for one enormous final testing exercise.

Use the appropriate combination of:

automated verification + manual testing + exploratory testing + UI/UX verification + security verification.

Allow the quality picture to develop as the project develops.

## 22. Defects and Retesting

Same clicks as sections 9 and 10.

Execution / Observation → Evidence → Defect → correction → Retest → new result

Do not overwrite previous results.

We want APZQEP to provide the historical story of the application's quality development.

## 23. Use AI Where It Actually Helps

**Go to:** Insights → **AI Quality Companion**  
Select the Application.

1. Ask a real question, for example: “Are there acceptance criteria without linked test cases?”
2. Read the answer as a **proposal**.
3. Accept or reject in your own work. Do not paste AI-generated Test Cases into the library without review.

Examples of legitimate use:

- identifying potential coverage gaps
- proposing Test Cases
- analysing quality information
- understanding traceability gaps

If AI suggestions are consistently useful, record that.

If they are noisy, irrelevant or create additional work, record that too.

## 24. Progress Toward Certification

Use Traceability, Coverage (not as a score), Executions, Defects, Quality Risk, Quality Gates, and **Readiness**.

As the project approaches a releasable state, APZQEP should increasingly answer:

- Are the Requirements covered?
- Have the important Test Cases executed?
- What failed?
- What remains untested?
- What Defects remain?
- What Risks remain?
- What do the Quality Gates say?
- What Evidence supports the position?

The Current Readiness Posture should emerge from actual quality information.

## 25. Conduct the Real Certification

Same clicks as section 15.

When the project reaches its release decision, use APZQEP for the actual quality Certification.

The final decision should be based on the complete quality chain rather than a separate spreadsheet or manually assembled QA report.

This is one of the most important tests of the entire product.

---

# WHAT EVERY TESTER MUST REPORT

## 26. Do not only report software bugs

During both scenarios, we need four different types of feedback.

### A. Product Defect

Something APZQEP is supposed to do does not work.

Example: Clicking **Create retest** returns an error and no Retest is created.

### B. Usability Friction

The capability works, but performing the work is unnecessarily difficult or confusing.

Example: I can find the failed Test Case, but it takes several screens to locate its Evidence.

### C. Missing Operational Capability

The tester needs to perform legitimate QA work and APZQEP does not provide a reasonable way to do it.

Example: I need to record X to complete this test cycle, but there is nowhere appropriate to record it.

This is especially important.

### D. Learning / Familiarity

The functionality exists and works appropriately, but the tester initially did not know how to use it.

Example: I initially couldn't find Retest, but after understanding that it starts from the failed Execution/Defect relationship, the workflow made sense.

This is not automatically a product defect.

---

## How to report

For every meaningful problem, copy the form in [APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md](./APZQEP-OPERATIONAL-VALIDATION-FEEDBACK-TEMPLATE.md).

Required fields:

- Application
- Environment
- Area (use the sidebar name)
- What I was trying to do
- What I expected
- What actually happened
- Why this affected my work
- Could I continue? Yes / No
- Workaround used, if any
- Evidence / screenshot
- Feedback type: A / B / C / D

Do not speculate about the technical cause.

Do not report: “The API is probably not saving the execution correctly.”

Report: “I clicked Save after recording Step 3 as Failed. When I returned to the Test Case, Step 3 showed Not Run.”

We need the observable behaviour.

---

## Important testing rule

Test APZQEP as a real QA professional doing real work.

- Do not try to help the product pass.
- Do not create artificial data merely to fill every screen.
- Do not mark tests Passed when they have not passed.
- Do not convert every Observation into a Defect.
- Do not select every automation capability merely to demonstrate it.
- Do not avoid difficult workflows because they may expose problems.

If APZQEP makes something difficult, that is exactly what we need to learn during Operational Learning.

The success criterion is not:

> We found no problems.

The success criterion is:

> We can use APZQEP to manage the real quality journey, and we now know precisely where it helps us and where real operational use shows improvement is required.

---

## If you get stuck

1. Confirm the header **application selector** is on the right Application.
2. Confirm you are in APZQEP (Activity Bar), not another product.
3. Use the screen map in this document — names match the sidebar.
4. If the control is missing or broken, screenshot, fill the feedback form, mark **Could I continue?** and either work around or stop that step.
5. Do not ask engineering “where is X?” until you have checked this map. If the map is wrong, that itself is type B or D feedback.
