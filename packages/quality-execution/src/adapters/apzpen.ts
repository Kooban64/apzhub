import type { FailureClass } from "../domain/failure";
import type { ExecutionAdapter } from "../domain/types";

export const APZPEN_ADAPTER_VERSION = "1.0.0";

export type PenDispatchRequest = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly engagementId: string;
  readonly actorId: string;
  readonly permissions: readonly string[];
  readonly pentestEntitled: boolean;
  readonly capability: "sast" | "dast" | "sca";
  readonly target: string;
  readonly timeoutMs: number;
};

export type PenDispatchOutcome = {
  readonly ok: boolean;
  readonly failureClass?: FailureClass;
  readonly jobId?: string;
  readonly tool?: string;
  readonly engineVersion?: string;
  readonly findingCount?: number;
  readonly artefactRef?: string;
  readonly summary: string;
};

export type PenExecutionPort = {
  dispatch(request: PenDispatchRequest): Promise<PenDispatchOutcome>;
};

const TOOL_FOR: Record<"sast" | "dast" | "sca", string> = {
  sast: "semgrep",
  dast: "zap",
  sca: "trivy",
};

export function createApzpenAdapter(port: PenExecutionPort): ExecutionAdapter {
  return {
    adapterId: "apzpen-execution",
    adapterVersion: APZPEN_ADAPTER_VERSION,
    async health() {
      return {
        ok: true,
        detail: "APZPEN execution adapter delegates health to dispatcher",
      };
    },
    async execute(request) {
      const capability = request.dispatch.verificationCapability;
      if (capability !== "sast" && capability !== "dast" && capability !== "sca") {
        return {
          dispatchStatus: "rejected",
          failureClass: "invalid_configuration",
          qualitySignal: "unknown",
          summary: "APZPEN adapter only executes sast/dast/sca",
          diagnostics: {},
          evidence: [],
        };
      }
      const engagementId =
        typeof request.dispatch.inputProvenance.engagementId === "string"
          ? request.dispatch.inputProvenance.engagementId
          : "";
      const target =
        typeof request.dispatch.inputProvenance.penTarget === "string"
          ? request.dispatch.inputProvenance.penTarget
          : (request.baseUrl ?? "");
      const entitled = request.dispatch.inputProvenance.pentestEntitled === true;
      const permissions = Array.isArray(request.dispatch.inputProvenance.permissions)
        ? (request.dispatch.inputProvenance.permissions as string[])
        : [];
      const outcome = await port.dispatch({
        tenantId: request.dispatch.tenantId,
        applicationId: request.dispatch.applicationId,
        engagementId,
        actorId: request.dispatch.createdBy,
        permissions,
        pentestEntitled: entitled,
        capability,
        target,
        timeoutMs: request.timeoutMs,
      });
      if (!outcome.ok) {
        return {
          dispatchStatus: "rejected",
          failureClass: outcome.failureClass ?? "authorization_rejected",
          qualitySignal: "unknown",
          summary: outcome.summary,
          diagnostics: { outcome },
          evidence: [
            {
              title: "APZPEN fail-closed",
              mediaType: "application/json",
              body: JSON.stringify({
                reason: outcome.summary,
                failureClass: outcome.failureClass,
                executed: false,
              }),
            },
          ],
          errorMessage: outcome.summary,
          engine: TOOL_FOR[capability],
          engineVersion: outcome.engineVersion ?? "version_unknown",
          runnerProfile: "apzpen",
          providerNativeRef: outcome.jobId,
        };
      }
      const findings = outcome.findingCount ?? 0;
      return {
        dispatchStatus: "completed",
        ...(findings > 0 ? { failureClass: "test_failure" as const } : {}),
        qualitySignal: findings > 0 ? "fail" : "pass",
        summary: outcome.summary,
        diagnostics: { outcome, tool: TOOL_FOR[capability] },
        evidence: [
          {
            title: "APZPEN findings summary",
            mediaType: "application/json",
            body: JSON.stringify({
              jobId: outcome.jobId,
              tool: outcome.tool ?? TOOL_FOR[capability],
              findingCount: findings,
              artefactRef: outcome.artefactRef,
            }),
          },
        ],
        engine: outcome.tool ?? TOOL_FOR[capability],
        engineVersion: outcome.engineVersion ?? "version_unknown",
        runnerProfile: "apzpen",
        providerNativeRef: outcome.jobId ?? outcome.artefactRef,
      };
    },
  };
}
