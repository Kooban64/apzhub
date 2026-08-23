import { describe, expect, it } from "vitest";

import { isV3CommercialPath } from "./v3-chrome-paths";

describe("isV3CommercialPath", () => {
  it("covers frozen, Wave 1 and Wave 2 commercial routes", () => {
    expect(isV3CommercialPath("/")).toBe(true);
    expect(isV3CommercialPath("/products")).toBe(true);
    expect(isV3CommercialPath("/products/apzprd")).toBe(true);
    expect(isV3CommercialPath("/products/apzqep")).toBe(true);
    expect(isV3CommercialPath("/products/qep")).toBe(true);
    expect(isV3CommercialPath("/marketplace")).toBe(true);
    expect(isV3CommercialPath("/pricing")).toBe(true);
    expect(isV3CommercialPath("/selection")).toBe(true);
    expect(isV3CommercialPath("/account")).toBe(true);
    expect(isV3CommercialPath("/onboarding/organisation")).toBe(true);
    expect(isV3CommercialPath("/pricing/checkout")).toBe(true);
    expect(isV3CommercialPath("/checkout/success")).toBe(true);
    expect(isV3CommercialPath("/contact")).toBe(false);
    expect(isV3CommercialPath("/products/projects")).toBe(false);
    expect(isV3CommercialPath("/login")).toBe(false);
  });
});
