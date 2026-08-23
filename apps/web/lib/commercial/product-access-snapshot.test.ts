import { describe, expect, it } from "vitest";

import { evaluateProductAccessFromSnapshot } from "./require-product-access";
import type { TenantEntitlementSnapshot } from "./resolve-entitlements";

const snapshot = (
  overrides?: Partial<TenantEntitlementSnapshot>,
): TenantEntitlementSnapshot => ({
  organisationId: "org-a",
  userId: "user-a",
  orgProductKeys: ["projects", "qep"],
  productKeys: ["projects"],
  moduleIds: ["projects"],
  ...overrides,
});

describe("evaluateProductAccessFromSnapshot", () => {
  it("allows only the user's granted product, not every org entitlement", () => {
    expect(evaluateProductAccessFromSnapshot(snapshot(), "projects")).toEqual({
      allowed: true,
    });
    expect(evaluateProductAccessFromSnapshot(snapshot(), "qep")).toEqual({
      allowed: false,
      reason: "user_not_granted",
      productKey: "qep",
    });
  });

  it("does not allow a product from another organisation snapshot", () => {
    const otherOrg = snapshot({
      organisationId: "org-b",
      orgProductKeys: ["pentest"],
      productKeys: ["pentest"],
    });
    expect(evaluateProductAccessFromSnapshot(otherOrg, "projects")).toEqual({
      allowed: false,
      reason: "org_not_subscribed",
      productKey: "projects",
    });
  });
});
