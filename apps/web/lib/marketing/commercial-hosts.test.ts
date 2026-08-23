import { describe, expect, it } from "vitest";

import {
  isApprovedApplicationHost,
  isCommercialHubPublicHost,
  isCommercialSaasHost,
  isStagingHubHost,
  normalizeRequestHost,
} from "./commercial-hosts";

describe("commercial-hosts", () => {
  it("normalizes port and case", () => {
    expect(normalizeRequestHost("APZHUB.COM:443")).toBe("apzhub.com");
  });

  it("allows explicit commercial and staging hosts only", () => {
    expect(isApprovedApplicationHost("apzhub.com")).toBe(true);
    expect(isApprovedApplicationHost("app.apzhub.com")).toBe(true);
    expect(isApprovedApplicationHost("apzhub.apzportal.apzor.com")).toBe(true);
    expect(isApprovedApplicationHost("localhost")).toBe(true);
    expect(isApprovedApplicationHost("wildcard-probe.apzhub.com")).toBe(false);
    expect(isApprovedApplicationHost("arbitrary-unapproved-host.apzhub.com")).toBe(
      false,
    );
    expect(isApprovedApplicationHost("auth.apzhub.com")).toBe(false);
    expect(isApprovedApplicationHost("apzqep.com")).toBe(false);
    expect(isApprovedApplicationHost("app.apzqep.com")).toBe(false);
  });

  it("distinguishes public hub, SaaS, and staging", () => {
    expect(isCommercialHubPublicHost("apzhub.com")).toBe(true);
    expect(isCommercialHubPublicHost("app.apzhub.com")).toBe(false);
    expect(isCommercialSaasHost("app.apzhub.com")).toBe(true);
    expect(isStagingHubHost("apzhub.apzportal.apzor.com")).toBe(true);
    expect(isStagingHubHost("apzhub.com")).toBe(false);
  });
});
