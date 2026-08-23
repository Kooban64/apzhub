import { describe, expect, it } from "vitest";

import { orderHubLaunchers, productKeyFromPath } from "./order-hub-launchers";

const entitled = [
  { key: "projects" },
  { key: "time" },
  { key: "support" },
  { key: "qep" },
  { key: "pentest" },
  { key: "analytics" },
];

describe("orderHubLaunchers", () => {
  it("uses catalogue order when recent data is absent", () => {
    const result = orderHubLaunchers({ entitled, recentPaths: null });
    expect(result.featured.map((item) => item.key)).toEqual([
      "projects",
      "time",
      "support",
      "qep",
      "pentest",
    ]);
    expect(result.rest.map((item) => item.key)).toEqual(["analytics"]);
  });

  it("features all Products when there are five or fewer", () => {
    const result = orderHubLaunchers({
      entitled: entitled.slice(0, 2),
      recentPaths: [],
    });
    expect(result.featured.map((item) => item.key)).toEqual(["projects", "time"]);
    expect(result.rest).toEqual([]);
  });

  it("prefixes unique recent Product keys without inventing rank", () => {
    const result = orderHubLaunchers({
      entitled,
      recentPaths: [
        "/workspace/qep/defects",
        "/workspace/time/timesheets",
        "/workspace/qep/home",
        "/unrelated",
      ],
    });
    expect(result.featured.map((item) => item.key)[0]).toBe("qep");
    expect(result.featured.map((item) => item.key)[1]).toBe("time");
    expect(result.featured.map((item) => item.key)).toContain("projects");
  });

  it("ignores recent keys the user is not entitled to", () => {
    const result = orderHubLaunchers({
      entitled: [{ key: "projects" }, { key: "time" }],
      recentPaths: ["/workspace/qep"],
    });
    expect(result.featured.map((item) => item.key)).toEqual(["projects", "time"]);
  });
});

describe("productKeyFromPath", () => {
  it("maps workspace paths to Product keys", () => {
    expect(productKeyFromPath("/workspace/projects/list")).toBe("projects");
    expect(productKeyFromPath("/workspace/pen/findings")).toBe("pentest");
    expect(productKeyFromPath("/workspace/home")).toBeNull();
  });
});
