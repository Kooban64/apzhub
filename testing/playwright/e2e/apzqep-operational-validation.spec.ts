import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

import {
  QA_LEAD_EMAIL,
  RELEASE_OWNER_EMAIL,
  TESTER_EMAIL,
  TESTER_PASSWORD,
  openQepNav,
  openQuality,
  seedOperationalPersonas,
  selectApplicationByName,
  signInFromLanding,
  waitForQep,
} from "./apzqep-operational-validation.helpers";

const EVIDENCE = "docs/platform/quality-execution/evidence/operational-validation";
let lastOperationalApplication = "";

async function selectOptionByLabel(
  locator: ReturnType<Page["getByTestId"]>,
  pattern: RegExp,
  message: string,
): Promise<void> {
  const value = await locator.locator("option").evaluateAll((options, source) => {
    const re = new RegExp(source, "i");
    const match = options.find((option) =>
      re.test((option as HTMLOptionElement).textContent ?? ""),
    );
    return (match as HTMLOptionElement | undefined)?.value ?? "";
  }, pattern.source);
  expect(value, message).toBeTruthy();
  await locator.selectOption(value);
}

async function shot(page: Page, name: string): Promise<void> {
  fs.mkdirSync(path.resolve(EVIDENCE), { recursive: true });
  await page.screenshot({ path: `${EVIDENCE}/${name}`, fullPage: true });
}

async function openApplicationDetail(page: Page, name: string): Promise<void> {
  await openQepNav(page, "Applications");
  await waitForQep(page, "qep-applications");
  await page.getByRole("row", { name: new RegExp(name) }).click();
  await page.getByRole("link", { name: "Open Application" }).click();
  await waitForQep(page, "qep-application-detail");
}

