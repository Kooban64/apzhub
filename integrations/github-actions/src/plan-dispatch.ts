/**
 * Plan-originated CI dispatch identity (QXT-012).
 * Correlation is Plan/Application/Execution — not changeEventId alone.
 */
export type PlanCiDispatchIdentity = {
  readonly planId: string;
  readonly strategyGroupId: string;
  readonly testExecutionId: string;
  readonly dispatchId: string;
  readonly correlationId: string;
  readonly applicationId: string;
  readonly tenantId: string;
  readonly capability: string;
  readonly scmRef?: string;
  readonly sha?: string;
};

export function buildPlanWorkflowDispatchInputs(
  identity: PlanCiDispatchIdentity,
): Record<string, string> {
  return {
    origin: "qep_test_plan",
    planId: identity.planId,
    strategyGroupId: identity.strategyGroupId,
    testExecutionId: identity.testExecutionId,
    dispatchId: identity.dispatchId,
    correlationId: identity.correlationId,
    applicationId: identity.applicationId,
    tenantId: identity.tenantId,
    capability: identity.capability,
    scmRef: identity.scmRef ?? "",
    sha: identity.sha ?? identity.scmRef ?? "",
  };
}
