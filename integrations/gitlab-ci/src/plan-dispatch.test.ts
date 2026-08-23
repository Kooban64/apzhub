import { describe, expect, it } from "vitest";

import { buildPlanPipelineVariables } from "./plan-dispatch";

describe("QXT-012 GitLab CI plan correlation", () => {
  it("carries Plan identity as pipeline variables", () => {
    const vars = buildPlanPipelineVariables({
      planId: "plan_1",
      strategyGroupId: "g1",
      testExecutionId: "tex_1",
      dispatchId: "d1",
      correlationId: "corr_1",
      applicationId: "app_1",
      tenantId: "tenant_a",
      capability: "unit_component",
    });
    expect(vars.QEP_ORIGIN).toBe("qep_test_plan");
    expect(vars.QEP_PLAN_ID).toBe("plan_1");
    expect(vars.QEP_CORRELATION_ID).toBe("corr_1");
  });
});
