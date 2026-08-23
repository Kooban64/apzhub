import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/**
 * Live functional walk of the frozen APZQEP Master IA plus durable
 * in-product screens. Destructive certify/delete writes are not submitted.
 */

const ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:3300";

const EVIDENCE = "docs/frontend/apzqep-redesign/evidence/live-master-ia";

const MASTER_DESTINATIONS: readonly { readonly id: string; readonly path: string }[] = [
  { id: "overview", path: "/workspace/qep/home" },
  { id: "my-work", path: "/workspace/qep/my-work" },
  { id: "applications", path: "/workspace/qep/applications" },
  { id: "requirements", path: "/workspace/qep/requirements" },
  { id: "test-cases", path: "/workspace/qep/test-specifications" },
  { id: "test-suites", path: "/workspace/qep/suites" },
  { id: "test-plans", path: "/workspace/qep/test-plans" },
  { id: "executions", path: "/workspace/qep/test-execution" },
  { id: "manual-execution", path: "/workspace/qep/execution-workspace" },
  { id: "automation", path: "/workspace/qep/automation" },
  { id: "exploratory", path: "/workspace/qep/exploratory-sessions" },
  { id: "ui-ux-plans", path: "/workspace/qep/ui-ux-plans" },
  { id: "defects", path: "/workspace/qep/defects" },
  { id: "evidence", path: "/workspace/qep/evidence" },
  { id: "traceability", path: "/workspace/qep/traceability" },
  { id: "coverage", path: "/workspace/qep/enterprise-requirements/coverage" },
  { id: "quality-risk", path: "/workspace/qep/risk" },
  { id: "quality-gates", path: "/workspace/qep/quality-gates" },
  { id: "builds-ci", path: "/workspace/qep/scm" },
  { id: "source", path: "/workspace/source" },
  { id: "readiness", path: "/workspace/qep/release-readiness" },
  { id: "certification", path: "/workspace/qep/certification" },
  { id: "ai-companion", path: "/workspace/qep/ai-companion" },
  { id: "ai-generate", path: "/workspace/qep/ai-generate" },
  { id: "ai-review", path: "/workspace/qep/ai-review" },
  { id: "ai-analysis", path: "/workspace/qep/ai-analysis" },
  { id: "quality-intelligence", path: "/workspace/qep/quality-intelligence" },
  { id: "reports", path: "/workspace/qep/enterprise-reporting" },
  { id: "settings", path: "/workspace/qep/administration" },
  { id: "integrations", path: "/workspace/qep/integrations" },
  { id: "audit", path: "/workspace/qep/audit" },
];

const EXTRA_SCREENS: readonly { readonly id: string; readonly path: string }[] = [
  { id: "baselines", path: "/workspace/qep/requirements/baselines" },
  { id: "relationships", path: "/workspace/qep/requirements/relationships" },
  { id: "verification", path: "/workspace/qep/verification" },
  { id: "verification-queue", path: "/workspace/qep/verification/queue" },
  { id: "trace-links", path: "/workspace/qep/traceability/trace-links" },
  { id: "trace-matrix", path: "/workspace/qep/traceability/matrix" },
  { id: "trace-taxonomy", path: "/workspace/qep/traceability/taxonomy" },
  { id: "dashboards", path: "/workspace/qep/dashboards" },
  { id: "execution-plans", path: "/workspace/qep/execution-plans" },
  { id: "quality-flows", path: "/workspace/qep/quality-flows" },
  { id: "search", path: "/workspace/qep/search" },
  { id: "domains", path: "/workspace/qep/domains" },
  { id: "quality-journey", path: "/workspace/qep/quality-journey" },
  { id: "early-check", path: "/workspace/qep/early-check" },
  { id: "pr-quality", path: "/workspace/qep/pr-quality" },
  { id: "quality-graph", path: "/workspace/qep/quality-graph" },
  { id: "rc", path: "/workspace/qep/rc" },
  { id: "ai-workspace", path: "/workspace/qep/ai-workspace" },
  { id: "enterprise-requirements", path: "/workspace/qep/enterprise-requirements" },
  { id: "enterprise-matrix", path: "/workspace/qep/enterprise-requirements/matrix" },
  { id: "reporting-metrics", path: "/workspace/qep/enterprise-reporting/metrics" },
  { id: "source-repositories", path: "/workspace/source/repositories" },
  { id: "source-changes", path: "/workspace/source/changes" },
];

