import { describe, expect, it } from "vitest";

import { resolveWorkspaceNavPresentation } from "./workspace-nav-presentation";

describe("resolveWorkspaceNavPresentation", () => {
  it("uses tabs for short Product IA", () => {
    expect(
      resolveWorkspaceNavPresentation([
        { id: "a", label: "Overview" },
        { id: "b", label: "My Tasks" },
        { id: "c", label: "Projects" },
        { id: "d", label: "Backlog" },
        { id: "e", label: "Sprints" },
        { id: "f", label: "Roadmap" },
      ]),
    ).toBe("tabs");
  });

  it("uses grouped navigation for sectioned / large IA", () => {
    expect(
      resolveWorkspaceNavPresentation([
        { id: "s1", label: "Home", kind: "section" },
        { id: "a", label: "Overview" },
        { id: "s2", label: "Test", kind: "section" },
        { id: "b", label: "Cases" },
      ]),
    ).toBe("grouped");
  });
});