async function configureApplication(
  page: Page,
  input: { readonly name: string; readonly key: string; readonly description: string },
): Promise<void> {
  await openQepNav(page, "Applications");
  await waitForQep(page, "qep-applications");
  await page.getByTestId("qep-register-application-open").click();
  await waitForQep(page, "qep-register-application");
  await page.getByTestId("qep-application-name").fill(input.name);
  await page.getByTestId("qep-application-key").fill(input.key);
  await page
    .getByTestId("qep-register-application")
    .locator("textarea")
    .fill(input.description);
  await page.getByTestId("qep-application-status").selectOption("active");
  await page
    .getByTestId("qep-register-application")
    .getByRole("button", { name: "Register Application" })
    .click();
  await expect(page.getByRole("cell", { name: input.name, exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await openApplicationDetail(page, input.name);

  await page.getByRole("tab", { name: "Environments" }).click();
  await waitForQep(page, "qep-application-environments");
  await page.getByTestId("qep-environment-name").fill("QA");
  await page.getByTestId("qep-environment-base-url").fill("https://example.com");
  await page.getByTestId("qep-environment-add").click();
  await expect(page.getByRole("cell", { name: "QA", exact: true })).toBeVisible({
    timeout: 20_000,
  });

  await page.getByRole("tab", { name: "Execution Targets" }).click();
  await waitForQep(page, "qep-application-targets");
  await page.getByTestId("qep-target-name").fill("Managed QA runner");
  await page.getByTestId("qep-target-type").selectOption("managed_runner");
  await page.getByTestId("qep-target-add").click();
  await expect(page.getByRole("cell", { name: "Managed QA runner" })).toBeVisible({
    timeout: 20_000,
  });
}

async function createRequirementStoryAndCriterion(
  page: Page,
  applicationName: string,
  key: string,
  title: string,
): Promise<void> {
  await openQepNav(page, "Requirements");
  await waitForQep(page, "qep-requirements");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-requirements-create").click();
  await expect(page.getByLabel("Key")).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Key").fill(key);
  await page.getByLabel("Title").fill(title);
  await page
    .getByLabel("Description")
    .fill("Genuine behaviour the application must satisfy.");
  await page.getByRole("button", { name: "Create requirement" }).click();
  await waitForQep(page, "qep-requirement-detail");
  await page.getByRole("tab", { name: "User Stories" }).click();
  await page.getByTestId("qep-add-user-story").click();
  await page.getByPlaceholder("Story title").fill(`As a tester I can verify ${title}`);
  await page
    .getByTestId("qep-add-story-form")
    .getByRole("button", { name: "Add User Story" })
    .click();
  await expect(
    page
      .getByTestId("qep-user-stories-table")
      .getByText(`As a tester I can verify ${title}`)
      .first(),
  ).toBeVisible({ timeout: 20_000 });
  await page.getByRole("tab", { name: "Acceptance Criteria" }).click();
  await page
    .getByPlaceholder("Acceptance criterion")
    .fill("Given a valid QA environment, the expected result is observable.");
  await page
    .getByTestId("qep-add-criterion-form")
    .locator("button[type=submit]")
    .click();
  await expect(
    page
      .getByTestId("qep-acceptance-criteria-table")
      .getByText("Given a valid QA environment, the expected result is observable."),
  ).toBeVisible({ timeout: 20_000 });
}

async function createLinkedTestCase(
  page: Page,
  applicationName: string,
  title: string,
): Promise<void> {
  await openQepNav(page, "Test Cases");
  await waitForQep(page, "qep-test-case-library");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-test-case-create").click();
  await waitForQep(page, "qep-test-case-designer");
  await page.getByTestId("qep-test-case-title").fill(title);
  await page.getByRole("tab", { name: "Steps" }).click();
  await page
    .getByTestId("qep-test-case-steps")
    .locator("input")
    .nth(0)
    .fill("Open the QA environment");
  await page
    .getByTestId("qep-test-case-steps")
    .locator("input")
    .nth(2)
    .fill("The expected page is shown");
  await page.getByTestId("qep-test-case-save").click();
  await expect(page).toHaveURL(/test-specifications\/(?!new)/, { timeout: 60_000 });
  await expect(page.getByTestId("qep-test-case-save")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("tab", { name: /Links/ }).click();
  const acSelect = page.getByTestId("qep-test-case-ac-links").locator("select");
  await expect(acSelect).toBeVisible({ timeout: 20_000 });
  const acValues = await acSelect
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter((value) => value.length > 0),
    );
  expect(
    acValues.length,
    "expected at least one acceptance criterion to link",
  ).toBeGreaterThan(0);
  await acSelect.selectOption(acValues[0]!);
  await expect(page.getByRole("button", { name: "+ Add Link" })).toBeEnabled();
  await page.getByRole("button", { name: "+ Add Link" }).click();
  await expect(page.getByTestId("qep-test-case-ac-links").locator("li")).toHaveCount(
    1,
    {
      timeout: 20_000,
    },
  );
}

async function createSuiteAndManualPlan(
  page: Page,
  applicationName: string,
  suiteName: string,
  planTitle: string,
): Promise<void> {
  await openQepNav(page, "Test Suites");
  await waitForQep(page, "qep-test-suites");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-suite-name").fill(suiteName);
  await page.getByTestId("qep-suite-add").click();
  await expect(
    page.getByRole("cell", { name: suiteName, exact: true }).first(),
  ).toBeVisible({
    timeout: 20_000,
  });
  await page.getByRole("cell", { name: suiteName }).click();
  await page.getByRole("button", { name: "Open suite" }).click();
  await waitForQep(page, "qep-test-suite-detail");
  const caseSelect = page.getByTestId("qep-test-suite-detail").locator("select");
  await expect(caseSelect).toBeVisible({ timeout: 20_000 });
  const caseValues = await caseSelect
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter((value) => value.length > 0),
    );
  expect(caseValues.length, "expected a test case to add to the suite").toBeGreaterThan(
    0,
  );
  await caseSelect.selectOption(caseValues[0]!);
  await page
    .getByTestId("qep-test-suite-detail")
    .getByRole("button", { name: "Add", exact: true })
    .click();
  await expect(page.getByTestId("qep-suite-membership")).not.toContainText(
    "No Test Cases yet.",
    {
      timeout: 20_000,
    },
  );
  await page.getByTestId("qep-suite-back").click();

  await openQepNav(page, "Test Plans");
  await waitForQep(page, "qep-test-plans");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-test-plan-title").fill(planTitle);
  await page
    .getByTestId("qep-test-plan-objective")
    .fill("Real QA cycle for this application");
  await page.getByTestId("qep-test-plan-add").click();
  await expect(page.getByRole("cell", { name: planTitle })).toBeVisible({
    timeout: 20_000,
  });
  await page.locator("tr", { hasText: planTitle }).locator("button").first().click();
  await waitForQep(page, "qep-test-plan-detail");

  const suiteSelect = page
    .getByTestId("qep-test-plan-detail")
    .locator("select")
    .filter({
      hasText: "Add suite",
    });
  const suiteValues = await suiteSelect
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter((value) => value.length > 0),
    );
  expect(suiteValues.length, "expected a suite to add to the plan").toBeGreaterThan(0);
  await suiteSelect.selectOption(suiteValues[0]!);
  await page.getByRole("button", { name: "Add to plan" }).click();
  await expect(
    page
      .getByTestId("qep-test-plan-detail")
      .getByRole("listitem")
      .filter({ hasText: suiteName }),
  ).toBeVisible({ timeout: 30_000 });

  await page.getByRole("tab", { name: "Execution Strategy" }).click();
  await waitForQep(page, "qep-test-plan-strategy");
  await page.getByPlaceholder("Strategy name").fill("Manual QA");
  await page
    .getByTestId("qep-plan-strategy-capability")
    .selectOption("manual_verification");
  await page.getByTestId("qep-plan-strategy-surface").selectOption("manual");
  await selectOptionByLabel(
    page.getByTestId("qep-plan-strategy-environment"),
    /QA/,
    "expected a QA environment on the strategy group",
  );
  await page.getByRole("button", { name: "Add strategy group" }).click();
  await expect(page.getByText(/Manual Verification → Manual → QA/)).toBeVisible({
    timeout: 20_000,
  });
}

async function executeManualFailDefectRetest(
  page: Page,
  planTitle: string,
  applicationName: string,
): Promise<void> {
  await page.getByRole("tab", { name: "Executions" }).click();
  await page.getByTestId("qep-plan-start-execution").click();
  await expect(
    page.getByTestId("qep-test-plan-executions").getByText("No executions yet."),
  ).toHaveCount(0, { timeout: 60_000 });

  const workspace = page.getByTestId("qep-manual-execution");
  if (!(await workspace.isVisible().catch(() => false))) {
    await openQepNav(page, "Executions");
    await selectApplicationByName(page, applicationName);
    await waitForQep(page, "qep-executions");
    await expect(page.getByTestId("qep-execution-table")).toBeVisible({
      timeout: 30_000,
    });
    await page
      .getByTestId("qep-execution-table")
      .locator("tbody tr", { hasText: planTitle })
      .first()
      .click();
  }
  await expect(page.getByTestId("qep-manual-execution")).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByTestId("qep-step-actual")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("qep-step-actual").fill("The expected page was not shown.");
  await page.getByTestId("qep-step-outcome").selectOption("failed");
  await page.getByTestId("qep-step-save").click();
  await expect(page.getByTestId("qep-manual-step-1-outcome")).toContainText(/fail/i, {
    timeout: 30_000,
  });
  await page
    .getByTestId("qep-evidence-uri")
    .fill("https://example.com/evidence/screenshot.png");
  await page.getByTestId("qep-evidence-attach").click();
  await expect(page.getByTestId("qep-step-evidence-list")).toContainText("screenshot", {
    timeout: 30_000,
  });
  await page.getByTestId("qep-defect-title").fill(`Defect from ${planTitle}`);
  await page.getByTestId("qep-defect-confirm").check();
  const defectWait = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().includes("/api/v1/qep/defects") &&
      !response.url().includes("/lifecycle"),
    { timeout: 45_000 },
  );
  await page.getByTestId("qep-defect-create").click();
  expect((await defectWait).ok(), "create defect must succeed").toBeTruthy();
  await expect(page.getByTestId("qep-execution-complete")).toBeEnabled({
    timeout: 30_000,
  });
  const completeWait = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().includes("/actions/complete"),
    { timeout: 45_000 },
  );
  await page.getByTestId("qep-execution-complete").click();
  expect((await completeWait).ok(), "complete execution must succeed").toBeTruthy();
  await expect(page.getByTestId("qep-execution-result")).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByTestId("qep-manual-execution")).toHaveCount(0);
  await expect(page.getByTestId("qep-execution-result")).toContainText(/fail/i);
  await page.getByTestId("qep-result-tab-defect").click();
  await page.getByTestId("qep-retest-create").click();
  await expect(
    page.getByTestId("qep-result-relation").or(page.getByText(/retest/i)),
  ).toBeVisible({
    timeout: 30_000,
  });
}

