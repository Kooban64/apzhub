import { describe, expect, it } from "vitest";

import { resolveCapability, CapabilityResolverError } from "./capability-resolver";

describe("QXT-002 capability resolver", () => {
  it("requires an explicit target and does not infer PEN from dast", () => {
    expect(() => resolveCapability({ capability: "dast" })).toThrow(
      CapabilityResolverError,
    );
    expect(() =>
      resolveCapability({ capability: "dast", targetType: "managed_runner" }),
    ).toThrow(/apzpen or ci_pipeline/);
  });

  it("routes dast to apzpen only when the target is apzpen", () => {
    const resolved = resolveCapability({
      capability: "dast",
      targetType: "apzpen",
    });
    expect(resolved.providerId).toBe("apzpen");
    expect(resolved.adapterId).toBe("apzpen-execution");
  });

  it("allows ci_pipeline for sast only when explicitly chosen", () => {
    const resolved = resolveCapability({
      capability: "sast",
      targetType: "ci_pipeline",
    });
    expect(resolved.providerId).toBe("github-actions");
  });

  it("keeps sca distinct and primary on apzpen", () => {
    const resolved = resolveCapability({
      capability: "sca",
      targetType: "apzpen",
    });
    expect(resolved.capability).toBe("sca");
    expect(resolved.providerId).toBe("apzpen");
  });

  it("maps unit_component managed_runner to qep-unit and ci_pipeline to CI", () => {
    expect(
      resolveCapability({
        capability: "unit_component",
        targetType: "managed_runner",
      }).adapterId,
    ).toBe("qep-unit");
    expect(
      resolveCapability({
        capability: "unit_component",
        targetType: "ci_pipeline",
      }).providerId,
    ).toBe("github-actions");
  });

  it("refuses remote_host execution", () => {
    expect(() =>
      resolveCapability({
        capability: "browser_automation",
        targetType: "remote_host",
      }),
    ).toThrow(/configuration only/);
  });

  it("does not dispatch manual_verification", () => {
    expect(() =>
      resolveCapability({
        capability: "manual_verification",
        targetType: "managed_runner",
      }),
    ).toThrow(/not dispatched/);
  });
});
