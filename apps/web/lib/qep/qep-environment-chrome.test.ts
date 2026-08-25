import { describe, expect, it } from "vitest";

import {
  environmentOptionLabel,
  isProductionEnvironmentCategory,
  resolveSelectedEnvironmentId,
} from "./qep-environment-chrome";

describe("qep environment chrome", () => {
  it("makes PRODUCTION unmistakable in the option label", () => {
    expect(environmentOptionLabel({ name: "Live", category: "production" })).toBe(
      "Live · PRODUCTION",
    );
    expect(environmentOptionLabel({ name: "QA", category: "staging" })).toBe("QA");
    expect(isProductionEnvironmentCategory("production")).toBe(true);
    expect(isProductionEnvironmentCategory("staging")).toBe(false);
  });

  it("does not invent an environment when none exist", () => {
    expect(
      resolveSelectedEnvironmentId({
        environmentIds: [],
        currentId: "env-1",
        storedId: "env-1",
      }),
    ).toBeNull();
  });

  it("prefers a still-valid current selection", () => {
    expect(
      resolveSelectedEnvironmentId({
        environmentIds: ["env-a", "env-b"],
        currentId: "env-b",
        storedId: "env-a",
      }),
    ).toBe("env-b");
  });
});