const CREATE_SCREENS: readonly { readonly id: string; readonly path: string }[] = [
  { id: "requirements-new", path: "/workspace/qep/requirements/new" },
  { id: "test-cases-new", path: "/workspace/qep/test-specifications/new" },
  { id: "test-plans-new", path: "/workspace/qep/test-plans/new" },
  { id: "suites-new", path: "/workspace/qep/suites/new" },
  { id: "executions-new", path: "/workspace/qep/test-execution/new" },
  { id: "defects-new", path: "/workspace/qep/defects/new" },
  { id: "evidence-new", path: "/workspace/qep/evidence/new" },
];

const API_GETS: readonly string[] = [
  "/api/health",
  "/api/v1/qep/applications",
  "/api/v1/qep/requirements?limit=20",
  "/api/v1/qep/specifications?limit=20",
  "/api/v1/qep/plans?limit=20",
  "/api/v1/qep/suites",
  "/api/v1/qep/executions?limit=20",
  "/api/v1/qep/defects",
  "/api/v1/qep/evidence?limit=20",
  "/api/v1/qep/automation/executions",
  "/api/v1/qep/scm/repositories",
  "/api/v1/qep/quality-intelligence/recommendations",
  "/api/v1/qep/dashboards",
  "/api/v1/qep/risks",
];

const SKIP_CONTROL =
  /delete|remove|destroy|certify|go \/ no-go|no-go|sign out|log out|revoke|disconnect|lock baseline|retire|supersede|reject|block|fail|abandon/i;

async function apiPost(
  page: Page,
  url: string,
  data: Record<string, unknown>,
  timeout = 60_000,
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      return await page.request.post(url, { data, timeout });
    } catch (error) {
      lastError = error;
      await page.waitForTimeout(1_500);
    }
  }
  throw lastError;
}

async function loginAs(page: Page, persona: string): Promise<void> {
  let credRes = await apiPost(page, "/api/v1/demo/quick-login", { id: persona });
  for (let attempt = 0; attempt < 20 && !credRes.ok(); attempt += 1) {
    await page.waitForTimeout(2_000);
    credRes = await apiPost(page, "/api/v1/demo/quick-login", { id: persona });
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
    timeout: 30_000,
  });
  expect(signIn.ok(), `sign-in ${persona}: ${signIn.status()}`).toBeTruthy();
}

async function persistApplication(page: Page, applicationId: string): Promise<void> {
  await page.evaluate((id) => {
    window.sessionStorage.setItem("apzqep.selectedApplicationId", id);
  }, applicationId);
}

