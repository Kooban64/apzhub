import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/wave-01");

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
    };
  });
  expect(
    overflow.scrollWidth,
    `horizontal overflow: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`,
  ).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

async function dismissCookieNotice(page: Page) {
  const notice = page.getByRole("region", { name: "Cookie notice" });
  if (await notice.isVisible().catch(() => false)) {
    await notice.getByRole("button", { name: "Got it" }).click();
  }
}

const WAVE1 = [
  {
    path: "/products/apzprd",
    h1: "Run the work.",
    testId: "product-detail-apzprd",
    shot: "apzprd",
  },
  {
    path: "/products/apzqep",
    h1: "Assure the quality.",
    testId: "product-detail-apzqep",
    shot: "apzqep",
  },
  {
    path: "/products/apzpen",
    h1: "Strengthen the security.",
    testId: "product-detail-apzpen",
    shot: "apzpen",
  },
  {
    path: "/marketplace",
    h1: "Choose the right starting point.",
    testId: "marketplace-page",
    shot: "marketplace",
  },
  {
    path: "/pricing",
    h1: "Start with what you need. Add more when you're ready.",
    testId: "pricing-page",
    shot: "pricing",
  },
  {
    path: "/selection?package=pkg.apzqep.starter&plan=plan.business&seats=1",
    h1: "Confirm what you are starting with.",
    testId: "configure-page",
    shot: "configure",
  },
] as const;

test.describe("APZHUB V3 Wave 1 — public commercial", () => {
  test.setTimeout(180_000);

  test("five commercial pages share V3 chrome, h1, and honest CTAs", async ({
    page,
  }) => {
    for (const item of WAVE1) {
      await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
      await dismissCookieNotice(page);
      await expect(page.getByTestId(item.testId)).toBeVisible();
      await expect(page.getByTestId("v3-landing-header")).toBeVisible();
      await expect(page.getByTestId("v3-landing-footer")).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 1, name: item.h1 }),
      ).toBeVisible();
      await expect(
        page
          .getByTestId("v3-landing-header")
          .getByRole("link", { name: "Pricing", exact: true })
          .first(),
      ).toBeVisible();
      await expect(page.getByText("Start free trial")).toHaveCount(0);
      await expect(page.getByText("R 1,299")).toHaveCount(0);
      await expect(page.getByText("82%")).toHaveCount(0);
    }

    await page.goto("/build?package=pkg.apzqep.starter&plan=plan.business&seats=1", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await expect(page).toHaveURL(/\/selection\?/);
    await expect(page.getByTestId("configure-page")).toBeVisible();
  });

  test("frozen Surfaces 01 and 02 still render locked copy", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "One workspace. Everything your organisation needs to get work done.",
      }),
    ).toBeVisible();

    await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Choose what your organisation needs.",
      }),
    ).toBeVisible();
  });

  test("keyboard, headings and axe AA on APZQEP pillar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/products/apzqep", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCookieNotice(page);

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

    const headingLevels = await page
      .locator("h1, h2, h3")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
    expect(headingLevels.filter((level) => level === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);

    const results = await new AxeBuilder({ page })
      .include('[data-testid="product-detail-apzqep"]')
      .include('[data-testid="v3-landing-header"]')
      .include('[data-testid="v3-landing-footer"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const blocking = results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? ""),
    );
    expect(blocking, blocking.map((v) => `${v.id}: ${v.help}`).join("\n")).toEqual([]);
  });

  test("neutral palette on three pillar pages", async ({ page }) => {
    for (const route of ["/products/apzprd", "/products/apzqep", "/products/apzpen"]) {
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await dismissCookieNotice(page);
      const mark = page.locator("span[aria-hidden]").first();
      const bg = await mark.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(bg).toBe("rgb(15, 23, 42)");
    }
  });

  test("desktop Wave 1 pages have no overflow and capture evidence", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const item of WAVE1) {
      await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
      await dismissCookieNotice(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await assertNoHorizontalOverflow(page);
      await page.screenshot({
        path: path.join(evidenceDir, `${item.shot}-desktop-light.png`),
        fullPage: true,
      });
    }
  });

  test("tablet and mobile representative pages have no overflow", async ({ page }) => {
    test.setTimeout(180_000);
    for (const viewport of [
      { name: "tablet", width: 768, height: 1024 },
      { name: "mobile", width: 390, height: 844 },
    ] as const) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      for (const item of [WAVE1[1], WAVE1[3]]) {
        await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
        await dismissCookieNotice(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.screenshot({
          path: path.join(evidenceDir, `${item.shot}-${viewport.name}-light.png`),
          fullPage: true,
        });
      }
    }
  });
});
