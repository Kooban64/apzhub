export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleListApplicationDocumentationObservations,
  handleRecordApplicationDocumentationObservation,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "POST"] as const;

export const GET = withPlatformApiAuth(handleListApplicationDocumentationObservations, {
  operation: "qep.application_baseline.documentation_observations.list",
});

export const POST = withPlatformApiAuth(
  handleRecordApplicationDocumentationObservation,
  {
    operation: "qep.application_baseline.documentation_observations.record",
  },
);

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}

export async function PATCH(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}

export async function DELETE(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
