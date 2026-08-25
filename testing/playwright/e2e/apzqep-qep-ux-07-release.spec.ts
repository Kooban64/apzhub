import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIResponse, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/qep-ux-07");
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
  let credRes = await page.request.post("/api/v1/demo/quick-login", {
    data: { id: persona },
  });
  for (let attempt = 0; attempt < 20 && !credRes.ok(); attempt += 1) {
    await page.waitForTimeout(2_000);
    credRes = await page.request.post("/api/v1/demo/quick-login", {
      data: { id: persona },
    });
  }
  expect(credRes.ok(), `quick-login ${persona}: ${credRes.status()}`).toBeTruthy();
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
  fs.mkdirSync(evidenceDir, { recursive: true });
  await hideRuntimeOverlays(page);
  await page.screenshot({
    path: path.join(evidenceDir, name),
    fullPage: false,
  });
}

async function openRelease(page: Page) {
  await page.goto("/workspace/qep/release", { waitUntil: "domcontentloaded" });
  await dismissCookieNotice(page);
  await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByTestId("qep-release")).toBeVisible({ timeout: 90_000 });
}

async function createdId(
  res: APIResponse,
  pick: (body: Record<string, unknown>) => string | undefined,
): Promise<string> {
  const raw = await res.text();
  expect(res.ok(), raw).toBeTruthy();
  const parsed = JSON.parse(raw) as { data?: Record<string, unknown> };
  const id = pick((parsed.data ?? {}) as Record<string, unknown>);
  expect(id).toBeTruthy();
  return id!;
}

async function selectApplication(page: Page, applicationId: string): Promise<void> {
  await page.evaluate((id) => {
    window.sessionStorage.setItem("apzqep.selectedApplicationId", id);
  }, applicationId);
  const appSelect = page.getByTestId("qep-application-selector").locator("select");
  await expect(appSelect).toBeAttached({ timeout: 90_000 });
  await appSelect.selectOption(applicationId, { force: true });
}

/**
 * Seed a gate-derived `ready` posture via existing Phase 6 APIs.
 * Creates Application + Environment + blocking gate + passing evaluation.
 * Does not alter Release presentation code.
 */
