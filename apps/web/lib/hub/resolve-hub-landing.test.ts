import { describe, expect, it } from "vitest";

import { listHubDestinations, resolveHubLandingPath } from "./resolve-hub-landing";

describe("resolveHubLandingPath", () => {
  it("sends a single-product user directly into that Product", () => {
    expect(resolveHubLandingPath(["projects"])).toBe("/workspace/projects");
    expect(resolveHubLandingPath(["qep"])).toBe("/workspace/qep");
    expect(resolveHubLandingPath(["pentest"])).toBe("/workspace/pen");
  });

  it("sends a multi-product user to APZHUB Home", () => {
    expect(resolveHubLandingPath(["projects", "time"])).toBe("/workspace/home");
    expect(resolveHubLandingPath(["projects", "qep"])).toBe("/workspace/home");
  });

  it("sends a user with no Product Access to Home empty state", () => {
    expect(resolveHubLandingPath([])).toBe("/workspace/home");
  });

  it("does not invent destinations the user cannot use", () => {
    expect(listHubDestinations(["projects", "qep"]).map((d) => d.key)).toEqual([
      "projects",
      "qep",
    ]);
    expect(listHubDestinations(["projects"]).some((d) => d.key === "time")).toBe(false);
  });
});
