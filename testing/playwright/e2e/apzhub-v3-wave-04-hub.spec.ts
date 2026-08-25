import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const evidenceDir = path.resolve(process.cwd(), "docs/v3/evidence/wave-04");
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
    fullPage: true,
  });
}

async function gotoHome(page: Page) {
  await page.goto("/workspace/home", { waitUntil: "domcontentloaded" });
  await dismissCookieNotice(page);
  await expect(page.getByTestId("workbench-shell")).toBeVisible({
    timeout: 120_000,
  });
  await expect(page.getByTestId("apzhub-hub-home")).toBeVisible({
    timeout: 90_000,
  });
}

async function restoreDemoMemberAccess(page: Page): Promise<void> {
  await loginAs(page, "org_admin");
  const peopleRes = await page.request.get("/api/v1/organisation-admin/people");
  const peopleBody = (await peopleRes.json()) as {
    data?: { users?: readonly { userId?: string; email?: string }[] };
  };
  const member = peopleBody.data?.users?.find((u) =>
    (u.email ?? "").includes("member@demo-org.local"),
  );
  const accessRes = await page.request.get("/api/v1/organisation-admin/access");
  const accessBody = (await accessRes.json()) as {
    data?: {
      orgProducts?: readonly {
        productKey: string;
        roles: readonly { roleId: string }[];
      }[];
    };
  };
  if (!member?.userId || !accessBody.data?.orgProducts?.length) return;
  await page.request.patch(
    `/api/v1/organisation-admin/people/${encodeURIComponent(member.userId)}`,
    {
      data: {
        assignments: accessBody.data.orgProducts
          .map((product) => ({
            productKey: product.productKey,
            roleId: product.roles[0]?.roleId ?? null,
          }))
          .filter((row) => row.roleId),
      },
    },
  );
}

