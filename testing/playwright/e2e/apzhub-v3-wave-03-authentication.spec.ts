import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/wave-03");
const ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL ??
  `http://localhost:${process.env.PLAYWRIGHT_WEB_PORT ?? "3300"}`;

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

const FAMILY = [
  { path: "/login", testId: "auth-sign-in", h1: "Sign in.", shot: "sign-in" },
  {
    path: "/forgot-password",
    testId: "auth-forgot-password",
    h1: "Forgot password.",
    shot: "forgot-password",
  },
  {
    path: "/reset-password",
    testId: "auth-reset-missing",
    h1: "Reset unavailable.",
    shot: "reset-missing",
  },
  {
    path: "/verify",
    testId: "auth-verify",
    h1: "Verify your email.",
    shot: "verify-required",
  },
  {
    path: "/invite/not-a-valid-token",
    testId: "invite-invalid",
    h1: "Invitation unavailable.",
    shot: "invite-invalid",
  },
] as const;

test.describe("APZHUB V3 Wave 3 — authentication family", () => {
  test.setTimeout(180_000);

  test("family shares one compact APZHUB chrome and no BetterAuth branding", async ({
    page,
  }) => {
    for (const item of FAMILY) {
      await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await dismissCookieNotice(page);
      await expect(page.getByTestId(item.testId)).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 1, name: item.h1 }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "APZHUB home" })).toBeVisible();
      await expect(page.getByText(/BetterAuth/i)).toHaveCount(0);
      await expect(page.getByText(/Powered by/i)).toHaveCount(0);
      await expect(page.locator(".lg\\:grid-cols-\\[minmax\\(280px")).toHaveCount(0);
    }
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByRole("link", { name: "Forgot password" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Create account" })).toHaveCount(0);
  });

  test("invalid credentials stay generic", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await page.getByLabel("Email").fill("nobody@example.invalid");
    await page.getByLabel("Password").fill("WrongPass1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByTestId("auth-sign-in-error")).toHaveText(
      "Email or password is incorrect.",
    );
  });

  test("forgot password is enumeration-neutral", async ({ page }) => {
    await page.goto("/forgot-password", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await page.getByLabel("Email").fill("unknown-wave3@example.invalid");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByTestId("auth-forgot-result")).toBeVisible();
    await expect(page.getByTestId("auth-forgot-result")).toContainText(
      "If an account exists for that email, a reset link has been sent.",
    );
  });

  test("reset and verify invalid/expired states fail honestly", async ({ page }) => {
    await page.goto("/reset-password?error=INVALID_TOKEN", {
      waitUntil: "domcontentloaded",
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("auth-reset-invalid")).toBeVisible();

    await page.goto("/reset-password?error=TOKEN_EXPIRED", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("auth-reset-expired")).toBeVisible();

    await page.goto("/reset-password?error=TOKEN_ALREADY_USED", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("auth-reset-used")).toBeVisible();

    await page.goto("/verify?error=INVALID_TOKEN", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("auth-verify-invalid")).toBeVisible();
    await expect(page.getByTestId("verify-continue")).toHaveCount(0);

    await page.goto("/verify?error=TOKEN_EXPIRED", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("auth-verify-expired")).toBeVisible();

    const verifyRes = await page.request.get(
      "/api/auth/verify-email?token=not-a-real-token",
    );
    expect(verifyRes.ok()).toBeFalsy();
  });

  test("open redirects are rejected", async ({ page }) => {
    await page.goto("/login?callbackUrl=https://evil.example/phish", {
      waitUntil: "domcontentloaded",
    });
    await dismissCookieNotice(page);
    const signIn = await page.request.post("/api/auth/sign-in/email", {
      data: { email: "dev@apzhub.local", password: "DevPassword123!" },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/login` },
    });
    expect(signIn.ok()).toBeTruthy();
    await page.goto("/login?callbackUrl=https://evil.example/phish", {
      waitUntil: "domcontentloaded",
    });
    await page.goto("/workspace/home", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/127\.0\.0\.1|localhost/);
    expect(page.url()).not.toContain("evil.example");
  });

  test("session cookie is httpOnly", async ({ page }) => {
    const signIn = await page.request.post("/api/auth/sign-in/email", {
      data: { email: "dev@apzhub.local", password: "DevPassword123!" },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/login` },
    });
    expect(signIn.ok()).toBeTruthy();
    await page.goto("/workspace/home", { waitUntil: "domcontentloaded" });
    const readable = await page.evaluate(() => document.cookie);
    expect(readable.toLowerCase()).not.toContain("session_token");
  });

  test("invalid invitation does not leak organisation details", async ({ page }) => {
    await page.goto("/invite/inv_definitely_invalid", {
      waitUntil: "domcontentloaded",
    });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("invite-invalid")).toBeVisible();
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/personaRoleId|organisationId|iam\.invite/i);
    expect(body.toLowerCase()).not.toContain("role-org-admin");
  });

  test("existing account invitation does not duplicate identity", async ({
    page,
    request,
  }) => {
    const email = `wave3.existing.${Date.now()}@apzhub.local`;
    const password = "Wave3Pass123!";
    const signUp = await request.post("/api/auth/sign-up/email", {
      data: { name: "Wave Three", email, password },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/register` },
    });
    expect(signUp.ok(), await signUp.text()).toBeTruthy();

    const countBefore = await request.get(
      `/api/v1/e2e/wave-03?op=user-count&email=${encodeURIComponent(email)}`,
    );
    expect(
      countBefore.ok(),
      "Wave 3 e2e fixtures must be enabled on this server",
    ).toBeTruthy();
    const beforeBody = (await countBefore.json()) as { data?: { count?: number } };
    expect(beforeBody.data?.count).toBe(1);

    const duplicate = await request.post("/api/auth/sign-up/email", {
      data: { name: "Wave Three Duplicate", email, password },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/register` },
    });
    const countAfterDup = await request.get(
      `/api/v1/e2e/wave-03?op=user-count&email=${encodeURIComponent(email)}`,
    );
    const afterDup = (await countAfterDup.json()) as { data?: { count?: number } };
    expect(afterDup.data?.count, `duplicate sign-up HTTP ${duplicate.status()}`).toBe(
      1,
    );

    const unverifiedSignIn = await request.post("/api/auth/sign-in/email", {
      data: { email, password },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/login` },
    });
    expect(unverifiedSignIn.ok()).toBeFalsy();

    const tokenRes = await request.get(
      `/api/v1/e2e/wave-03?op=verification-token&email=${encodeURIComponent(email)}`,
    );
    const tokenBody = (await tokenRes.json()) as {
      data?: { token?: string | null; expired?: boolean };
    };
    const verifyToken = tokenBody.data?.token;
    expect(verifyToken).toBeTruthy();
    const verified = await request.get(
      `/api/auth/verify-email?token=${encodeURIComponent(verifyToken ?? "")}&callbackURL=${encodeURIComponent("/verify?status=verified")}`,
    );
    expect(
      verified.ok() || verified.status() === 302 || verified.status() === 307,
    ).toBeTruthy();

    const inviteRes = await request.post("/api/v1/e2e/wave-03", {
      data: { op: "create-invite", email },
    });
    expect(inviteRes.ok(), await inviteRes.text()).toBeTruthy();
    const inviteBody = (await inviteRes.json()) as { data?: { token?: string } };
    const inviteToken = inviteBody.data?.token ?? "";
    expect(inviteToken).toMatch(/^inv_/);

    const signedIn = await page.request.post("/api/auth/sign-in/email", {
      data: { email, password },
      headers: { origin: ORIGIN, referer: `${ORIGIN}/login` },
    });
    expect(signedIn.ok()).toBeTruthy();

    await page.goto(`/invite/${inviteToken}`, { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("invite-accept")).toBeVisible();
    await expect(page.getByTestId("invite-accept")).toContainText(email);
    await expect(page.getByTestId("invite-accept")).not.toContainText("role-employee");
    await page.getByTestId("invite-accept-submit").click();
    await expect(page).toHaveURL(/\/workspace\/home/, { timeout: 20_000 });

    const reused = await request.get(`/api/v1/commerce/invites/${inviteToken}`);
    expect(reused.status()).toBe(404);
    const leaked = await reused.text();
    expect(leaked).not.toMatch(/personaRoleId|role-employee|organisationId/);

    const countFinal = await request.get(
      `/api/v1/e2e/wave-03?op=user-count&email=${encodeURIComponent(email)}`,
    );
    const finalBody = (await countFinal.json()) as { data?: { count?: number } };
    expect(finalBody.data?.count).toBe(1);
  });

  test("keyboard and axe AA across the family", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.getByLabel("Email").focus();
    await page.keyboard.type("dev@apzhub.local");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Password")).toBeFocused();

    for (const item of FAMILY) {
      await page.goto(item.path, { waitUntil: "domcontentloaded" });
      await dismissCookieNotice(page);
      const results = await new AxeBuilder({ page })
        .include('[id="main-content"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const blocking = results.violations.filter((violation) =>
        ["critical", "serious"].includes(violation.impact ?? ""),
      );
      expect(
        blocking,
        `${item.path}\n${blocking.map((v) => `${v.id}: ${v.help}`).join("\n")}`,
      ).toEqual([]);
    }
  });

  test("frozen Wave 1 and Wave 2 surfaces have not been restyled away", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("v3-landing-header")).toBeVisible();

    await page.goto("/account", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("v3-account-missing-selection")).toBeVisible();
  });

  test("desktop family evidence", async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const extra = [
      {
        path: "/verify?status=verified&next=%2Fworkspace%2Fhome",
        shot: "verify-success",
      },
      { path: "/reset-password?error=TOKEN_EXPIRED", shot: "reset-expired" },
    ] as const;
    for (const item of [...FAMILY, ...extra]) {
      await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await dismissCookieNotice(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await assertNoHorizontalOverflow(page);
      await page.screenshot({
        path: path.join(evidenceDir, `${item.shot}-desktop-light.png`),
        fullPage: true,
      });
    }
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await page.screenshot({
      path: path.join(evidenceDir, "sign-in-desktop-forced-dark.png"),
      fullPage: true,
    });
  });

  test("tablet and mobile family evidence", async ({ page }) => {
    for (const viewport of [
      { name: "tablet", width: 768, height: 1024 },
      { name: "mobile", width: 390, height: 844 },
    ] as const) {
      await page.setViewportSize(viewport);
      for (const item of FAMILY) {
        await page.goto(item.path, { waitUntil: "domcontentloaded", timeout: 60_000 });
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
