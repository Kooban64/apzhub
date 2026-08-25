import { describe, expect, it } from "vitest";

import type { ActivityBarItem } from "@apzhub/ui";

import { composeWorkbenchRail } from "./compose-workbench-rail";

const sampleBar: ActivityBarItem[] = [
  {
    id: "platform-home",
    label: "Home",
    icon: "home",
    active: true,
    ariaLabel: "Home",
  },
  {
    id: "projects",
    label: "Projects",
    icon: "folder",
    active: false,
    ariaLabel: "Projects",
  },
  {
    id: "support",
    label: "Support",
    icon: "life-buoy",
    active: false,
    ariaLabel: "Support",
  },
  {
    id: "time",
    label: "Time",
    icon: "clock",
    active: false,
    ariaLabel: "Time",
  },
  {
    id: "qep",
    label: "Quality",
    icon: "check",
    active: false,
    ariaLabel: "Quality",
  },
];

describe("composeWorkbenchRail", () => {
  it("shows only entitled products — never grey unavailable entries", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects", "time"],
      pathname: "/workspace/home",
    });

    expect(rail.primary.map((i) => i.id)).toEqual(["home", "projects", "time"]);
    expect(rail.productivityProducts.map((p) => p.key)).toEqual(["projects", "time"]);
    expect(rail.primary.some((i) => i.id === "support")).toBe(false);
    expect(rail.primary.some((i) => i.id === "productivity")).toBe(false);
  });

  it("omits Quality when user has no QEP assignment", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects"],
      pathname: "/workspace/home",
    });
    expect(rail.primary.some((i) => i.id === "quality")).toBe(false);
  });

  it("includes Quality when qep is entitled", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects", "qep"],
      pathname: "/workspace/qep",
    });
    expect(rail.primary.some((i) => i.id === "quality")).toBe(true);
  });

  it("does not imply product access from empty entitlements", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: [],
      pathname: "/workspace/home",
    });
    expect(rail.primary.map((i) => i.id)).toEqual(["home"]);
    expect(rail.productivityProducts).toEqual([]);
  });

  it("uses product context sidebar when inside an entitled product", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [{ id: "legacy", label: "Legacy dump", active: false }],
      effectiveProducts: ["projects", "support"],
      pathname: "/workspace/projects/tasks",
    });
    expect(rail.mode).toBe("product");
    expect(rail.sidebarTitle).toBe("PROJECTS");
    expect(rail.primary.find((i) => i.id === "projects")?.active).toBe(true);
    expect(rail.contextSidebarItems.map((i) => i.label)).toContain("My Tasks");
    expect(rail.contextSidebarItems.map((i) => i.id)).not.toContain("legacy");
  });

  it("keeps Home without a second sidebar", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects", "knowledge"],
      pathname: "/workspace/home",
    });
    expect(rail.mode).toBe("home");
    expect(rail.contextSidebarItems).toEqual([]);
    expect(rail.sections.map((s) => s.id)).toEqual(["home", "work"]);
  });

  it("Quality workspace uses the six-heading customer IA", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [{ id: "legacy", label: "Legacy dump", active: false }],
      effectiveProducts: ["qep"],
      permissions: ["qep.*"],
      pathname: "/workspace/qep",
    });
    expect(rail.mode).toBe("quality");
    expect(rail.sidebarTitle).toBe("APZQEP");
    expect(rail.primary.find((i) => i.id === "quality")?.label).toBe("APZQEP");
    const labels = rail.contextSidebarItems.map((i) => i.label);
    expect(labels).toContain("Overview");
    expect(labels).toContain("Define");
    expect(labels).toContain("Test");
    expect(labels).toContain("Issues");
    expect(labels).toContain("Evidence");
    expect(labels).toContain("Release");
    expect(labels).toContain("Applications");
    expect(labels).toContain("Cases");
    expect(labels).not.toContain("Home");
    expect(labels).not.toContain("Verify");
    expect(labels).not.toContain("Assure");
    expect(labels).not.toContain("Test Library");
    expect(labels).not.toContain("User Stories");
    expect(labels).not.toContain("Legacy dump");
    expect(rail.contextSidebarItems.some((i) => i.id === "qep-source")).toBe(false);
  });

  it("includes Source in Quality change-quality composition only when hasSourceAccess", () => {
    const without = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["qep"],
      pathname: "/workspace/qep",
      hasSourceAccess: false,
    });
    expect(without.contextSidebarItems.some((i) => i.id === "qep-source")).toBe(false);

    const withAccess = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["qep"],
      pathname: "/workspace/qep",
      hasSourceAccess: true,
    });
    expect(withAccess.contextSidebarItems.some((i) => i.id === "qep-source")).toBe(
      false,
    );
    expect(
      withAccess.contextSidebarItems.some((i) => i.id === "qep-release-changes"),
    ).toBe(true);
  });

  it("does not add Platform Admin from QEP entitlement", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["qep"],
      pathname: "/workspace/qep",
      permissions: ["qep.*"],
    });
    const ids = [...rail.primary, ...rail.footer].map((i) => i.id);
    expect(ids).not.toContain("platform-admin");
    expect(ids).toContain("quality");
  });

  it("shows Organisation in footer only when the user can administer", () => {
    const without = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects"],
      pathname: "/workspace/home",
    });
    expect(without.footer.some((i) => i.id === "org-admin")).toBe(false);

    const withAdmin = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["projects"],
      pathname: "/workspace/home",
      canAdministerOrganisation: true,
    });
    expect(withAdmin.footer.some((i) => i.id === "org-admin")).toBe(true);
  });

  it("does not put Source on the APZHUB Hub rail", () => {
    const withAccess = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["qep"],
      pathname: "/workspace/home",
      hasSourceAccess: true,
    });
    expect(withAccess.primary.some((i) => i.id === "source")).toBe(false);
    expect(
      withAccess.sections.some((s) => s.items.some((i) => i.id === "source")),
    ).toBe(false);
  });

  it("includes Security rail when pentest is entitled", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar,
      sidebarItems: [],
      effectiveProducts: ["pentest"],
      pathname: "/workspace/pen",
    });
    expect(rail.primary.some((i) => i.id === "security")).toBe(true);
    expect(rail.mode).toBe("security");
    expect(rail.sidebarTitle).toBe("APZPEN");
    expect(rail.contextSidebarItems.map((i) => i.id)).toContain("pen-overview");
    expect(rail.contextSidebarItems.map((i) => i.id)).toContain("pen-findings");
  });

  it("omits Security when pentest is not entitled", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: sampleBar.filter(
        (i) => !/pen|security|pentest/i.test(`${i.id} ${i.label}`),
      ),
      sidebarItems: [],
      effectiveProducts: ["projects"],
      pathname: "/workspace/home",
    });
    expect(rail.primary.some((i) => i.id === "security")).toBe(false);
  });

  it("does not add a leftover More bucket from legacy activity items", () => {
    const rail = composeWorkbenchRail({
      activityBarItems: [
        ...sampleBar,
        {
          id: "mystery-console",
          label: "Mystery",
          icon: "ellipsis",
          active: false,
          ariaLabel: "Mystery",
        },
      ],
      sidebarItems: [],
      effectiveProducts: ["projects"],
      pathname: "/workspace/home",
    });
    expect(rail.primary.some((i) => i.id === "more")).toBe(false);
    expect(rail.primary.some((i) => i.id === "mystery-console")).toBe(false);
  });
});
