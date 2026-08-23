import { expect, type Page } from "@playwright/test";

export const TESTER_EMAIL = "qa.tester@demo-org.local";
export const QA_LEAD_EMAIL = "qa.lead@demo-org.local";
export const RELEASE_OWNER_EMAIL = "release.owner@demo-org.local";
export const TESTER_PASSWORD = "DemoPassword123!";

export async function seedOperationalPersonas(page: Page): Promise<void> {
  // One call seeds every demo persona (ensureDemoPersonasSeeded is not incremental).
  const response = await page.request.post("/api/v1/demo/quick-login", {
    data: { id: "qa_tester" },
    timeout: 180_000,
  });
  expect(
    response.ok(),
    `seed personas: ${response.status()} ${await response.text()}`,
  ).toBeTruthy();
}

export async function signInFromLanding(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.getByRole("link", { name: "Sign in" }).first().click();
  await expect(page).toHaveURL(/\/login/, { timeout: 30_000 });
  await page.getByLabel("Email").click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").click();
  await page.getByLabel("Password").fill("");
  await page.getByLabel("Password").pressSequentially(password, { delay: 12 });
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/workspace\//, { timeout: 45_000 });
  await expect(
    page.getByLabel("Activity rail").or(page.getByLabel("Activity bar")),
  ).toBeVisible({
    timeout: 45_000,
  });
}

const NAV: Record<string, string> = {
  Applications: "qep-applications",
  Requirements: "qep-requirements",
  "Test Cases": "qep-test-cases",
  "Test Suites": "qep-test-suites",
  "Test Plans": "qep-test-plans",
  Executions: "qep-test-runs",
  "Exploratory Sessions": "qep-exploratory-sessions",
  "UI / UX Plans": "qep-ui-ux-plans",
  "Quality Risk": "qep-quality-risk",
  "Quality Gates": "qep-quality-gates",
  Readiness: "qep-readiness",
  Certification: "qep-certification",
  "AI Quality Companion": "qep-ai-companion",
};

export async function openQuality(page: Page): Promise<void> {
  await page.getByLabel("APZQEP").click();
  await expect(page.getByText("Opening your workbench…")).toBeHidden({
    timeout: 90_000,
  });
  await expect(page.getByTestId("workbench-sidebar-qep-applications")).toBeVisible({
    timeout: 30_000,
  });
}

export async function openQepNav(page: Page, label: string): Promise<void> {
  const id = NAV[label];
  expect(id, `unknown QEP nav label ${label}`).toBeTruthy();
  await page.getByTestId(`workbench-sidebar-${id}`).click();
  await expect(page.getByText("Checking product access…")).toBeHidden({
    timeout: 30_000,
  });
}

export async function selectApplicationByName(page: Page, name: string): Promise<void> {
  const selector = page.getByTestId("qep-application-selector").locator("select");
  await expect(selector).toBeVisible({ timeout: 30_000 });
  const option = selector.locator("option", { hasText: name });
  await expect(option).toHaveCount(1, { timeout: 30_000 });
  const value = await option.getAttribute("value");
  expect(value).toBeTruthy();
  await selector.selectOption(value!);
}

export async function waitForQep(page: Page, testId: string): Promise<void> {
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: 90_000 });
}
