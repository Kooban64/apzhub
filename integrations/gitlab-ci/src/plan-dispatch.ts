export type PlanCiPipelineVariables = {
  readonly planId: string;
  readonly strategyGroupId: string;
  readonly testExecutionId: string;
  readonly dispatchId: string;
  readonly correlationId: string;
  readonly applicationId: string;
  readonly tenantId: string;
  readonly capability: string;
  readonly scmRef?: string;
};

export function buildPlanPipelineVariables(
  identity: PlanCiPipelineVariables,
): Record<string, string> {
  return {
    QEP_ORIGIN: "qep_test_plan",
    QEP_PLAN_ID: identity.planId,
    QEP_STRATEGY_GROUP_ID: identity.strategyGroupId,
    QEP_TEST_EXECUTION_ID: identity.testExecutionId,
    QEP_DISPATCH_ID: identity.dispatchId,
    QEP_CORRELATION_ID: identity.correlationId,
    QEP_APPLICATION_ID: identity.applicationId,
    QEP_TENANT_ID: identity.tenantId,
    QEP_CAPABILITY: identity.capability,
    QEP_SCM_REF: identity.scmRef ?? "",
  };
}
