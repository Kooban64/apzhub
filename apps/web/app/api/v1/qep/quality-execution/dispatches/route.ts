export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleListQualityExecutionDispatches,
  handleQualityExecutionCallback,
} from "@/lib/api/v1/handlers/qep-quality-execution";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const GET_ALLOWED = ["GET"] as const;
const POST_ALLOWED = ["POST"] as const;

export const GET = withPlatformApiAuth(handleListQualityExecutionDispatches, {
  operation: "qep.quality_execution.list",
});

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(
    GET_ALLOWED,
    createPlatformApiTracing(),
    request.method,
  );
}

export const POST = withPlatformApiAuth(handleQualityExecutionCallback, {
  operation: "qep.quality_execution.callback",
});

export async function PATCH(request: NextRequest) {
  return methodNotAllowedResponse(
    POST_ALLOWED,
    createPlatformApiTracing(),
    request.method,
  );
}