test.describe("APZHUB V3 Wave 4 — authenticated Hub", () => {
  test.setTimeout(240_000);

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    await restoreDemoMemberAccess(page);
    await page.close();
  }, 120_000);

  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage();
    await restoreDemoMemberAccess(page);
    await page.close();
  }, 120_000);

  test("employee Home is a simple Product launcher", async ({ page }) => {
    await loginAs(page, "org_member");
    await gotoHome(page);

    await expect(page.getByTestId("workbench-activity-rail")).toHaveAttribute(
      "data-rail-variant",
      "labeled",
    );
    await expect(page.getByTestId("hub-product-launcher")).toBeVisible();
    await expect(page.getByText(/System health/i)).toHaveCount(0);
    await expect(page.getByText(/quality score/i)).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByTestId("workbench-rail-productivity")).toHaveCount(0);

    await capture(page, "employee-home-desktop.png");
  });

  test("entering an entitled Product does not flatten it into the Hub", async ({
    page,
  }) => {
    await loginAs(page, "org_member");
    await gotoHome(page);
    const launch = page.getByTestId("hub-launch-projects");
    await expect(launch).toBeVisible();
    await launch.click();
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("Projects");
    await expect(page.getByTestId("workbench-activity-rail")).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await expect(page.getByText("No toolbar actions")).toHaveCount(0);
    await capture(page, "employee-product-entry.png");
  });

  test("Organisation Admin is separate from Platform Admin", async ({ page }) => {
    await loginAs(page, "org_admin");
    await page.goto("/organisation-admin", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("organisation-admin-shell")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("organisation-admin-nav-overview")).toBeVisible();
    await expect(page.getByTestId("organisation-admin-nav-people")).toBeVisible();
    await expect(page.getByTestId("organisation-admin-nav-access")).toBeVisible();
    await expect(page.getByTestId("organisation-admin-nav-subscription")).toBeVisible();
    await expect(page.getByText(/Provisioning/i)).toHaveCount(0);
    await capture(page, "org-admin-home.png");

    await page.goto("/workspace/home", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("apzhub-hub-home")).toBeVisible({
      timeout: 90_000,
    });
    await capture(page, "org-admin-hub-home.png");

    await page.goto("/organisation-admin/access", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("organisation-admin-access")).toBeVisible({
      timeout: 60_000,
    });
    await capture(page, "org-admin-access.png");

    const overview = await page.request.get("/api/v1/platform-admin/overview");
    expect(overview.status(), "org admin must not read platform admin").toBe(403);
  });

  test("ordinary employee cannot open Organisation or Platform Admin", async ({
    page,
  }) => {
    await loginAs(page, "org_member");
    const orgPeople = await page.request.get("/api/v1/organisation-admin/people");
    expect(orgPeople.status()).toBe(403);
    await page.goto("/organisation-admin", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("organisation-admin-access-denied")).toBeVisible({
      timeout: 30_000,
    });
    await capture(page, "employee-org-admin-denied.png");
  });

  test("tablet and mobile Home remain usable", async ({ page }) => {
    await loginAs(page, "org_member");

    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoHome(page);
    await capture(page, "home-tablet.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workspace/home", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("apzhub-hub-home")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await capture(page, "home-mobile.png");
  });

  test("Home accessibility axe WCAG 2.2 AA", async ({ page }) => {
    await loginAs(page, "org_member");
    await gotoHome(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  test("frozen public marketing still serves", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await dismissCookieNotice(page);
    await expect(page.getByRole("link", { name: "APZHUB home" })).toBeVisible();
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("auth-sign-in")).toBeVisible();
  });

  test("Projects workspace uses APZHUB frame and in-workspace navigation", async ({
    page,
  }) => {
    await loginAs(page, "org_member");
    await page.goto("/workspace/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("Projects");
    await expect(page.getByTestId("product-workspace-nav")).toHaveAttribute(
      "data-presentation",
      "tabs",
    );
    await expect(page.getByTestId("workbench-activity-rail")).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("global-time-timer")).toHaveCount(0);
    await capture(page, "projects-workspace.png");
  });

  test("Analytics workspace stays inside the APZHUB frame", async ({ page }) => {
    await loginAs(page, "org_member");
    await page.goto("/workspace/analytics", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("Analytics");
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "analytics-workspace.png");
  });

  test("APZQEP workspace keeps the APZHUB rail", async ({ page }) => {
    await loginAs(page, "org_member");
    await page.goto("/workspace/qep", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("APZQEP");
    await expect(page.getByTestId("product-workspace-nav")).toHaveAttribute(
      "data-presentation",
      "qep",
    );
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-overview"),
    ).toBeVisible();
    await expect(
      page.getByTestId("product-workspace-nav-group-qep-sec-release"),
    ).toBeVisible();
    await expect(page.getByTestId("workbench-activity-rail")).toBeVisible();
    await expect(page.getByTestId("workbench-rail-quality")).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /Quality Command Centre/i }),
    ).toBeVisible({
      timeout: 90_000,
    });
    await capture(page, "qep-workspace.png");
  });

  test("APZPEN workspace keeps the APZHUB rail", async ({ page }) => {
    await loginAs(page, "org_member");
    await page.goto("/workspace/pen", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("APZPEN");
    await expect(page.getByTestId("workbench-activity-rail")).toBeVisible();
    await expect(page.getByTestId("workbench-context-sidebar")).toHaveCount(0);
    await capture(page, "pen-workspace.png");
  });

  test("mobile Product workspace uses one APZHUB nav", async ({ page }) => {
    await loginAs(page, "org_member");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/workspace/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("workbench-mobile-nav")).toBeVisible();
    await expect(page.getByTestId("workbench-mobile-nav")).toContainText("Home");
    await capture(page, "projects-workspace-mobile.png");
  });

  test("Time recording chrome stays in the Product; the header only shows a running timer", async ({
    page,
  }) => {
    await loginAs(page, "org_member");
    await page.goto("/workspace/time", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-chrome")).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByTestId("time-recording-bar")).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByTestId("global-time-timer")).toHaveCount(0);

    const start = page.getByTestId("time-recording-start");
    if ((await start.count()) === 0) {
      await page.goto("/workspace/projects", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("product-workspace-title")).toHaveText("Projects", {
        timeout: 30_000,
      });
      await expect(page.getByTestId("global-time-timer")).toHaveCount(0);
      return;
    }

    await start.click();
    await expect(page.getByTestId("global-time-timer")).toBeVisible({
      timeout: 30_000,
    });
    await page.goto("/workspace/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("product-workspace-title")).toHaveText("Projects", {
      timeout: 30_000,
    });
    await expect(page.getByTestId("global-time-timer")).toBeVisible();
    await page.getByTestId("global-time-stop").click();
    await expect(page.getByTestId("global-time-timer")).toHaveCount(0);
  });

  test("Organisation Product Access is person and product oriented", async ({
    page,
  }) => {
    await restoreDemoMemberAccess(page);
    await loginAs(page, "org_admin");
    await page.goto("/organisation-admin/access", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("organisation-admin-access")).toBeVisible({
      timeout: 90_000,
    });
    await page.getByText("member@demo-org.local").click();
    await expect(page.getByTestId("organisation-admin-person-access")).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByTestId("organisation-admin-nav-access")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("org-admin-product-card-projects")).toBeVisible();
    const projectsEnabled = page.getByTestId("org-admin-enabled-projects");
    if (!(await projectsEnabled.isChecked())) {
      await projectsEnabled.check();
    }
    await expect(projectsEnabled).toBeChecked();
    await expect(page.getByTestId("org-admin-role-projects")).toBeVisible();
    await capture(page, "org-admin-person-access.png");
  });

  test("direct URL without Product Access is denied", async ({ page }) => {
    await loginAs(page, "org_admin");
    const peopleRes = await page.request.get("/api/v1/organisation-admin/people");
    expect(peopleRes.ok()).toBeTruthy();
    const peopleBody = (await peopleRes.json()) as {
      data?: { users?: readonly { userId?: string; email?: string }[] };
    };
    const member = peopleBody.data?.users?.find((u) =>
      (u.email ?? "").includes("member@demo-org.local"),
    );
    expect(member?.userId, "Demo Org Member must appear in People").toBeTruthy();
    const accessRes = await page.request.get("/api/v1/organisation-admin/access");
    const accessBody = (await accessRes.json()) as {
      data?: {
        orgProducts?: readonly {
          productKey: string;
          roles: readonly { roleId: string }[];
        }[];
      };
    };
    const projects = accessBody.data?.orgProducts?.find(
      (p) => p.productKey === "projects",
    );
    const roleId = projects?.roles[0]?.roleId ?? null;
    if (member?.userId && roleId) {
      const patch = await page.request.patch(
        `/api/v1/organisation-admin/people/${encodeURIComponent(member.userId)}`,
        {
          data: {
            assignments: [{ productKey: "projects", roleId }],
          },
        },
      );
      expect(patch.ok(), `restrict access ${patch.status()}`).toBeTruthy();
    }

    await loginAs(page, "org_member");
    const homeCtx = await page.request.get("/api/v1/me/home-context");
    const homeBody = (await homeCtx.json()) as {
      data?: {
        landing?: { path?: string };
        entitlements?: { productKeys?: string[] };
      };
    };
    expect(homeBody.data?.entitlements?.productKeys).toEqual(["projects"]);
    expect(homeBody.data?.landing?.path).toBe("/workspace/projects");

    await gotoHome(page);
    await expect(page.getByTestId("hub-launch-projects")).toBeVisible();
    await expect(page.getByTestId("hub-launch-qep")).toHaveCount(0);
    await expect(page.getByTestId("workbench-rail-quality")).toHaveCount(0);
    await capture(page, "limited-access-home.png");

    await page.goto("/workspace/qep", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("hub-product-denied")).toBeVisible({
      timeout: 30_000,
    });
    await capture(page, "direct-url-denied.png");
  });

  test("no Product Access is an honest empty state", async ({ page }) => {
    await loginAs(page, "org_admin");
    const peopleRes = await page.request.get("/api/v1/organisation-admin/people");
    expect(peopleRes.ok()).toBeTruthy();
    const peopleBody = (await peopleRes.json()) as {
      data?: { users?: readonly { userId?: string; email?: string }[] };
    };
    const member = peopleBody.data?.users?.find((u) =>
      (u.email ?? "").includes("member@demo-org.local"),
    );
    expect(member?.userId, "Demo Org Member must appear in People").toBeTruthy();
    if (member?.userId) {
      const patch = await page.request.patch(
        `/api/v1/organisation-admin/people/${encodeURIComponent(member.userId)}`,
        {
          data: { assignments: [] },
        },
      );
      expect(patch.ok(), `revoke access ${patch.status()}`).toBeTruthy();
    }

    const signIn = await page.request.post("/api/auth/sign-in/email", {
      data: {
        email: "member@demo-org.local",
        password: "DemoPassword123!",
      },
      headers: {
        Origin: ORIGIN,
        Referer: `${ORIGIN}/login`,
      },
    });
    expect(signIn.ok(), `member sign-in after revoke: ${signIn.status()}`).toBeTruthy();
    await gotoHome(page);
    await expect(page.getByTestId("hub-empty-user-access")).toBeVisible();
    await expect(page.getByTestId("hub-product-launcher")).toHaveCount(0);
    await capture(page, "no-access-home.png");
  });
});
