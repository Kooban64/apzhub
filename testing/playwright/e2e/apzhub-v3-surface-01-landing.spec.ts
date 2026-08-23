import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/surface-01");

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

test.describe("APZHUB V3 Surface 01 — public landing", () => {
  test.setTimeout(90_000);
  test("renders locked homepage structure and routes", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);

    await expect(page.getByTestId("public-home")).toBeVisible();
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(page.getByTestId("v3-landing-footer")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "One workspace. Everything your organisation needs to get work done.",
      }),
    ).toBeVisible();

    await expect(page.getByRole("heading", { name: "Run the work." })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Assure the quality." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Strengthen the security." }),
    ).toBeVisible();

    await expect(
      page.getByTestId("public-home").getByText("Pricing", { exact: true }),
    ).toHaveCount(0);
    await expect(page.getByText("See how it works")).toHaveCount(0);
    await expect(page.getByText("All systems operational")).toHaveCount(0);
    await expect(page.getByText("Stay updated")).toHaveCount(0);
    await expect(page.getByText("Get started", { exact: false })).toHaveCount(0);

    await page.getByTestId("v3-cta-explore-products").click();
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.getByTestId("products-index")).toBeVisible();

    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);
    await page.getByTestId("v3-cta-talk-to-us").click();
    await expect(page).toHaveURL(/\/contact/);

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("landing-only chrome does not replace other marketing routes", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(page.getByTestId("v3-landing-header")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /get started/i })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /switch to (dark|light) theme/i }),
    ).toBeVisible();

    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(page.getByRole("button", { name: /switch to .* theme/i })).toHaveCount(
      0,
    );
  });

  test("keyboard navigation, headings, reduced motion, and axe AA", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    const headingLevels = await page
      .locator("h1, h2, h3")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
    expect(headingLevels.filter((level) => level === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);
    expect(
      headingLevels.every((level, index) => {
        if (index === 0) return true;
        return level - headingLevels[index - 1] <= 1;
      }),
    ).toBeTruthy();

    const results = await new AxeBuilder({ page })
      .include('[data-testid="public-home"]')
      .include('[data-testid="v3-landing-header"]')
      .include('[data-testid="v3-landing-footer"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const blocking = results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? ""),
    );
    expect(blocking, blocking.map((v) => `${v.id}: ${v.help}`).join("\n")).toEqual([]);
  });

  for (const viewport of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "mobile", width: 390, height: 844 },
  ] as const) {
    test(`${viewport.name} composition has no overflow and captures evidence`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
      await dismissCookieNotice(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await assertNoHorizontalOverflow(page);

      if (viewport.name === "mobile") {
        await expect(page.getByRole("navigation", { name: "Primary" })).toHaveCount(0);
        await page.locator("summary[aria-label='Open menu']").click();
        await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
      } else if (viewport.name === "desktop") {
        await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
      }

      await page.screenshot({
        path: path.join(evidenceDir, `landing-${viewport.name}-light.png`),
        fullPage: true,
      });
    });
  }

  test("landing TTFB stays off the catalogue-slow path", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const started = Date.now();
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    const elapsed = Date.now() - started;
    expect(response?.ok()).toBeTruthy();
    const nav = await page.evaluate(() => {
      const entry = performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined;
      return {
        ttfbMs: entry ? Math.round(entry.responseStart) : null,
        dclMs: entry ? Math.round(entry.domContentLoadedEventEnd) : null,
      };
    });
    expect(elapsed, `second-load domcontentloaded ${elapsed}ms`).toBeLessThan(5_000);
    await expect(page.getByTestId("public-home")).toBeVisible();
    expect(nav.ttfbMs === null || nav.ttfbMs < 3_000).toBeTruthy();
  });
});
