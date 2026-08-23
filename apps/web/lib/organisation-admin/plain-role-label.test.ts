import { describe, expect, it } from "vitest";

import { plainProductRoleLabel } from "./plain-role-label";

describe("plainProductRoleLabel", () => {
  it("strips a redundant product prefix", () => {
    expect(plainProductRoleLabel("Projects", "Projects Member")).toBe("Member");
    expect(plainProductRoleLabel("Time", "Time Employee")).toBe("Employee");
  });

  it("keeps names that are already short", () => {
    expect(plainProductRoleLabel("APZQEP", "QEP Engineer")).toBe("QEP Engineer");
  });
});