async function seedReadyPosture(page: Page): Promise<{
  readonly applicationId: string;
  readonly applicationName: string;
}> {
  const key = `UX07${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const applicationName = `Release Ready Seed ${key}`;

  const appRes = await page.request.post("/api/v1/qep/applications", {
    data: { name: applicationName, key, status: "active" },
  });
  const applicationId = await createdId(
    appRes,
    (data) => (data.application as { id?: string } | undefined)?.id,
  );

  const envRes = await page.request.post(
    `/api/v1/qep/applications/${encodeURIComponent(applicationId)}/environments`,
    { data: { name: "QA", category: "test" } },
  );
  const environmentId = await createdId(
    envRes,
    (data) => (data.item as { id?: string } | undefined)?.id,
  );

  // Warm assurance routes (same pattern as Phase 6).
  await page.request.get("/api/v1/qep/quality-gates?applicationId=warmup");

  const gateRes = await page.request.post("/api/v1/qep/quality-gates", {
    data: {
      applicationId,
      name: "No unresolved blocking risks",
      description: "UX-07 ready-posture seed gate",
      gateType: "blocking",
      conditionKind: "unresolved_blocking_risks",
      conditionValue: 0,
    },
  });
  const gateId = await createdId(
    gateRes,
    (data) => (data.gate as { id?: string } | undefined)?.id,
  );

  const evalRes = await page.request.post(
    `/api/v1/qep/quality-gates/${encodeURIComponent(gateId)}/evaluate`,
    {
      data: {
        applicationId,
        environmentId,
        changeEventId: `${key}-ready`,
      },
    },
  );
  const evalBody = (await evalRes.json()) as {
    data?: { evaluation?: { result?: string } };
  };
  expect(evalRes.ok(), JSON.stringify(evalBody)).toBeTruthy();
  expect(evalBody.data?.evaluation?.result).toBe("passed");

  const readiness = await page.request.get(
    `/api/v1/qep/readiness?applicationId=${encodeURIComponent(applicationId)}`,
  );
  const readinessBody = (await readiness.json()) as {
    data?: { posture?: string };
  };
  expect(readiness.ok(), JSON.stringify(readinessBody)).toBeTruthy();
  expect(readinessBody.data?.posture).toBe("ready");

  return { applicationId, applicationName };
}

function assertNoReadyToReleaseClaim(text: string) {
  // Negated scope copy ("not Ready to release") is required and must remain.
  // Only forbid an affirmative Ready-to-release claim.
  const withoutNegatedReady = text.replace(/\bnot\s+Ready to release\b/gi, "");
  expect(withoutNegatedReady).not.toMatch(/ready to release/i);
  expect(text).not.toMatch(/quality score/i);
  expect(text).not.toMatch(/completeness/i);
  expect(text).not.toMatch(/traffic light/i);
  expect(text).not.toMatch(/production authorisation granted/i);
}

test.describe("QEP-UX-07 Constrained Release", () => {
  test("Application: None is truthful and composition stays coherent on desktop", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openRelease(page);

    await expect(page.getByTestId("qep-release-question")).toContainText(
      "What recorded release information exists",
    );
    await expect(page.getByTestId("qep-release-distinction")).toContainText(
      "not Not Ready",
    );
    await expect(
      page.getByTestId("product-workspace-nav-qep-quality-gates"),
    ).toBeVisible();
    await expect(page.getByTestId("product-workspace-nav-qep-readiness")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-certification"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-qep-release-changes"),
    ).toBeVisible();

    const selector = page.getByTestId("qep-application-selector");
    const hasSelect = (await selector.locator("select").count()) > 0;
    if (!hasSelect) {
      await expect(selector).toContainText("Application: None");
      await expect(page.getByTestId("qep-release-choose-application")).toBeVisible();
      await expect(page.getByTestId("qep-release-choose-application")).toContainText(
        "does not invent",
      );
      await capture(page, "01-qep-ux-07-release-none-desktop.png");
    } else {
      // Clear selection to certify the none state when applications already exist.
      await selector.locator("select").selectOption("");
      await expect(page.getByTestId("qep-release-choose-application")).toBeVisible({
        timeout: 30_000,
      });
      await expect(page.getByTestId("qep-release-choose-application")).toContainText(
        "does not invent",
      );
      await capture(page, "01-qep-ux-07-release-none-desktop.png");
    }

    const releaseText = await page.getByTestId("qep-release").innerText();
    assertNoReadyToReleaseClaim(releaseText);
  });

  test("seeded ready posture is Gate-derived and does not read as Ready to release", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // org_admin has portfolio/gate operate permissions required to seed readiness facts.
    await loginAs(page, "org_admin");

    const seeded = await seedReadyPosture(page);
    await openRelease(page);
    await selectApplication(page, seeded.applicationId);

    await expect(page.getByTestId("qep-release-authorised")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("qep-release-recorded")).toBeVisible();
    await expect(page.getByTestId("qep-release-readiness")).toBeVisible();
    await expect(page.getByTestId("qep-release-certification")).toBeVisible();
    await expect(page.getByTestId("qep-release-boundary")).toBeVisible();

    await expect(page.getByTestId("qep-release-readiness-headline")).toContainText(
      "Gate-derived posture: ready",
    );
    await expect(page.getByTestId("qep-release-readiness-scope")).toContainText(
      "not Ready to release",
    );
    await expect(page.getByTestId("qep-release-readiness-scope")).toContainText(
      "not Production-ready",
    );
    await expect(page.getByTestId("qep-release-readiness-scope")).toContainText(
      "not certification",
    );
    await expect(page.getByTestId("qep-release-readiness-scope")).toContainText(
      "not authority to ship",
    );

    await expect(page.getByTestId("qep-release-boundary")).toContainText(
      "cannot presently claim Ready, Not Ready",
    );
    await expect(page.getByTestId("qep-release-boundary")).toContainText(
      "Production authorisation",
    );

    const readinessBand = await page.getByTestId("qep-release-readiness").innerText();
    assertNoReadyToReleaseClaim(readinessBand);
    const releaseText = await page.getByTestId("qep-release").innerText();
    assertNoReadyToReleaseClaim(releaseText);

    await capture(page, "02-qep-ux-07-release-ready-desktop.png");

    await page.getByTestId("product-workspace-nav-qep-quality-gates").click();
    await expect(page).toHaveURL(/\/workspace\/qep\/quality-gates/);
  });

  test("tablet and mobile keep Release inside the APZHUB frame", async ({ page }) => {
    test.setTimeout(180_000);
    await loginAs(page, "org_member");

    await page.setViewportSize({ width: 768, height: 1024 });
    await openRelease(page);
    await expect(page.getByTestId("qep-release-question")).toBeVisible();
    await expect(page.getByTestId("qep-workspace-nav-primary")).toHaveCSS(
      "flex-wrap",
      "nowrap",
    );
    await capture(page, "03-qep-ux-07-release-tablet.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workspace/qep/release", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-release"),
    ).toBeVisible();
    await expect(page.getByTestId("qep-release")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "04-qep-ux-07-release-mobile.png");
  });

  test("Release requires authentication", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/workspace/qep/release", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);
  });

  test("Release body has no serious accessibility violations", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAs(page, "org_member");
    await openRelease(page);
    const results = await new AxeBuilder({ page })
      .include('[data-testid="qep-release"]')
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});
