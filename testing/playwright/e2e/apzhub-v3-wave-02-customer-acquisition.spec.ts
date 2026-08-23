import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/wave-02");
const CART = "package=pkg.apzqep.starter&plan=plan.business&seats=1";

async function dismissCookieNotice(page: Page) {
  const notice = page.getByRole("region", { name: "Cookie notice" });
  if (await notice.isVisible().catch(() => false)) {
    await notice.getByRole("button", { name: "Got it" }).click();
  }
}

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

test.describe("APZHUB V3 Wave 2 — customer acquisition", () => {
  test.setTimeout(180_000);

  test("selection preserves cart into /account, not generic /register", async ({
    page,
  }) => {
    await page.goto(`/selection?${CART}`, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    });
    await dismissCookieNotice(page);
    const continueLink = page.getByTestId("v3-configure-continue");
    await expect(continueLink).toHaveAttribute("href", /\/account\?/);
    await continueLink.click();
    await expect(page).toHaveURL(/\/account\?/);
    await expect(page.getByTestId("v3-account-page")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Create your APZHUB account.",
    );
    await expect(page.getByTestId("v3-acquisition-progress")).toBeVisible();
  });

  test("invalid commercial intent fails honestly", async ({ page }) => {
    await page.goto("/account", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("v3-account-missing-selection")).toBeVisible();
    await expect(page.getByTestId("register-submit")).toHaveCount(0);
  });

  test("existing-user path keeps organisation callback", async ({ page }) => {
    await page.goto(`/account?${CART}`, {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCookieNotice(page);
    const signIn = page
      .getByTestId("v3-account-page")
      .getByRole("link", { name: "Sign in" });
    await expect(signIn).toHaveAttribute(
      "href",
      /callbackUrl=.*onboarding%2Forganisation/,
    );
  });

  test("checkout follows quote authority and never invents payment", async ({
    page,
    request,
  }) => {
    const quoteRes = await request.post("/api/v1/commerce/quote", {
      data: {
        packageIds: ["pkg.apzqep.starter"],
        seats: 1,
        countryCode: "ZA",
      },
    });
    expect(quoteRes.ok()).toBeTruthy();
    const quoteBody = (await quoteRes.json()) as {
      data?: {
        quote?: { ok: boolean; code?: string; totalCents?: number; currency?: string };
      };
    };
    const quote = quoteBody.data?.quote;

    await page.goto(`/pricing/checkout?${CART}`, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("v3-checkout-page")).toBeVisible();
    await expect(page.getByText(/PayFast/i)).toHaveCount(0);

    if (quote && quote.ok === false && quote.code === "pricing_unavailable") {
      await expect(page.getByTestId("v3-checkout-pricing-unavailable")).toBeVisible();
      await expect(page.getByTestId("checkout-start-trial")).toHaveCount(0);
      await expect(page.getByTestId("payfast-checkout-form")).toHaveCount(0);
      await expect(
        page.getByRole("link", { name: "Talk to us" }).first(),
      ).toBeVisible();
    } else {
      expect(quote?.ok).toBe(true);
      await expect(page.getByTestId("checkout-start-trial")).toBeVisible();
      await expect(page.getByTestId("payfast-checkout-form")).toHaveCount(0);
      await expect(page.getByTestId("v3-checkout-pricing-unavailable")).toHaveCount(0);
    }
  });

  test("cancelled payment does not claim success", async ({ page }) => {
    await page.goto("/checkout/fail?payfast=cancel", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("checkout-fail")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Payment cancelled." }),
    ).toBeVisible();
    await expect(page.getByText(/Nothing was activated/)).toBeVisible();
  });

  test("organisation and success screens use V3 chrome", async ({ page }) => {
    await page.goto(`/onboarding/organisation?${CART}`, {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Create your organisation.",
    );

    await page.goto("/checkout/success", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await expect(page.getByTestId("checkout-success")).toBeVisible();
    await expect(page.getByTestId("checkout-continue-setup")).toHaveAttribute(
      "href",
      "/workspace/home",
    );
  });

  test("frozen Wave 1 routes still render", async ({ page }) => {
    await page.goto("/products/apzqep", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await expect(
      page.getByRole("heading", { name: "Assure the quality." }),
    ).toBeVisible();
    await page.goto("/marketplace", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(
      page.getByRole("heading", { name: "Choose the right starting point." }),
    ).toBeVisible();
  });

  test("keyboard and axe AA on account page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/account?${CART}`, {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCookieNotice(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

    const results = await new AxeBuilder({ page })
      .include('[data-testid="v3-account-page"]')
      .include('[data-testid="v3-landing-header"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const blocking = results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? ""),
    );
    expect(blocking, blocking.map((v) => `${v.id}: ${v.help}`).join("\n")).toEqual([]);
  });

  test("desktop journey evidence", async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const shots = [
      { path: `/selection?${CART}`, file: "selection" },
      { path: `/account?${CART}`, file: "account" },
      { path: `/onboarding/organisation?${CART}`, file: "organisation" },
      { path: `/pricing/checkout?${CART}`, file: "checkout-plan" },
      { path: "/checkout/fail?payfast=cancel", file: "payment-cancelled" },
      { path: "/checkout/success", file: "success" },
      { path: "/onboarding/welcome", file: "welcome" },
    ] as const;
    for (const shot of shots) {
      await page.goto(shot.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
      await dismissCookieNotice(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (shot.file === "checkout-plan") {
        await expect(
          page
            .getByTestId("checkout-start-trial")
            .or(page.getByTestId("v3-checkout-pricing-unavailable")),
        ).toBeVisible();
      }
      await assertNoHorizontalOverflow(page);
      await page.screenshot({
        path: path.join(evidenceDir, `${shot.file}-desktop-light.png`),
        fullPage: true,
      });
    }
  });

  test("tablet and mobile representative pages", async ({ page }) => {
    for (const viewport of [
      { name: "tablet", width: 768, height: 1024 },
      { name: "mobile", width: 390, height: 844 },
    ] as const) {
      await page.setViewportSize(viewport);
      for (const item of [
        { path: `/account?${CART}`, file: "account" },
        { path: `/pricing/checkout?${CART}`, file: "checkout-plan" },
      ]) {
        await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
        await dismissCookieNotice(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.screenshot({
          path: path.join(evidenceDir, `${item.file}-${viewport.name}-light.png`),
          fullPage: true,
        });
      }
    }
  });
});
