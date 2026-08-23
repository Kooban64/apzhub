import { describe, expect, it } from "vitest";

import { buildPlanWorkflowDispatchInputs } from "./plan-dispatch";

describe("QXT-012 GitHub Actions plan correlation", () => {
  it("carries Plan/Application/Execution identity independent of changeEventId", () => {
    const inputs = buildPlanWorkflowDispatchInputs({
      planId: "plan_1",
      strategyGroupId: "g1",
      testExecutionId: "tex_1",
      dispatchId: "d1",
      correlationId: "corr_1",
      applicationId: "app_1",
      tenantId: "tenant_a",
      capability: "unit_component",
      scmRef: "abc123",
    });
    expect(inputs.origin).toBe("qep_test_plan");
    expect(inputs.planId).toBe("plan_1");
    expect(inputs.correlationId).toBe("corr_1");
    expect(inputs).not.toHaveProperty("changeEventId");
    expect(inputs.sha).toBe("abc123");
  });
});
