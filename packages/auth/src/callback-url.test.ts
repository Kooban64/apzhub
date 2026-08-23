import { describe, expect, it } from "vitest";

import {
  AUTH_DEFAULT_DESTINATION,
  isInviteCallbackPath,
  sanitizeAuthCallbackUrl,
  verificationPagePath,
} from "./callback-url";

describe("sanitizeAuthCallbackUrl", () => {
  it("allows relative commercial and invite destinations", () => {
    expect(
      sanitizeAuthCallbackUrl("/onboarding/organisation?packages=pkg.apzqep.starter"),
    ).toBe("/onboarding/organisation?packages=pkg.apzqep.starter");
    expect(sanitizeAuthCallbackUrl("/invite/inv_abc123")).toBe("/invite/inv_abc123");
    expect(sanitizeAuthCallbackUrl("/pricing/checkout")).toBe("/pricing/checkout");
  });

  it("rejects open redirects", () => {
    expect(sanitizeAuthCallbackUrl("https://evil.example")).toBe(
      AUTH_DEFAULT_DESTINATION,
    );
    expect(sanitizeAuthCallbackUrl("//evil.example")).toBe(AUTH_DEFAULT_DESTINATION);
    expect(sanitizeAuthCallbackUrl("/\\evil.example")).toBe(AUTH_DEFAULT_DESTINATION);
    expect(sanitizeAuthCallbackUrl("javascript:alert(1)")).toBe(
      AUTH_DEFAULT_DESTINATION,
    );
    expect(sanitizeAuthCallbackUrl("/login?callbackUrl=https://evil.example")).toBe(
      AUTH_DEFAULT_DESTINATION,
    );
  });

  it("maps bare / and login back to the authenticated default", () => {
    expect(sanitizeAuthCallbackUrl("/")).toBe(AUTH_DEFAULT_DESTINATION);
    expect(sanitizeAuthCallbackUrl("/login")).toBe(AUTH_DEFAULT_DESTINATION);
  });
});

describe("invite and verify helpers", () => {
  it("recognises invite callbacks", () => {
    expect(isInviteCallbackPath("/invite/inv_abc")).toBe(true);
    expect(isInviteCallbackPath("/account")).toBe(false);
    expect(isInviteCallbackPath("https://evil.example/invite/x")).toBe(false);
  });

  it("builds a relative verification page", () => {
    expect(verificationPagePath("/onboarding/organisation", "verified")).toMatch(
      /^\/verify\?status=verified&next=%2Fonboarding%2Forganisation$/,
    );
  });
});
