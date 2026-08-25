import { describe, expect, it } from "vitest";

import {
  composeQepComposedDestinations,
  composeQepContextSidebar,
  isQepDefineLandingRoute,
  isQepHeadingLandingLeafId,
  isQepIssuesLandingRoute,
  isQepOverflowSectionId,
  isQepPrimarySectionId,
  isQepReleaseChangesRoute,
  isQepSidebarSectionId,
  isQepTestLandingRoute,
  QEP_CUSTOMER_IA_HEADING_LABELS,
  QEP_CUSTOMER_IA_SECTION_IDS,
  QEP_DEFINE_SECONDARY_LABELS,
  QEP_ISSUES_SECONDARY_LABELS,
  QEP_RELEASE_SECONDARY_LABELS,
  QEP_TEST_SECONDARY_LABELS,
  resolveQepSectionLandingId,
  resolveQepSidebarHref,
} from "./compose-qep-sidebars";

const MASTER_READ = ["qep.*"] as const;

function labelsOf(
  items: ReturnType<typeof composeQepContextSidebar>,
): readonly string[] {
  return items.map((i) => i.label);
}

function idsOf(items: ReturnType<typeof composeQepContextSidebar>): readonly string[] {
  return items.map((i) => i.id);
}

function labelsAfter(
  items: ReturnType<typeof composeQepContextSidebar>,
  sectionId: string,
): readonly string[] {
  const start = items.findIndex((item) => item.id === sectionId);
  if (start < 0) return [];
  const labels: string[] = [];
  for (const item of items.slice(start + 1)) {
    if (item.kind === "section") break;
    labels.push(item.label);
  }
  return labels;
}

