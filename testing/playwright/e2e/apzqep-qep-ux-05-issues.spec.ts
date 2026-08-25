import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/qep-ux-05");
const ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL ??
  `http://localhost:${process.env.PLAYWRIGHT_WEB_PORT ?? "3300"}`;

async function dismissCookieNotice(page: Page) {
  const notice = page.getByRole("region", { name: "Cookie notice" });
  if (await notice.isVisible().catch(() => false)) {
    await notice.getByRole("button", { name: "Got it" }).click();
  }
}

async function loginAs(page: Page, persona: string): Promise<void> {
  const credRes = await page.request.post("/api/v1/demo/quick-login", {
    data: { id: persona },
  });
  expect(credRes.ok(), `quick-login ${persona}`).toBeTruthy();
  const credBody = (await credRes.json()) as {
    data?: { email?: string; password?: string };
  };
  const signIn = await page.request.post("/api/auth/sign-in/email", {
    data: {
      email: credBody.data!.email,
      password: credBody.data!.password,
    },
    headers: {
      Origin: ORIGIN,
      Referer: `${ORIGIN}/login`,
    },
  });
  expect(signIn.ok(), `sign-in ${persona}: ${signIn.status()}`).toBeTruthy();
}

async function hideRuntimeOverlays(page: Page) {
  await page.addStyleTag({
    content: `
      [data-nextjs-dev-indicator],
      [data-next-badge-root],
      nextjs-portal,
      #__next-build-watcher {
        display: none !important;
        visibility: hidden !important;
      }
    `,
  });
}

async function capture(page: Page, name: string) {
  await hideRuntimeOverlays(page);
  await page.screenshot({
    path: path.join(evidenceDir, name),
    fullPage: false,
  });
}

async function openOverview(page: Page) {
  await page.goto("/workspace/qep", { waitUntil: "domcontentloaded" });
  await dismissCookieNotice(page);
  await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByTestId("qep-overview")).toBeVisible({ timeout: 90_000 });
}

async function maybeSelectFirstApplication(page: Page) {
  const selector = page.getByTestId("qep-application-selector");
  const select = selector.locator("select");
  if ((await select.count()) === 0) return false;
  const options = select.locator("option");
  const count = await options.count();
  for (let i = 0; i < count; i += 1) {
    const value = await options.nth(i).getAttribute("value");
    if (value) {
      await select.selectOption(value);
      return true;
    }
  }
  return false;
}

test.describe("QEP-UX-05 Constrained Issues", () => {
  test("Issues is the next QE sentence after Test, not Defect Management", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openOverview(page);

    await page.getByTestId("product-workspace-nav-group-qep-sec-define").click();
    await expect(page.getByTestId("qep-define")).toBeVisible({ timeout: 90_000 });

    await page.getByTestId("product-workspace-nav-group-qep-sec-test").click();
    await expect(page.getByTestId("qep-test")).toBeVisible({ timeout: 90_000 });

    await page.getByTestId("product-workspace-nav-group-qep-sec-issues").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/issues$/);
    await expect(page.getByTestId("qep-issues")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByTestId("qep-issues-question")).toContainText(
      "What problems and quality risks are known",
    );
    await expect(page.getByRole("heading", { name: /Defect Management/i })).toHaveCount(
      0,
    );
    await expect(page.getByTestId("product-workspace-nav-qep-defects")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-quality-risk"),
    ).toBeVisible();
    await expect(page.getByTestId("product-workspace-nav-qep-issues")).toHaveCount(0);
    await expect(page.getByText(/issue health/i)).toHaveCount(0);
    await expect(page.getByText(/risk score/i)).toHaveCount(0);
    await expect(page.getByText(/defect density/i)).toHaveCount(0);
    await expect(page.getByText(/completeness/i)).toHaveCount(0);
    await expect(page.getByText(/Application health/i)).toHaveCount(0);
    await expect(page.getByText(/QXT/i)).toHaveCount(0);
    await expect(page.getByText(/uncovered requirement/i)).toHaveCount(0);

    const selected = await maybeSelectFirstApplication(page);
    if (selected) {
      await expect(page.getByTestId("qep-issues-attention")).toBeVisible();
      await expect(page.getByTestId("qep-issues-defects")).toBeVisible();
      await expect(page.getByTestId("qep-issues-risk")).toBeVisible();
      await expect(page.getByTestId("qep-issues-defects")).toContainText(
        "observed problems",
      );
      await expect(page.getByTestId("qep-issues-risk")).toContainText(
        "not inferred from defects",
      );
    } else {
      await expect(page.getByTestId("qep-issues-choose-application")).toBeVisible();
      await expect(page.getByTestId("qep-issues-choose-application")).toContainText(
        "No known defects is not the same as no quality problems",
      );
    }

    await capture(page, "01-qep-ux-05-issues-desktop.png");

    await page.getByTestId("product-workspace-nav-qep-defects").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/defects/);
    await expect(page.getByRole("heading", { name: /Defect Management/i })).toBeVisible(
      { timeout: 90_000 },
    );
    await page.getByTestId("product-workspace-nav-group-qep-sec-overview").click();
    await expect(page.getByTestId("qep-overview")).toBeVisible({ timeout: 90_000 });
  });

  test("tablet and mobile keep Issues inside the APZHUB frame", async ({ page }) => {
    test.setTimeout(180_000);
    await loginAs(page, "org_member");

    await page.setViewportSize({ width: 768, height: 1024 });
    await openOverview(page);
    await page.getByTestId("product-workspace-nav-group-qep-sec-issues").click();
    await expect(page.getByTestId("qep-issues")).toBeVisible({ timeout: 90_000 });
    await maybeSelectFirstApplication(page);
    await expect(page.getByTestId("qep-workspace-nav-primary")).toHaveCSS(
      "flex-wrap",
      "nowrap",
    );
    await capture(page, "02-qep-ux-05-issues-tablet.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workspace/qep/issues", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-issues"),
    ).toBeVisible();
    await expect(page.getByTestId("qep-issues")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "03-qep-ux-05-issues-mobile.png");
  });

  test("Issues requires authentication and keeps specialist deep links", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.goto("/workspace/qep/issues", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);

    await loginAs(page, "org_member");
    await page.goto("/workspace/qep/defects", {
      waitUntil: "domcontentloaded",
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page).toHaveURL(/\/workspace\/qep\/defects/);
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-issues"),
    ).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("heading", { name: /Defect Management/i })).toBeVisible(
      { timeout: 90_000 },
    );
  });

  test("Issues body has no serious accessibility violations", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await page.goto("/workspace/qep/issues", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("qep-issues")).toBeVisible({ timeout: 90_000 });
    await maybeSelectFirstApplication(page);
    const results = await new AxeBuilder({ page })
      .include('[data-testid="qep-issues"]')
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});
