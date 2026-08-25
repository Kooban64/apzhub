export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleListApplicationDocumentationConflicts,
  handleRecordApplicationDocumentationConflict,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "POST"] as const;

export const GET = withPlatformApiAuth(handleListApplicationDocumentationConflicts, {
  operation: "qep.application_baseline.documentation_conflicts.list",
});

export const POST = withPlatformApiAuth(handleRecordApplicationDocumentationConflict, {
  operation: "qep.application_baseline.documentation_conflicts.record",
});

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
