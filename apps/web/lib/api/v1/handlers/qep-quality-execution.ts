import type { NextRequest } from "next/server";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import { jsonDataResponse } from "../response";
import { getQualityExecutionOrchestrator } from "@/lib/qep/quality-execution-runtime";
import { requireQepPermission, sessionTenantId } from "./require-qep-permission";
import { assertQepHttpEnabled } from "./qep";

export async function handleListQualityExecutionDispatches(
  request: NextRequest,
  context: PlatformApiRequestContext,
) {
  requireQepPermission(context, "qep.execution.read");
  await assertQepHttpEnabled();
  const tenantId = sessionTenantId(context);
  const planId = request.nextUrl.searchParams.get("planId")?.trim();
  const correlationId = request.nextUrl.searchParams.get("correlationId")?.trim();
  const orch = getQualityExecutionOrchestrator();
  const items = planId
    ? await orch.listByPlan(tenantId, planId)
    : correlationId
      ? await orch.listByCorrelation(tenantId, correlationId)
      : [];
  return jsonDataResponse({ items }, context.tracing);
}

export async function handleQualityExecutionCallback(
  request: NextRequest,
  context: PlatformApiRequestContext,
) {
  requireQepPermission(context, "qep.automation.operate", "qep.execution.create");
  await assertQepHttpEnabled();
  const tenantId = sessionTenantId(context);
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    throw new PlatformApiHttpError(400, {
      code: "VALIDATION_FAILED",
      message: "invalid_json",
    });
  }
  const required = [
    "applicationId",
    "planId",
    "dispatchId",
    "testExecutionId",
    "correlationId",
    "callbackToken",
  ] as const;
  for (const key of required) {
    if (typeof body[key] !== "string" || !String(body[key]).trim()) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: `${key}.required`,
      });
    }
  }
  try {
    const updated = await getQualityExecutionOrchestrator().ingestCallback({
      tenantId,
      applicationId: String(body.applicationId),
      planId: String(body.planId),
      dispatchId: String(body.dispatchId),
      testExecutionId: String(body.testExecutionId),
      correlationId: String(body.correlationId),
      callbackToken: String(body.callbackToken),
      ...(typeof body.environmentId === "string"
        ? { environmentId: body.environmentId }
        : {}),
      qualitySignal:
        body.qualitySignal === "pass" || body.qualitySignal === "fail"
          ? body.qualitySignal
          : "unknown",
    });
    return jsonDataResponse({ dispatch: updated }, context.tracing);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new PlatformApiHttpError(403, {
      code: "CALLBACK_REJECTED",
      message,
    });
  }
}