async function exploratoryAndExperience(
  page: Page,
  applicationName: string,
): Promise<void> {
  await openQepNav(page, "Exploratory Sessions");
  await waitForQep(page, "qep-exploratory-sessions");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-new-session").click();
  await page.getByTestId("qep-session-name").fill("Explore checkout recovery");
  await page
    .getByTestId("qep-session-mission")
    .fill("Find whether failed payments leave the user stranded.");
  await page.getByTestId("qep-create-session").click();
  await expect(page.getByText("Explore checkout recovery").first()).toBeVisible({
    timeout: 20_000,
  });
  await page.getByText("Explore checkout recovery").first().click();
  await waitForQep(page, "qep-exploratory-workspace");
  await page.getByTestId("qep-exploratory-start").click();
  await page.getByTestId("qep-capture-title").fill("Timeout after declined card");
  await page
    .getByTestId("qep-capture-body")
    .fill("Observed spinner with no recovery path.");
  await page.getByTestId("qep-capture-observation").click();
  await page.getByTestId("qep-exploratory-complete").click();

  await openQepNav(page, "UI / UX Plans");
  await waitForQep(page, "qep-experience-plans");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-new-ux-plan").click();
  await page.getByTestId("qep-plan-name").fill("Desktop + mobile experience");
  await page
    .getByTestId("qep-plan-mission")
    .fill("Structured experience check, not scripted functional testing.");
  await page.getByTestId("qep-create-plan").click();
  await expect(page.getByText("Desktop + mobile experience").first()).toBeVisible({
    timeout: 20_000,
  });
}