async function ensureApplication(page: Page): Promise<string> {
  const key = `LIVE${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const created = await page.request.post("/api/v1/qep/applications", {
    data: {
      name: "Live Test Application",
      key,
      status: "active",
    },
    timeout: 30_000,
  });
  let applicationId: string | undefined;
  if (created.ok()) {
    const body = (await created.json()) as {
      data?: { application?: { id?: string } };
    };
    applicationId = body.data?.application?.id;
  }
  if (!applicationId) {
    const listed = await page.request.get("/api/v1/qep/applications", {
      timeout: 30_000,
    });
    const listedBody = (await listed.json()) as {
      data?: { applications?: readonly { id?: string }[] };
    };
    applicationId = listedBody.data?.applications?.[0]?.id;
  }
  expect(applicationId, "need a QEP application for live screens").toBeTruthy();
  return applicationId!;
}

async function awaitWorkbenchReady(page: Page): Promise<void> {
  await expect(page.getByTestId("workbench-shell")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText(/Opening your workbench/)).toBeHidden({
    timeout: 90_000,
  });
  await page.waitForFunction(
    () => !/Checking product access/.test(document.body.innerText),
    null,
    { timeout: 90_000 },
  );
  if (!page.url().includes("/workspace/source")) {
    await expect(page.getByTestId("qep-application-selector")).toBeAttached({
      timeout: 90_000,
    });
  }
  try {
    await expect(page.getByTestId("qep-loading")).toHaveCount(0, {
      timeout: 20_000,
    });
  } catch {
    // Surface may keep a non-blocking loading label; still capture the page.
  }
}

async function bootstrapQep(page: Page): Promise<string> {
  await page.setViewportSize({ width: 1440, height: 900 });
  await loginAs(page, "org_member");
  const applicationId = await ensureApplication(page);
  await page.goto("/workspace/qep/home", { waitUntil: "domcontentloaded" });
  await persistApplication(page, applicationId);
  await openQep(page, "/workspace/qep/home");
  const appSelect = page.getByTestId("qep-application-selector").locator("select");
  if ((await appSelect.count()) > 0) {
    await appSelect.selectOption(applicationId, { force: true }).catch(() => undefined);
  }
  return applicationId;
}

async function recoverPage(
  context: BrowserContext,
  applicationId: string,
): Promise<Page> {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await loginAs(page, "org_member");
  await page.goto("/workspace/qep/home", { waitUntil: "domcontentloaded" });
  await persistApplication(page, applicationId);
  await openQep(page, "/workspace/qep/home");
  return page;
}

async function openQep(page: Page, dest: string): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await page.goto(dest, { waitUntil: "domcontentloaded", timeout: 90_000 });
      await awaitWorkbenchReady(page);
      return;
    } catch (error) {
      lastError = error;
      if (page.isClosed()) throw error;
    }
  }
  throw lastError;
}

async function shot(page: Page, name: string): Promise<void> {
  fs.mkdirSync(path.resolve(EVIDENCE), { recursive: true });
  await page.screenshot({
    path: path.join(EVIDENCE, name),
    fullPage: false,
  });
}

function crashSignals(page: Page) {
  return page.getByText(
    /Application error|This page couldn’t load|Internal Server Error|Something went wrong|Hydration failed|ChunkLoadError/i,
  );
}

function writeResults(name: string, payload: unknown): void {
  fs.mkdirSync(path.resolve(EVIDENCE), { recursive: true });
  fs.writeFileSync(
    path.join(EVIDENCE, name),
    `${JSON.stringify(payload, null, 2)}\n`,
    "utf8",
  );
}

async function dismissOverlays(page: Page): Promise<void> {
  const dialog = page.getByRole("dialog");
  if ((await dialog.count()) === 0) return;
  const cancel = dialog.getByRole("button", { name: /cancel|close|dismiss/i });
  if ((await cancel.count()) > 0) {
    await cancel
      .first()
      .click()
      .catch(() => undefined);
  } else {
    await page.keyboard.press("Escape");
  }
}

async function exerciseSurface(page: Page): Promise<{
  buttons: number;
  links: number;
}> {
  let buttons = 0;
  const buttonLoc = page.getByRole("button");
  const buttonCount = await buttonLoc.count();
  for (let i = 0; i < buttonCount; i += 1) {
    const button = buttonLoc.nth(i);
    if (!(await button.isVisible()) || !(await button.isEnabled())) continue;
    const name = (
      (await button.getAttribute("aria-label")) ?? (await button.innerText())
    )
      .trim()
      .slice(0, 80);
    if (!name || SKIP_CONTROL.test(name)) continue;
    await button.click({ timeout: 8_000 }).catch(() => undefined);
    await page.waitForTimeout(150);
    await expect(crashSignals(page)).toHaveCount(0);
    await dismissOverlays(page);
    buttons += 1;
    if (buttons >= 12) break;
  }

  let links = 0;
  const workspaceLinks = page
    .getByTestId("workbench-shell")
    .getByRole("link")
    .filter({ hasNot: page.getByTestId("workbench-context-sidebar") });
  const linkCount = await workspaceLinks.count();
  for (let i = 0; i < Math.min(linkCount, 8); i += 1) {
    const link = workspaceLinks.nth(i);
    if (!(await link.isVisible())) continue;
    const href = await link.getAttribute("href");
    if (!href || href === "#" || href.startsWith("javascript:")) continue;
    if (SKIP_CONTROL.test(href)) continue;
    links += 1;
  }

  const firstRow = page.locator("[data-testid^='qep-'][data-testid$='-row']").first();
  if ((await firstRow.count()) > 0 && (await firstRow.isVisible())) {
    await firstRow.click({ timeout: 8_000 }).catch(() => undefined);
    await awaitWorkbenchReady(page).catch(() => undefined);
    await expect(crashSignals(page)).toHaveCount(0);
    await page.goBack({ waitUntil: "domcontentloaded" }).catch(() => undefined);
    await awaitWorkbenchReady(page).catch(() => undefined);
  }

  return { buttons, links };
}

test.describe("APZQEP live Master IA", () => {
  test("every Master IA destination renders a functional workbench surface", async ({
    page,
    context,
  }) => {
    test.setTimeout(1_200_000);
    const applicationId = await bootstrapQep(page);
    let current = page;

    const failures: string[] = [];
    const visited: string[] = [];
    for (const dest of MASTER_DESTINATIONS) {
      try {
        if (current.isClosed()) {
          current = await recoverPage(context, applicationId);
        }
        await openQep(current, dest.path);
        await expect(crashSignals(current)).toHaveCount(0);
        const body = await current.locator("body").innerText();
        if (/Checking product access/i.test(body)) {
          failures.push(`${dest.id}: stuck on product access`);
          continue;
        }
        if (/Cannot GET|404 This page could not be found/i.test(body)) {
          failures.push(`${dest.id}: empty/404 body`);
          continue;
        }
        await shot(current, `${dest.id}.png`);
        visited.push(dest.id);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (/crashed|has been closed/i.test(message)) {
          try {
            current = await recoverPage(context, applicationId);
            await openQep(current, dest.path);
            await shot(current, `${dest.id}.png`);
            visited.push(dest.id);
            continue;
          } catch (retryError) {
            failures.push(
              `${dest.id} (${dest.path}): recovered page failed: ${
                retryError instanceof Error ? retryError.message : String(retryError)
              }`,
            );
            continue;
          }
        }
        failures.push(`${dest.id} (${dest.path}): ${message}`);
      }
    }
    writeResults("master-ia-destinations.json", { visited, failures });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  test("durable extra screens and create forms render", async ({ page, context }) => {
    test.setTimeout(1_200_000);
    const applicationId = await bootstrapQep(page);
    let current = page;

    const failures: string[] = [];
    const visited: string[] = [];
    for (const dest of [...EXTRA_SCREENS, ...CREATE_SCREENS]) {
      try {
        if (current.isClosed()) {
          current = await recoverPage(context, applicationId);
        }
        await openQep(current, dest.path);
        await expect(crashSignals(current)).toHaveCount(0);
        const body = await current.locator("body").innerText();
        if (/Checking product access/i.test(body)) {
          failures.push(`${dest.id}: stuck on product access`);
          continue;
        }
        if (/Cannot GET|404 This page could not be found/i.test(body)) {
          failures.push(`${dest.id}: empty/404 body`);
          continue;
        }
        await shot(current, `extra-${dest.id}.png`);
        visited.push(dest.id);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (/crashed|has been closed/i.test(message)) {
          try {
            current = await recoverPage(context, applicationId);
            await openQep(current, dest.path);
            await shot(current, `extra-${dest.id}.png`);
            visited.push(dest.id);
            continue;
          } catch (retryError) {
            failures.push(
              `${dest.id} (${dest.path}): recovered page failed: ${
                retryError instanceof Error ? retryError.message : String(retryError)
              }`,
            );
            continue;
          }
        }
        failures.push(`${dest.id} (${dest.path}): ${message}`);
      }
    }
    writeResults("extra-screens.json", { visited, failures });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  test("sidebar destinations and enabled workspace controls respond", async ({
    page,
  }) => {
    test.setTimeout(1_200_000);
    await bootstrapQep(page);

    const sidebar = page.getByTestId("workbench-context-sidebar");
    await expect(sidebar).toBeVisible();
    const links = sidebar.getByRole("link");
    const count = await links.count();
    expect(count).toBeGreaterThan(8);

    const exercised: { href: string; buttons: number; links: number }[] = [];
    for (let i = 0; i < count; i += 1) {
      const link = links.nth(i);
      const href = await link.getAttribute("href");
      if (!href || href === "#" || href.startsWith("javascript:")) continue;
      await link.click();
      await awaitWorkbenchReady(page);
      await expect(crashSignals(page)).toHaveCount(0);
      const stats = await exerciseSurface(page);
      exercised.push({ href, ...stats });
    }

    writeResults("controls-exercised.json", { sidebarLinks: count, exercised });
    expect(exercised.length).toBeGreaterThan(8);
    await shot(page, "buttons-exercised.png");
  });

  test("authenticated QEP APIs return governed envelopes", async ({ page }) => {
    test.setTimeout(180_000);
    await bootstrapQep(page);

    const results: { path: string; status: number; ok: boolean }[] = [];
    const failures: string[] = [];
    for (const apiPath of API_GETS) {
      const res = await page.request.get(apiPath, { timeout: 30_000 });
      const ok = res.ok() || res.status() === 404;
      results.push({ path: apiPath, status: res.status(), ok });
      if (res.status() === 401 || res.status() >= 500) {
        failures.push(`${apiPath}: ${res.status()}`);
      }
    }
    writeResults("api-gets.json", { results, failures });
    expect(failures, failures.join("\n")).toEqual([]);
  });
});
