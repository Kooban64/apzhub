export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleClearApplicationBaselineIntent,
  handleGetApplicationBaselineIntent,
  handlePutApplicationBaselineIntent,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "PUT", "DELETE"] as const;

export const GET = withPlatformApiAuth(handleGetApplicationBaselineIntent, {
  operation: "qep.application_baseline.intent.get",
});

export const PUT = withPlatformApiAuth(handlePutApplicationBaselineIntent, {
  operation: "qep.application_baseline.intent.put",
});

export const DELETE = withPlatformApiAuth(handleClearApplicationBaselineIntent, {
  operation: "qep.application_baseline.intent.clear",
});

export async function POST(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}

export async function PATCH(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