async function riskGatesReadinessCertify(
  page: Page,
  applicationName: string,
  changeId: string,
): Promise<void> {
  await openQepNav(page, "Quality Risk");
  await waitForQep(page, "qep-quality-risk");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-risk-create").click();
  await page.getByTestId("qep-risk-title").fill("Unresolved checkout recovery");
  await page.getByTestId("qep-risk-save").click();
  await expect(page.getByText("Unresolved checkout recovery").first()).toBeVisible({
    timeout: 20_000,
  });

  await openQepNav(page, "Quality Gates");
  await waitForQep(page, "qep-quality-gates");
  await selectApplicationByName(page, applicationName);
  await page.getByTestId("qep-gate-create").click();
  await page.getByTestId("qep-gate-name").fill("No unresolved blocking risks");
  await page.getByRole("button", { name: "Save definition" }).click();
  await expect(page.getByText("No unresolved blocking risks").first()).toBeVisible({
    timeout: 20_000,
  });
  await selectOptionByLabel(
    page.getByTestId("qep-gate-environment"),
    /QA/,
    "expected a QA environment for the quality gate",
  );
  await page.getByTestId("qep-gate-change-event").fill(changeId);
  await page
    .getByTestId("qep-gate-table")
    .locator("button")
    .filter({ hasText: "Evaluate" })
    .first()
    .click();

  await openQepNav(page, "Readiness");
  await waitForQep(page, "qep-release-readiness");
  await selectApplicationByName(page, applicationName);
  await expect(page.getByTestId("qep-readiness-posture")).toBeVisible();
  await expect(page.getByTestId("qep-readiness-posture")).not.toContainText("%");

  await openQepNav(page, "Certification");
  await waitForQep(page, "qep-certification");
  await selectApplicationByName(page, applicationName);
  await selectOptionByLabel(
    page.getByTestId("qep-cert-environment"),
    /QA/,
    "expected a QA environment for certification",
  );
  await page.getByTestId("qep-cert-change-event").fill(changeId);
  await page.getByTestId("qep-cert-start").click();
  await page.getByTestId("qep-cert-outcome-DEFER").click();
  await page
    .getByTestId("qep-cert-rationale")
    .fill(
      "Failed verification remains visible. Do not GO merely to complete the exercise.",
    );
  await page.getByTestId("qep-cert-record").click();
  await expect(page.getByTestId("qep-cert-recorded")).toContainText("DEFER", {
    timeout: 30_000,
  });
}

async function recordDeferCertification(
  page: Page,
  changeId: string,
  authority: "quality_certifier" | "quality_co_approver",
  applicationName?: string,
): Promise<void> {
  await openQepNav(page, "Certification");
  await waitForQep(page, "qep-certification");
  const appSelect = page.getByTestId("qep-application-selector").locator("select");
  await expect(appSelect).toBeVisible({ timeout: 30_000 });
  if (applicationName) {
    await selectApplicationByName(page, applicationName);
  } else {
    const appValues = await appSelect
      .locator("option")
      .evaluateAll((options) =>
        options
          .map((option) => (option as HTMLOptionElement).value)
          .filter((value) => value.length > 0),
      );
    expect(
      appValues.length,
      "expected an application from Scenario A or B",
    ).toBeGreaterThan(0);
    await appSelect.selectOption(appValues[0]!);
  }
  await expect(page.getByTestId("qep-cert-start")).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByTestId("qep-cert-environment").locator("option"),
  ).not.toHaveCount(1, {
    timeout: 30_000,
  });
  await selectOptionByLabel(
    page.getByTestId("qep-cert-environment"),
    /QA/,
    "expected a QA environment for dual certification",
  );
  await page.getByTestId("qep-cert-change-event").fill(changeId);
  await page.getByTestId("qep-cert-start").click();
  await expect(page.getByTestId("qep-cert-decision")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("qep-cert-outcome-DEFER").click();
  await page
    .getByTestId("qep-cert-rationale")
    .fill("Failed verification remains visible. Dual certifier records DEFER, not GO.");
  await page.getByTestId("qep-cert-authority").selectOption(authority);
  await page.getByTestId("qep-cert-record").click();
  await expect(page.getByTestId("qep-cert-recorded")).toContainText("DEFER", {
    timeout: 30_000,
  });
}

