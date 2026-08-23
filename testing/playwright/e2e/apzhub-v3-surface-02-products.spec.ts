import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/surface-02");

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

test.describe("APZHUB V3 Surface 02 — product discovery", () => {
  test.setTimeout(120_000);

  test("renders locked discovery structure and pillar routes", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);

    await expect(page.getByTestId("products-index")).toBeVisible();
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(page.getByTestId("v3-landing-footer")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Choose what your organisation needs.",
      }),
    ).toBeVisible();

    await expect(
      page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link", { name: "Products", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await expect(page.getByRole("link", { name: "Explore APZPRD →" })).toHaveAttribute(
      "href",
      "/products/apzprd",
    );
    await expect(page.getByRole("link", { name: "Explore APZQEP →" })).toHaveAttribute(
      "href",
      "/products/apzqep",
    );
    await expect(page.getByRole("link", { name: "Explore APZPEN →" })).toHaveAttribute(
      "href",
      "/products/apzpen",
    );

    await expect(page.getByTestId("products-index").getByText("Documents")).toHaveCount(
      0,
    );
    await expect(
      page.getByTestId("products-index").getByText("Pricing", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByTestId("products-index").getByText("Marketplace"),
    ).toHaveCount(0);
    await expect(page.getByText("Start free trial")).toHaveCount(0);
    await expect(page.getByText("All systems operational")).toHaveCount(0);

    await page.getByTestId("v3-products-talk-to-us").click();
    await expect(page).toHaveURL(/\/contact/, { timeout: 60_000 });

    await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.getByRole("link", { name: "Explore APZPRD →" }).click();
    await expect(page).toHaveURL(/\/products\/apzprd$/);
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Run the work." }),
    ).toBeVisible();

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("V3 chrome covers Wave 1 pillar pages", async ({ page }) => {
    await page.goto("/products/apzqep", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Assure the quality." }),
    ).toBeVisible();
  });

  test("keyboard navigation, headings, reduced motion, and axe AA", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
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
      .include('[data-testid="products-index"]')
      .include('[data-testid="v3-landing-header"]')
      .include('[data-testid="v3-landing-footer"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const blocking = results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? ""),
    );
    expect(blocking, blocking.map((v) => `${v.id}: ${v.help}`).join("\n")).toEqual([]);
  });

  test("neutral palette — no decorative pillar colours", async ({ page }) => {
    await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);

    const colors = await page
      .locator("[data-testid^='products-pillar-']")
      .evaluateAll((cards) =>
        cards.map((card) => {
          const style = getComputedStyle(card);
          return {
            bg: style.backgroundColor,
            border: style.borderColor,
          };
        }),
      );
    expect(colors).toHaveLength(3);
    for (const color of colors) {
      expect(color.bg).toBe("rgb(255, 255, 255)");
      expect(color.border).toBe("rgb(226, 232, 240)");
    }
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
      await page.goto("/products", { waitUntil: "domcontentloaded", timeout: 60_000 });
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
        path: path.join(evidenceDir, `products-${viewport.name}-light.png`),
        fullPage: true,
      });
    });
  }
});
