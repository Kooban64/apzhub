/**
 * QXT-026 live certification — run with QUALITY_EXECUTION_LIVE=1
 * against the actual configured runners. Never treat mocks as a pass.
 */
import { describe, expect, it } from "vitest";

import { createAxeAdapter } from "./axe";
import { createK6Adapter } from "./k6";
import { createNewmanAdapter } from "./newman";
import { createPlaywrightAdapter } from "./playwright";
import { createVitestAdapter } from "./vitest";
import type { AdapterExecutionRequest } from "../domain/types";

const live = process.env.QUALITY_EXECUTION_LIVE === "1";

function request(id: string, baseUrl: string): AdapterExecutionRequest {
  return {
    callbackToken: "live",
    timeoutMs: 90_000,
    baseUrl,
    dispatch: {
      id,
      tenantId: "live",
      applicationId: "live-app",
      planId: "live-plan",
      strategyGroupId: "g1",
      testExecutionId: "tex-live",
      correlationId: "corr-live",
      idempotencyKey: id,
      callbackTokenHash: "x",
      verificationCapability: "browser_automation",
      infrastructureTargetType: "managed_runner",
      providerId: "playwright",
      adapterId: "playwright",
      adapterVersion: "1.0.0",
      dispatchStatus: "running",
      qualityResult: "not_run",
      strategySnapshot: {},
      inputProvenance: {},
      evidenceIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: "cert",
      updatedBy: "cert",
    },
  };
}

describe.skipIf(!live)("QXT-026 live managed runners", () => {
  const url = process.env.QUALITY_EXECUTION_LIVE_URL?.trim() || "https://example.com";

  it("Playwright runs out of process on the managed runner", async () => {
    const adapter = createPlaywrightAdapter();
    const health = await adapter.health();
    expect(health.ok).toBe(true);
    const result = await adapter.execute(request(`pw-${Date.now()}`, url));
    expect(result.dispatchStatus).toBe("completed");
    expect(result.qualitySignal === "pass" || result.qualitySignal === "fail").toBe(
      true,
    );
    expect(result.engine).toBe("playwright");
    expect(result.engineVersion).toBeTruthy();
    expect(result.evidence.length).toBeGreaterThan(0);
  }, 120_000);

  it("Newman runs a real HTTP collection against the Environment URL", async () => {
    const adapter = createNewmanAdapter();
    expect((await adapter.health()).ok).toBe(true);
    const result = await adapter.execute(request(`nw-${Date.now()}`, url));
    expect(result.engine).toBe("newman");
    expect(result.evidence.length).toBeGreaterThan(0);
  }, 120_000);

  it("axe analyses the authorised URL", async () => {
    const adapter = createAxeAdapter();
    expect((await adapter.health()).ok).toBe(true);
    const result = await adapter.execute(request(`axe-${Date.now()}`, url));
    expect(result.engine).toBe("axe-core");
    expect(result.dispatchStatus).toBe("completed");
  }, 180_000);

  it("k6 executes against the authorised Environment", async () => {
    const adapter = createK6Adapter();
    expect((await adapter.health()).ok).toBe(true);
    const result = await adapter.execute(request(`k6-${Date.now()}`, url));
    expect(result.engine).toBe("k6");
    expect(result.diagnostics).toBeTruthy();
  }, 120_000);

  it("unit_component can execute on qep-unit", async () => {
    const adapter = createVitestAdapter();
    expect((await adapter.health()).ok).toBe(true);
    const result = await adapter.execute(request(`unit-${Date.now()}`, url));
    expect(result.engine).toBe("vitest");
  }, 180_000);
});
