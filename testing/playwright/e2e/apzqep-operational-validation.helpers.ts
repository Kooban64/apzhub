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

const NAV: Record<
  string,
  {
    readonly id: string;
    readonly group: string;
    readonly via?: string;
    readonly overflow?: boolean;
  }
> = {
  Applications: { id: "qep-applications", group: "qep-sec-overview" },
  Requirements: { id: "qep-requirements", group: "qep-sec-define" },
  "Test Cases": { id: "qep-test-cases", group: "qep-sec-test" },
  "Test Suites": { id: "qep-test-suites", group: "qep-sec-test" },
  "Test Plans": { id: "qep-test-plans", group: "qep-sec-test" },
  Executions: { id: "qep-test-executions", group: "qep-sec-test" },
  "Exploratory Sessions": {
    id: "qep-exploratory-sessions",
    group: "qep-sec-test",
    via: "qep-test-explore",
  },
  "UI / UX Plans": {
    id: "qep-ui-ux-plans",
    group: "qep-sec-test",
    via: "qep-test-explore",
  },
  Defects: { id: "qep-defects", group: "qep-sec-issues" },
  Evidence: { id: "qep-evidence", group: "qep-sec-evidence" },
  "Quality Risk": { id: "qep-quality-risk", group: "qep-sec-issues" },
  "Quality Gates": { id: "qep-quality-gates", group: "qep-sec-release" },
  Readiness: { id: "qep-readiness", group: "qep-sec-release" },
  Certification: { id: "qep-certification", group: "qep-sec-release" },
  "AI Quality Companion": {
    id: "qep-ai-companion",
    group: "qep-sec-insights",
    overflow: true,
  },
};

export async function openQuality(page: Page): Promise<void> {
  await page.getByLabel("APZQEP").click();
  await expect(page.getByText("Opening your workbench…")).toBeHidden({
    timeout: 90_000,
  });
  await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
    timeout: 30_000,
  });
  await expect(
    page.getByTestId("product-workspace-nav-group-qep-sec-overview"),
  ).toBeVisible({ timeout: 30_000 });
}

export async function openQepNav(page: Page, label: string): Promise<void> {
  const dest = NAV[label];
  expect(dest, `unknown QEP nav label ${label}`).toBeTruthy();
  if (dest.overflow) {
    await page.getByTestId("product-workspace-nav-more").click();
    await page.getByTestId(`product-workspace-nav-${dest.id}`).click();
  } else {
    const group = page.getByTestId(`product-workspace-nav-group-${dest.group}`);
    if (await group.isVisible().catch(() => false)) {
      await group.click();
    }
    if (dest.via) {
      await page.getByTestId(`product-workspace-nav-${dest.via}`).click();
      await page.getByTestId(`qep-composition-link-${dest.id}`).click();
    } else {
      const leaf = page.getByTestId(`product-workspace-nav-${dest.id}`);
      if (await leaf.isVisible().catch(() => false)) {
        await leaf.click();
      }
    }
  }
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
