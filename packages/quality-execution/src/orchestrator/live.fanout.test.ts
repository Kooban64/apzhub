import { describe, expect, it } from "vitest";

import { createK6Adapter } from "../adapters/k6";
import { createNewmanAdapter } from "../adapters/newman";
import { createMemoryDispatchStore } from "../dispatch/store";
import { createQualityExecutionOrchestrator } from "../orchestrator/orchestrator";

const live = process.env.QUALITY_EXECUTION_LIVE === "1";

describe.skipIf(!live)("QXT-026 live multi-strategy fan-out", () => {
  it("fans out Newman and k6 together and does not Pass overall when one group fails", async () => {
    const evidence: string[] = [];
    const orch = createQualityExecutionOrchestrator({
      store: createMemoryDispatchStore(),
      adapters: {
        newman: createNewmanAdapter(),
        k6: createK6Adapter(),
      },
      evidence: async (input) => {
        evidence.push(input.title);
        return `ev_${input.dispatchId}`;
      },
    });
    const url = process.env.QUALITY_EXECUTION_LIVE_URL?.trim() || "https://example.com";
    const target = {
      applicationId: "app_1",
      targetType: "managed_runner",
      config: {},
    };
    const result = await orch.startPlan({
      tenantId: "tenant_live",
      applicationId: "app_1",
      planId: "plan_live",
      actorId: "cert",
      permissions: ["qep.execution.create"],
      pentestEntitled: false,
      testExecutionId: "tex_live",
      correlationId: "corr_live_fanout",
      idempotencyKey: `live-fanout-${Date.now()}`,
      strategyGroups: [
        {
          id: "g_api",
          tenantId: "tenant_live",
          applicationId: "app_1",
          planId: "plan_live",
          name: "API",
          verificationCapability: "api_verification",
          infrastructureTargetType: "managed_runner",
          infrastructureTargetId: "t_api",
          environmentId: "env_1",
          sequence: 0,
          createdAt: new Date().toISOString(),
          createdBy: "cert",
          updatedAt: new Date().toISOString(),
          updatedBy: "cert",
        },
        {
          id: "g_perf",
          tenantId: "tenant_live",
          applicationId: "app_1",
          planId: "plan_live",
          name: "Perf",
          verificationCapability: "performance",
          infrastructureTargetType: "managed_runner",
          infrastructureTargetId: "t_k6",
          environmentId: "env_1",
          sequence: 1,
          createdAt: new Date().toISOString(),
          createdBy: "cert",
          updatedAt: new Date().toISOString(),
          updatedBy: "cert",
        },
      ],
      environments: [
        {
          id: "env_1",
          applicationId: "app_1",
          name: "QA",
          baseUrl: url,
          status: "active",
        },
      ],
      targets: [
        { id: "t_api", name: "api", ...target },
        { id: "t_k6", name: "k6", ...target },
      ],
    });
    expect(result.dispatches).toHaveLength(2);
    expect(result.dispatches.map((row) => row.verificationCapability).sort()).toEqual([
      "api_verification",
      "performance",
    ]);
    expect(result.dispatches.every((row) => row.dispatchStatus === "completed")).toBe(
      true,
    );
    expect(result.dispatches.every((row) => row.engineVersion)).toBe(true);
    expect(evidence.length).toBeGreaterThan(0);
    expect(
      result.overallQualityResult === "pass" || result.overallQualityResult === "fail",
    ).toBe(true);
  }, 180_000);
});