describe("composeQepContextSidebar", () => {
  it("composes the six customer headings and overflow, not the old catalogue", () => {
    const items = composeQepContextSidebar("/workspace/qep", {
      entitled: true,
      permissions: MASTER_READ,
    });
    const labels = labelsOf(items);
    const ids = idsOf(items);

    for (const heading of QEP_CUSTOMER_IA_HEADING_LABELS) {
      expect(labels).toContain(heading);
    }
    for (const sectionId of QEP_CUSTOMER_IA_SECTION_IDS) {
      expect(ids).toContain(sectionId);
    }

    expect(labels).not.toContain("Home");
    expect(labels).not.toContain("Portfolio");
    expect(labels).not.toContain("Verify");
    expect(labels).not.toContain("Assure");
    expect(labels).not.toContain("Engineering");
    expect(labels).not.toContain("Release Assurance");
    expect(labels).not.toContain("Administration");
    expect(labels).not.toContain("Understand");
    expect(labels).not.toContain("Engineer");
    expect(labels).not.toContain("Learn");
    expect(labels.some((label) => /qxt|quality execution/i.test(label))).toBe(false);

    expect(ids).toContain("qep-sec-insights");
    expect(ids).toContain("qep-sec-settings");
    expect(ids).not.toContain("qep-sec-home");
    expect(ids).not.toContain("qep-sec-verify");
    expect(ids).not.toContain("qep-sec-assure");
    expect(ids).not.toContain("qep-sec-engineering");
    expect(ids).not.toContain("qep-sec-admin");
    expect(isQepOverflowSectionId("qep-sec-insights")).toBe(true);
    expect(isQepPrimarySectionId("qep-sec-insights")).toBe(false);
  });

  it("keeps Test and Release secondary navigation to conceptual families", () => {
    const items = composeQepContextSidebar("/workspace/qep/test", {
      entitled: true,
      permissions: MASTER_READ,
      hasSourceAccess: true,
    });

    expect(labelsAfter(items, "qep-sec-test")).toEqual([...QEP_TEST_SECONDARY_LABELS]);
    expect(labelsAfter(items, "qep-sec-release")).toEqual([
      ...QEP_RELEASE_SECONDARY_LABELS,
    ]);
    expect(idsOf(items)).not.toContain("qep-manual-execution");
    expect(idsOf(items)).not.toContain("qep-quality-journey");
    expect(idsOf(items).filter((id) => !isQepHeadingLandingLeafId(id))).not.toContain(
      "qep-source",
    );
  });

  it("lands Define on the composed surface without adding a fourth secondary destination", () => {
    const items = composeQepContextSidebar("/workspace/qep/define", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(resolveQepSidebarHref("qep-define")).toBe("/workspace/qep/define");
    expect(idsOf(items)).toContain("qep-define");
    const customerSecondary = labelsAfter(items, "qep-sec-define").filter(
      (label) => label !== "Define",
    );
    expect(customerSecondary).toEqual([...QEP_DEFINE_SECONDARY_LABELS]);
    expect(items.find((item) => item.id === "qep-define")?.headingLanding).toBe(true);
    expect(items.find((item) => item.id === "qep-define")?.active).toBe(true);
    expect(items.find((item) => item.id === "qep-requirements")?.active).toBe(false);
  });

  it("lands Issues on the composed surface without adding a third secondary destination", () => {
    const items = composeQepContextSidebar("/workspace/qep/issues", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(resolveQepSidebarHref("qep-issues")).toBe("/workspace/qep/issues");
    expect(idsOf(items)).toContain("qep-issues");
    const customerSecondary = labelsAfter(items, "qep-sec-issues").filter(
      (label) => label !== "Issues",
    );
    expect(customerSecondary).toEqual([...QEP_ISSUES_SECONDARY_LABELS]);
    expect(items.find((item) => item.id === "qep-issues")?.headingLanding).toBe(true);
    expect(items.find((item) => item.id === "qep-issues")?.active).toBe(true);
    expect(items.find((item) => item.id === "qep-defects")?.active).toBe(false);
    expect(items.find((item) => item.id === "qep-quality-risk")?.active).toBe(false);
  });

  it("preserves specialist hrefs without listing them as equal secondary destinations", () => {
    expect(resolveQepSidebarHref("qep-overview")).toBe("/workspace/qep/home");
    expect(resolveQepSidebarHref("qep-test-overview")).toBe("/workspace/qep/test");
    expect(resolveQepSidebarHref("qep-test-cases")).toBe(
      "/workspace/qep/test-specifications",
    );
    expect(resolveQepSidebarHref("qep-manual-execution")).toBe(
      "/workspace/qep/execution-workspace",
    );
    expect(resolveQepSidebarHref("qep-execution-plans")).toBe(
      "/workspace/qep/execution-plans",
    );
    expect(resolveQepSidebarHref("qep-verification")).toBe(
      "/workspace/qep/verification",
    );
    expect(resolveQepSidebarHref("qep-quality-journey")).toBe(
      "/workspace/qep/quality-journey",
    );
    expect(resolveQepSidebarHref("qep-early-check")).toBe("/workspace/qep/early-check");
    expect(resolveQepSidebarHref("qep-pr-quality")).toBe("/workspace/qep/pr-quality");
    expect(resolveQepSidebarHref("qep-quality-graph")).toBe(
      "/workspace/qep/quality-graph",
    );
    expect(resolveQepSidebarHref("qep-quality-flows")).toBe(
      "/workspace/qep/quality-flows",
    );
    expect(resolveQepSidebarHref("qep-source")).toBe("/workspace/source");
    expect(resolveQepSidebarHref("qep-release-changes")).toBe(
      "/workspace/qep/release/changes",
    );
  });

  it("places existing destinations under the locked customer surfaces", () => {
    const items = composeQepContextSidebar("/workspace/qep", {
      entitled: true,
      permissions: MASTER_READ,
      hasSourceAccess: true,
    });
    const byId = Object.fromEntries(items.map((item) => [item.id, item]));

    expect(byId["qep-overview"]?.href).toBe("/workspace/qep/home");
    expect(byId["qep-define"]?.href).toBe("/workspace/qep/define");
    expect(byId["qep-my-work"]?.href).toBe("/workspace/qep/my-work");
    expect(byId["qep-applications"]?.href).toBe("/workspace/qep/applications");
    expect(byId["qep-requirements"]?.href).toBe("/workspace/qep/requirements");
    expect(byId["qep-traceability"]?.href).toBe("/workspace/qep/traceability");
    expect(byId["qep-coverage"]?.href).toBe(
      "/workspace/qep/enterprise-requirements/coverage",
    );
    expect(byId["qep-test-cases"]?.href).toBe("/workspace/qep/test-specifications");
    expect(byId["qep-defects"]?.href).toBe("/workspace/qep/defects");
    expect(byId["qep-quality-risk"]?.href).toBe("/workspace/qep/risk");
    expect(byId["qep-evidence"]?.href).toBe("/workspace/qep/evidence");
    expect(byId["qep-quality-gates"]?.href).toBe("/workspace/qep/quality-gates");
    expect(byId["qep-release-changes"]?.href).toBe("/workspace/qep/release/changes");
  });

  it("omits Source without independent source access", () => {
    const without = composeQepComposedDestinations("release-changes", {
      entitled: true,
      permissions: ["qep.*"],
      hasSourceAccess: false,
    });
    expect(without.some((i) => i.id === "qep-source")).toBe(false);

    const withAccess = composeQepComposedDestinations("release-changes", {
      entitled: true,
      permissions: ["qep.*"],
      hasSourceAccess: true,
    });
    expect(withAccess.some((i) => i.id === "qep-source")).toBe(true);
  });

  it("shows reader destinations when Product Access is granted without QEP reader keys in the session list", () => {
    const items = composeQepContextSidebar("/workspace/qep", {
      entitled: true,
      permissions: ["projects.view", "qep.operator.manage"],
    });
    expect(idsOf(items)).toContain("qep-overview");
    expect(idsOf(items)).toContain("qep-applications");
    expect(idsOf(items)).toContain("qep-defects");
    expect(idsOf(items)).toContain("qep-evidence");
  });

  it("hides inaccessible QEP sections instead of greying them", () => {
    const items = composeQepContextSidebar("/workspace/qep", {
      entitled: true,
      permissions: ["qep.home.read", "qep.defects.read"],
    });
    const ids = idsOf(items);
    expect(ids).toContain("qep-overview");
    expect(ids).toContain("qep-defects");
    expect(ids).toContain("qep-sec-issues");
    expect(ids).not.toContain("qep-requirements");
    expect(ids).not.toContain("qep-administration");
    expect(ids).not.toContain("qep-sec-define");
    expect(ids).not.toContain("qep-sec-test");
  });

  it("does not imply Source from qep.*", () => {
    const items = composeQepComposedDestinations("release-changes", {
      entitled: true,
      permissions: ["qep.*"],
    });
    expect(items.some((i) => i.id === "qep-source")).toBe(false);
  });

  it("does not treat source.write as Source access", () => {
    const items = composeQepComposedDestinations("release-changes", {
      entitled: true,
      permissions: ["qep.*", "source.write"],
      hasSourceAccess: false,
    });
    expect(items.some((i) => i.id === "qep-source")).toBe(false);
  });

  it("does not entitle Platform Admin or Organisation Admin destinations", () => {
    const items = composeQepContextSidebar("/workspace/qep", {
      entitled: true,
      permissions: ["qep.*"],
    });
    const ids = idsOf(items);
    expect(ids).not.toContain("platform-admin");
    expect(ids).not.toContain("org-admin");
    expect(ids).not.toContain("qep-people-access");
  });

  it("marks Issues active on defects without activating Evidence or Release", () => {
    const items = composeQepContextSidebar("/workspace/qep/defects", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(items.find((i) => i.id === "qep-defects")?.active).toBe(true);
    expect(items.find((i) => i.id === "qep-evidence")?.active).toBe(false);
    expect(items.find((i) => i.id === "qep-release-overview")?.active).toBe(false);
    expect(items.find((i) => i.id === "qep-overview")?.active).toBe(false);
  });

  it("activates Test Explore on specialist routes, not Test Overview", () => {
    const items = composeQepContextSidebar("/workspace/qep/verification", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(items.find((i) => i.id === "qep-test-explore")?.active).toBe(true);
    expect(items.find((i) => i.id === "qep-test-overview")?.active).toBe(false);
    expect(items.find((i) => i.id === "qep-test-cases")?.active).toBe(false);
  });

  it("activates Release Changes on journey without selecting a Release Overview contradiction", () => {
    const items = composeQepContextSidebar("/workspace/qep/quality-journey", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(items.find((i) => i.id === "qep-release-changes")?.active).toBe(true);
    expect(items.find((i) => i.id === "qep-release-overview")?.active).toBe(false);
    expect(items.find((i) => i.id === "qep-defects")?.active).toBe(false);
  });
});

describe("resolveQepSectionLandingId", () => {
  it("sends each primary heading to its landing destination", () => {
    const items = composeQepContextSidebar("/workspace/qep/defects", {
      entitled: true,
      permissions: MASTER_READ,
    });
    expect(resolveQepSectionLandingId("qep-sec-overview", items)).toBe("qep-overview");
    expect(resolveQepSectionLandingId("qep-sec-define", items)).toBe("qep-define");
    expect(resolveQepSectionLandingId("qep-sec-test", items)).toBe("qep-test-overview");
    expect(resolveQepSectionLandingId("qep-sec-issues", items)).toBe("qep-issues");
    expect(resolveQepSectionLandingId("qep-sec-evidence", items)).toBe("qep-evidence");
    expect(resolveQepSectionLandingId("qep-sec-release", items)).toBe(
      "qep-release-overview",
    );
  });
});

describe("resolveQepSidebarHref", () => {
  it("resolves customer IA leaf ids without dropping specialist URLs", () => {
    expect(resolveQepSidebarHref("qep-overview")).toBe("/workspace/qep/home");
    expect(resolveQepSidebarHref("qep-define")).toBe("/workspace/qep/define");
    expect(resolveQepSidebarHref("qep-my-work")).toBe("/workspace/qep/my-work");
    expect(resolveQepSidebarHref("qep-applications")).toBe(
      "/workspace/qep/applications",
    );
    expect(resolveQepSidebarHref("qep-test-cases")).toBe(
      "/workspace/qep/test-specifications",
    );
    expect(resolveQepSidebarHref("qep-execution-plans")).toBe(
      "/workspace/qep/execution-plans",
    );
    expect(resolveQepSidebarHref("qep-quality-graph")).toBe(
      "/workspace/qep/quality-graph",
    );
    expect(resolveQepSidebarHref("qep-source")).toBe("/workspace/source");
    expect(resolveQepSidebarHref("unknown")).toBeNull();
    expect(isQepSidebarSectionId("qep-sec-overview")).toBe(true);
    expect(isQepSidebarSectionId("qep-overview")).toBe(false);
    expect(isQepTestLandingRoute("/workspace/qep/test")).toBe(true);
    expect(isQepTestLandingRoute("/workspace/qep/test-specifications")).toBe(false);
    expect(isQepDefineLandingRoute("/workspace/qep/define")).toBe(true);
    expect(isQepDefineLandingRoute("/workspace/qep/requirements")).toBe(false);
    expect(isQepIssuesLandingRoute("/workspace/qep/issues")).toBe(true);
    expect(isQepIssuesLandingRoute("/workspace/qep/defects")).toBe(false);
    expect(isQepReleaseChangesRoute("/workspace/qep/release/changes")).toBe(true);
    expect(isQepReleaseChangesRoute("/workspace/qep/release-readiness")).toBe(false);
  });
});
