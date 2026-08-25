export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleBindApplicationBaselineEnvironmentContext,
  handleGetApplicationBaselineEnvironments,
  handleUnbindApplicationBaselineEnvironmentContext,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "POST", "DELETE"] as const;

export const GET = withPlatformApiAuth(handleGetApplicationBaselineEnvironments, {
  operation: "qep.application_baseline.environments.get",
});

export const POST = withPlatformApiAuth(
  handleBindApplicationBaselineEnvironmentContext,
  {
    operation: "qep.application_baseline.environments.bind",
  },
);

export const DELETE = withPlatformApiAuth(
  handleUnbindApplicationBaselineEnvironmentContext,
  {
    operation: "qep.application_baseline.environments.unbind",
  },
);

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}

export async function PATCH(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
