export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleBindApplicationBaselineSourceContextRepository,
  handleGetApplicationBaselineSourceContext,
  handleUnbindApplicationBaselineSourceContextRepository,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "POST", "DELETE"] as const;

export const GET = withPlatformApiAuth(handleGetApplicationBaselineSourceContext, {
  operation: "qep.application_baseline.source_context.get",
});

export const POST = withPlatformApiAuth(
  handleBindApplicationBaselineSourceContextRepository,
  {
    operation: "qep.application_baseline.source_context.bind",
  },
);

export const DELETE = withPlatformApiAuth(
  handleUnbindApplicationBaselineSourceContextRepository,
  {
    operation: "qep.application_baseline.source_context.unbind",
  },
);

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}

export async function PATCH(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
