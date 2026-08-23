import type { FailureClass } from "../domain/failure";
import type { ExecutionAdapter } from "../domain/types";

export const CI_ADAPTER_VERSION = "1.0.0";

export type CiPlanDispatchRequest = {
  readonly provider: "github-actions" | "gitlab-ci";
  readonly tenantId: string;
  readonly applicationId: string;
  readonly planId: string;
  readonly strategyGroupId: string;
  readonly testExecutionId: string;
  readonly dispatchId: string;
  readonly correlationId: string;
  readonly capability: string;
  readonly scmRef?: string;
  readonly owner?: string;
  readonly repo?: string;
  readonly workflow?: string;
  readonly projectId?: string;
  readonly credentialRef?: string;
};

export type CiPlanDispatchOutcome = {
  readonly ok: boolean;
  readonly failureClass?: FailureClass;
  readonly externalRef?: string;
  readonly summary: string;
};

export type CiExecutionPort = {
  dispatch(request: CiPlanDispatchRequest): Promise<CiPlanDispatchOutcome>;
};

export function createCiAdapter(
  provider: "github-actions" | "gitlab-ci",
  port: CiExecutionPort,
): ExecutionAdapter {
  return {
    adapterId: provider,
    adapterVersion: CI_ADAPTER_VERSION,
    async health() {
      return { ok: true, detail: `${provider} adapter ready` };
    },
    async execute(request) {
      const outcome = await port.dispatch({
        provider,
        tenantId: request.dispatch.tenantId,
        applicationId: request.dispatch.applicationId,
        planId: request.dispatch.planId,
        strategyGroupId: request.dispatch.strategyGroupId,
        testExecutionId: request.dispatch.testExecutionId,
        dispatchId: request.dispatch.id,
        correlationId: request.dispatch.correlationId,
        capability: request.dispatch.verificationCapability,
        ...(request.dispatch.scmRef ? { scmRef: request.dispatch.scmRef } : {}),
        ...(typeof request.dispatch.inputProvenance.owner === "string"
          ? { owner: request.dispatch.inputProvenance.owner }
          : {}),
        ...(typeof request.dispatch.inputProvenance.repo === "string"
          ? { repo: request.dispatch.inputProvenance.repo }
          : {}),
        ...(typeof request.dispatch.inputProvenance.workflow === "string"
          ? { workflow: request.dispatch.inputProvenance.workflow }
          : {}),
        ...(typeof request.dispatch.inputProvenance.projectId === "string"
          ? { projectId: request.dispatch.inputProvenance.projectId }
          : {}),
        ...(request.credentialRef ? { credentialRef: request.credentialRef } : {}),
      });
      if (!outcome.ok) {
        return {
          dispatchStatus: "rejected",
          failureClass: outcome.failureClass ?? "invalid_configuration",
          qualitySignal: "unknown",
          summary: outcome.summary,
          diagnostics: { outcome },
          evidence: [
            {
              title: "CI dispatch rejected",
              mediaType: "application/json",
              body: JSON.stringify({
                provider,
                reason: outcome.summary,
                planId: request.dispatch.planId,
                correlationId: request.dispatch.correlationId,
              }),
            },
          ],
          errorMessage: outcome.summary,
          engine: provider,
          runnerProfile: "ci_pipeline",
        };
      }
      return {
        dispatchStatus: "running",
        qualitySignal: "unknown",
        summary: outcome.summary,
        diagnostics: { outcome },
        evidence: [
          {
            title: "CI dispatch",
            mediaType: "application/json",
            body: JSON.stringify({
              provider,
              externalRef: outcome.externalRef,
              planId: request.dispatch.planId,
              strategyGroupId: request.dispatch.strategyGroupId,
              testExecutionId: request.dispatch.testExecutionId,
              correlationId: request.dispatch.correlationId,
              dispatchId: request.dispatch.id,
            }),
          },
        ],
        engine: provider,
        runnerProfile: "ci_pipeline",
        providerNativeRef: outcome.externalRef,
      };
    },
  };
}