async function askAiCompanion(page: Page, applicationName: string): Promise<void> {
  await openQepNav(page, "AI Quality Companion");
  await selectApplicationByName(page, applicationName);
  await expect(page.getByTestId("qep-phase7-ask-input")).toBeVisible({
    timeout: 30_000,
  });
  await page
    .getByTestId("qep-phase7-ask-input")
    .fill("Are there acceptance criteria without linked test cases?");
  await page.getByTestId("qep-phase7-ask-submit").click();
  await expect(page.getByTestId("qep-phase7-ask-answer")).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByTestId("qep-phase7-ask-answer")).toContainText(
    /acceptance criteria|QEP facts|not a certification/i,
  );
}

async function runScenario(
  page: Page,
  scenario: "A" | "B",
  stamp: string,
): Promise<void> {
  const applicationName =
    scenario === "A" ? `Existing Ledger ${stamp}` : `Greenfield Wallet ${stamp}`;
  lastOperationalApplication = applicationName;
  const key = `${scenario}${stamp}`.slice(0, 12).toUpperCase();
  await configureApplication(page, {
    name: applicationName,
    key,
    description:
      scenario === "A"
        ? "Existing project brought into APZQEP without inventing history."
        : "New project whose quality journey starts in APZQEP.",
  });
  await shot(page, `${scenario.toLowerCase()}-01-application.png`);
  await createRequirementStoryAndCriterion(
    page,
    applicationName,
    `REQ-${key}`,
    scenario === "A" ? "Recover a forgotten password" : "Create a new wallet account",
  );
  await shot(page, `${scenario.toLowerCase()}-02-requirements.png`);
  await createLinkedTestCase(
    page,
    applicationName,
    scenario === "A"
      ? "Password reset from login"
      : "Register a wallet from empty state",
  );
  await createSuiteAndManualPlan(
    page,
    applicationName,
    scenario === "A" ? "Authentication" : "Onboarding",
    scenario === "A" ? `${stamp} existing-cycle` : `${stamp} first-release`,
  );
  await executeManualFailDefectRetest(
    page,
    scenario === "A" ? `${stamp} existing-cycle` : `${stamp} first-release`,
    applicationName,
  );
  await exploratoryAndExperience(page, applicationName);
  await riskGatesReadinessCertify(
    page,
    applicationName,
    `ov-${scenario.toLowerCase()}-${stamp}`,
  );
  await askAiCompanion(page, applicationName);
  await shot(page, `${scenario.toLowerCase()}-99-complete.png`);
}

test.describe("APZQEP operational validation — landing through certification", () => {
  test.describe.configure({ mode: "serial" });

  test("Scenario A — existing project from landing page", async ({ page }) => {
    test.setTimeout(1_200_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await seedOperationalPersonas(page);
    await signInFromLanding(page, TESTER_EMAIL, TESTER_PASSWORD);
    await openQuality(page);
    await runScenario(page, "A", Date.now().toString(36).slice(-6).toUpperCase());
  });

  test("Scenario B — new project from landing page", async ({ page }) => {
    test.setTimeout(1_200_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await seedOperationalPersonas(page);
    await signInFromLanding(page, TESTER_EMAIL, TESTER_PASSWORD);
    await openQuality(page);
    await runScenario(page, "B", Date.now().toString(36).slice(-6).toUpperCase());
  });

  test("QA Lead and Release Owner can sign in from landing for dual certification", async ({
    page,
  }) => {
    test.setTimeout(360_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await seedOperationalPersonas(page);
    await signInFromLanding(page, QA_LEAD_EMAIL, TESTER_PASSWORD);
    await openQuality(page);
    await expect(page.getByTestId("workbench-sidebar-qep-certification")).toBeVisible();
    await recordDeferCertification(
      page,
      `dual-lead-${Date.now().toString(36)}`,
      "quality_certifier",
      lastOperationalApplication,
    );
    await page.context().clearCookies();
    await signInFromLanding(page, RELEASE_OWNER_EMAIL, TESTER_PASSWORD);
    await openQuality(page);
    await expect(page.getByTestId("workbench-sidebar-qep-certification")).toBeVisible();
    await recordDeferCertification(
      page,
      `dual-owner-${Date.now().toString(36)}`,
      "quality_co_approver",
      lastOperationalApplication,
    );
  });
});
