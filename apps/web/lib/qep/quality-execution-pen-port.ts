import { createHash } from "node:crypto";

import { ApzpenDomainError, assertRoeApproved } from "@/lib/apzpen/domain";
import { checkApzpenPermission } from "@/lib/apzpen/access";
import {
  dispatchSecurityTool,
  getTenantEngagement,
  listTenantFindings,
} from "@/lib/apzpen/service";
import { assertTargetInScope } from "@/lib/apzpen/runner-dispatch";
import { tenantHasProductSubscriptions } from "@/lib/commercial/resolve-entitlements";
import { resolveEffectiveProductKeys } from "@/lib/commercial/product-access";
import type {
  PenDispatchOutcome,
  PenDispatchRequest,
  PenExecutionPort,
} from "@apzhub/quality-execution";

const TOOL_FOR = {
  sast: "semgrep",
  dast: "zap",
  sca: "trivy",
} as const;

export function createQualityExecutionPenPort(): PenExecutionPort {
  return {
    async dispatch(request: PenDispatchRequest): Promise<PenDispatchOutcome> {
      if (!checkApzpenPermission(request.permissions, "test")) {
        return {
          ok: false,
          failureClass: "authorization_rejected",
          summary:
            "APZPEN test permission required — QEP execution.create is not sufficient",
        };
      }
      const hasSubs = tenantHasProductSubscriptions(request.tenantId);
      if (hasSubs) {
        const keys = resolveEffectiveProductKeys({
          organisationId: request.tenantId,
          userId: request.actorId,
        });
        if (!keys.includes("pentest")) {
          return {
            ok: false,
            failureClass: "authorization_rejected",
            summary: "Pentest product entitlement required",
          };
        }
      }
      if (!request.pentestEntitled && hasSubs) {
        return {
          ok: false,
          failureClass: "authorization_rejected",
          summary: "Pentest entitlement missing",
        };
      }
      if (!request.engagementId.trim()) {
        return {
          ok: false,
          failureClass: "invalid_configuration",
          summary: "Application apzpen target must bind an engagementId",
        };
      }
      let engagement;
      try {
        engagement = getTenantEngagement(request.tenantId, request.engagementId);
      } catch {
        return {
          ok: false,
          failureClass: "invalid_configuration",
          summary: "Bound PEN engagement was not found for this tenant",
        };
      }
      try {
        assertRoeApproved(engagement.roe);
      } catch (error) {
        return {
          ok: false,
          failureClass: "roe_rejected",
          summary:
            error instanceof ApzpenDomainError
              ? error.message
              : "Rules of Engagement must be approved",
        };
      }
      if (!request.target.trim()) {
        return {
          ok: false,
          failureClass: "scope_rejected",
          summary: "No PEN target available from Environment or target config",
        };
      }
      try {
        assertTargetInScope(request.target, engagement.scope);
      } catch (error) {
        return {
          ok: false,
          failureClass: "scope_rejected",
          summary:
            error instanceof Error
              ? error.message
              : "Target is outside engagement scope",
        };
      }
      const tool = TOOL_FOR[request.capability];
      try {
        const dispatched = await dispatchSecurityTool({
          tenantId: request.tenantId,
          engagementId: request.engagementId,
          createdBy: request.actorId,
          tool,
          target: request.target,
          timeoutMs: request.timeoutMs,
        });
        const findings = listTenantFindings(
          request.tenantId,
          request.engagementId,
        ).length;
        return {
          ok: dispatched.job.status === "succeeded",
          jobId: dispatched.job.jobId,
          tool,
          findingCount: dispatched.ingest?.parsedCount ?? findings,
          artefactRef: dispatched.job.artefactPath,
          summary:
            dispatched.job.status === "succeeded"
              ? `APZPEN ${tool} completed`
              : (dispatched.job.error ?? `APZPEN ${tool} ${dispatched.job.status}`),
          failureClass:
            dispatched.job.status === "succeeded" ? undefined : "provider_unavailable",
          engineVersion: "version_unknown",
        };
      } catch (error) {
        return {
          ok: false,
          failureClass: "provider_unavailable",
          summary: error instanceof Error ? error.message : "APZPEN dispatch failed",
        };
      }
    },
  };
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
