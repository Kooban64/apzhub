import { buildPlanWorkflowDispatchInputs } from "@apzhub/integration-github-actions";
import { buildPlanPipelineVariables } from "@apzhub/integration-gitlab-ci";

import { dispatchGithubActions } from "@/lib/qep/verification-dispatch-on-change";
import type {
  CiExecutionPort,
  CiPlanDispatchOutcome,
  CiPlanDispatchRequest,
} from "@apzhub/quality-execution";

function githubToken(): string | undefined {
  const token =
    process.env.APZHUB_SCM_GITHUB_TOKEN?.trim() ||
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.GH_TOKEN?.trim();
  return token && token.length > 0 ? token : undefined;
}

export function createQualityExecutionCiPort(): CiExecutionPort {
  return {
    async dispatch(request: CiPlanDispatchRequest): Promise<CiPlanDispatchOutcome> {
      const identity = {
        planId: request.planId,
        strategyGroupId: request.strategyGroupId,
        testExecutionId: request.testExecutionId,
        dispatchId: request.dispatchId,
        correlationId: request.correlationId,
        applicationId: request.applicationId,
        tenantId: request.tenantId,
        capability: request.capability,
        ...(request.scmRef ? { scmRef: request.scmRef } : {}),
      };
      if (request.provider === "github-actions") {
        const inputs = buildPlanWorkflowDispatchInputs(identity);
        const token = githubToken();
        if (!token || !request.owner || !request.repo || !request.workflow) {
          return {
            ok: false,
            failureClass: "invalid_configuration",
            summary:
              "ci_pipeline requires owner/repo/workflow on the Application target and a GitHub token credentialRef/env",
          };
        }
        const result = await dispatchGithubActions({
          token,
          owner: request.owner,
          repo: request.repo,
          workflow: request.workflow,
          ref: request.scmRef || "main",
          inputs,
        });
        return {
          ok: result.ok,
          ...(result.ok ? {} : { failureClass: "provider_unavailable" as const }),
          ...(result.externalRef ? { externalRef: result.externalRef } : {}),
          summary: result.detail,
        };
      }
      const variables = buildPlanPipelineVariables(identity);
      const trigger = process.env.APZHUB_GITLAB_PIPELINE_TRIGGER_URL?.trim();
      const triggerToken = process.env.APZHUB_GITLAB_PIPELINE_TRIGGER_TOKEN?.trim();
      if (!trigger || !triggerToken) {
        return {
          ok: false,
          failureClass: "invalid_configuration",
          summary: "GitLab CI pipeline trigger URL/token is not configured",
        };
      }
      const response = await fetch(trigger, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: triggerToken,
          ref: request.scmRef || "main",
          variables,
        }),
      });
      if (!response.ok) {
        return {
          ok: false,
          failureClass: "provider_unavailable",
          summary: `gitlab_pipeline_${response.status}`,
        };
      }
      return {
        ok: true,
        externalRef: trigger,
        summary: "gitlab_pipeline_triggered",
      };
    },
  };
}
