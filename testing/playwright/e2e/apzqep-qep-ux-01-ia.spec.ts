import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/qep-ux-01");
const ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL ??
  `http://localhost:${process.env.PLAYWRIGHT_WEB_PORT ?? "3300"}`;

const PRIMARY_GROUPS = [
  "qep-sec-overview",
  "qep-sec-define",
  "qep-sec-test",
  "qep-sec-issues",
  "qep-sec-evidence",
  "qep-sec-release",
] as const;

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

async function openQep(page: Page) {
  await page.goto("/workspace/qep", { waitUntil: "domcontentloaded" });
  await dismissCookieNotice(page);
  await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByTestId("product-workspace-title")).toHaveText("APZQEP");
  await expect(page.getByTestId("qep-overview")).toBeVisible({ timeout: 90_000 });
  await expect(
    page.getByRole("heading", { name: /Quality Command Centre/i }),
  ).toHaveCount(0);
}

async function expectSectionContext(page: Page) {
  const band = page.getByTestId("qep-workspace-nav-secondary");
  await expect(band).toHaveAttribute("data-context-band", "true");
  await expect(page.getByTestId("qep-workspace-nav-secondary-scroller")).toHaveCSS(
    "flex-wrap",
    "nowrap",
  );
}

async function expectPrimaryHeadings(page: Page) {
  const nav = page.getByTestId("product-workspace-nav");
  await expect(nav).toHaveAttribute("data-presentation", "qep");
  for (const group of PRIMARY_GROUPS) {
    await expect(
      page.getByTestId(`product-workspace-nav-group-${group}`),
    ).toBeVisible();
  }
  await expect(
    page.getByTestId("product-workspace-nav-group-qep-sec-insights"),
  ).toHaveCount(0);
  await expect(
    page.getByTestId("product-workspace-nav-group-qep-sec-settings"),
  ).toHaveCount(0);
  await expect(page.getByTestId("product-workspace-nav-more")).toBeVisible();
  await expect(nav).not.toContainText("Verify");
  await expect(nav).not.toContainText("Assure");
  await expect(nav).not.toContainText("Release Assurance");
  await expect(nav).not.toContainText("QXT");
  await expect(nav).not.toContainText("Quality Execution");
}

test.describe("QEP-UX-01 customer IA", () => {
  test("desktop: six headings, Test/Release composition, heading enters landing", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openQep(page);

    await expectPrimaryHeadings(page);
    await expectSectionContext(page);
    await expect(page.getByTestId("workbench-activity-rail")).toBeVisible();
    await expect(page.getByTestId("workbench-rail-quality")).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("qep-application-selector")).toBeVisible();
    await expect(page.getByTestId("qep-environment-selector")).toBeVisible();
    await expect(page.getByTestId("qep-overview")).toBeVisible({ timeout: 90_000 });
    await expect(
      page.getByRole("heading", { name: /Quality Command Centre/i }),
    ).toHaveCount(0);

    await capture(page, "01-qep-ux-01-overview-desktop.png");

    await page.getByTestId("product-workspace-nav-group-qep-sec-test").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/test$/);
    await expect(page.getByTestId("qep-test")).toBeVisible();
    await expect(page.getByTestId("qep-composition-landing")).toHaveCount(0);
    await expect(
      page.getByTestId("product-workspace-nav-qep-test-overview"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-test-cases"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-test-explore"),
    ).toBeVisible();
    await expectSectionContext(page);
    const testOverview = page.getByTestId("product-workspace-nav-qep-test-overview");
    await expect(testOverview).toHaveCSS("font-size", "12px");
    const secondaryFill = await testOverview.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    expect(
      secondaryFill === "rgba(0, 0, 0, 0)" ||
        secondaryFill === "transparent" ||
        secondaryFill === "rgb(241, 245, 249)",
    ).toBeTruthy();
    await expect(
      page.getByTestId("product-workspace-nav-qep-manual-execution"),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /Quality Command Centre/i }),
    ).toHaveCount(0);
    await capture(page, "02-qep-ux-01-test-group-desktop.png");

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
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-issues"),
    ).toHaveAttribute("aria-current", "true");
    await capture(page, "03-qep-ux-01-issues-defects-desktop.png");

    await page.getByTestId("product-workspace-nav-group-qep-sec-release").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/release$/);
    await expect(
      page.getByRole("heading", { name: "Release", exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByTestId("qep-composition-landing")).toBeVisible();
    await expect(
      page.getByTestId("qep-composition-link-qep-quality-gates"),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /Defect Management/i })).toHaveCount(
      0,
    );
    await expect(
      page.getByTestId("product-workspace-nav-qep-release-overview"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-quality-gates"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-release-changes"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-quality-journey"),
    ).toHaveCount(0);
    await capture(page, "04-qep-ux-01-release-group-desktop.png");

    await page.getByTestId("product-workspace-nav-qep-release-changes").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/release\/changes/);
    await expect(page.getByTestId("qep-composition-landing")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Changes", exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      page.getByTestId("qep-composition-link-qep-quality-journey"),
    ).toBeVisible();
    await expect(
      page.getByTestId("qep-composition-link-qep-early-check"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-release"),
    ).toHaveAttribute("aria-current", "true");
    await capture(page, "08-qep-ux-01-release-changes-desktop.png");
  });

  test("tablet and mobile keep the six headings inside the APZHUB frame", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await loginAs(page, "org_member");

    await page.setViewportSize({ width: 768, height: 1024 });
    await openQep(page);
    await expectPrimaryHeadings(page);
    await expectSectionContext(page);
    await expect(page.getByTestId("qep-workspace-nav-primary")).toHaveCSS(
      "flex-wrap",
      "nowrap",
    );
    await capture(page, "05-qep-ux-01-overview-tablet.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await openQep(page);
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-overview"),
    ).toBeVisible();
    await expect(page.getByTestId("qep-workspace-nav-primary")).toHaveCSS(
      "flex-wrap",
      "nowrap",
    );
    await expectSectionContext(page);
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "06-qep-ux-01-overview-mobile.png");
  });

  test("direct routes keep AuthZ and do not require the old catalogue", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto("/workspace/qep/defects", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);

    await loginAs(page, "org_member");
    await page.goto("/workspace/qep/defects", { waitUntil: "domcontentloaded" });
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
    await expect(page.getByText("Loading defects...")).toBeHidden({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-nav")).not.toContainText("QXT");
    await capture(page, "07-qep-ux-01-direct-defects.png");
  });

  test("workspace IA has no serious accessibility violations", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openQep(page);
    const results = await new AxeBuilder({ page })
      .include('[data-testid="product-workspace-chrome"]')
      .exclude('[data-testid="qep-overview"]')
      .exclude('[data-testid="qep-page"]')
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});
