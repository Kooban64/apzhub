import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/qep-ux-02");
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
      await expect(page.getByTestId("qep-overview-baseline")).toBeVisible({
        timeout: 30_000,
      });
      return true;
    }
  }
  return false;
}

test.describe("QEP-UX-02 Overview", () => {
  test("desktop Overview is Baseline truth, not a test-management Command Centre", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openOverview(page);

    await expect(page.getByTestId("product-workspace-title")).toHaveText("APZQEP");
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-overview"),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Quality Command Centre/i }),
    ).toHaveCount(0);
    await expect(page.getByText("Helpful links")).toHaveCount(0);
    await expect(page.getByText("Quality at a glance")).toHaveCount(0);
    await expect(page.getByText("Continue testing")).toHaveCount(0);
    await expect(page.getByText(/completeness/i)).toHaveCount(0);
    await expect(page.getByText(/health score/i)).toHaveCount(0);
    await expect(page.getByText(/quality score/i)).toHaveCount(0);

    const selected = await maybeSelectFirstApplication(page);
    if (selected) {
      await expect(page.getByTestId("qep-overview-baseline")).toBeVisible();
      await expect(page.getByTestId("qep-overview-facet-intent")).toBeVisible();
      await expect(page.getByTestId("qep-overview-facet-documentation")).toBeVisible();
      await expect(page.getByTestId("qep-overview-facet-source_context")).toBeVisible();
      await expect(page.getByTestId("qep-overview-facet-environments")).toBeVisible();
      await expect(
        page.getByTestId("qep-overview-facet-quality_context"),
      ).toBeVisible();
      await expect(page.getByTestId("qep-overview-cue")).toContainText(
        "Work is allowed",
      );
      await expect(
        page.getByTestId("qep-overview-facet-source_context"),
      ).not.toContainText("Source is understood");
      await expect(
        page.getByTestId("qep-overview-facet-quality_context"),
      ).toContainText("not inferred");
      await expect(page.getByRole("button", { name: /Review baseline/i })).toHaveCount(
        0,
      );
    } else {
      await expect(page.getByTestId("qep-overview-choose-application")).toBeVisible();
      await expect(page.getByTestId("qep-overview-baseline")).toHaveCount(0);
      await expect(page.getByTestId("qep-overview-release")).toHaveCount(0);
    }

    await expect(page.getByTestId("qep-overview-attention")).toBeVisible();
    await expect(page.getByTestId("qep-overview-continue")).toBeVisible();
    await capture(page, "01-qep-ux-02-overview-desktop.png");

    if (!selected) {
      const created = await page.request.post("/api/v1/qep/applications", {
        data: { name: "Payments", key: "PAYUX02" },
      });
      if (created.ok()) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await dismissCookieNotice(page);
        await expect(page.getByTestId("qep-overview")).toBeVisible({
          timeout: 90_000,
        });
        const nowSelected = await maybeSelectFirstApplication(page);
        if (nowSelected) {
          await expect(page.getByTestId("qep-overview-facet-intent")).toContainText(
            /missing|known|provisional|accepted/i,
          );
          await expect(
            page.getByTestId("qep-overview-facet-source_context"),
          ).not.toContainText("Source is understood");
          await expect(
            page.getByTestId("qep-overview-facet-quality_context"),
          ).toContainText("not inferred");
          await expect(page.getByText(/completeness/i)).toHaveCount(0);
          await capture(page, "04-qep-ux-02-overview-baseline-desktop.png");
        }
      }
    }
  });

  test("tablet and mobile keep the Overview inside the APZHUB frame", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await loginAs(page, "org_member");

    await page.setViewportSize({ width: 768, height: 1024 });
    await openOverview(page);
    await maybeSelectFirstApplication(page);
    await expect(page.getByTestId("qep-workspace-nav-primary")).toHaveCSS(
      "flex-wrap",
      "nowrap",
    );
    await expect(
      page.getByRole("heading", { name: /Quality Command Centre/i }),
    ).toHaveCount(0);
    await capture(page, "02-qep-ux-02-overview-tablet.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await openOverview(page);
    await maybeSelectFirstApplication(page);
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-overview"),
    ).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "03-qep-ux-02-overview-mobile.png");
  });

  test("Overview requires authentication", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/workspace/qep", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);
  });

  test("Overview body has no serious accessibility violations", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openOverview(page);
    await maybeSelectFirstApplication(page);
    const results = await new AxeBuilder({ page })
      .include('[data-testid="qep-overview"]')
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});
