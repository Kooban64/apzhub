export const runtime = "nodejs";

import type { NextRequest } from "next/server";

import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import {
  handleCreateApplicationDocumentationItem,
  handleListApplicationDocumentationItems,
} from "@/lib/api/v1/handlers/qep-application-baselines";
import { methodNotAllowedResponse } from "@/lib/api/v1/response";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";

const ALLOWED = ["GET", "POST"] as const;

export const GET = withPlatformApiAuth(handleListApplicationDocumentationItems, {
  operation: "qep.application_baseline.documentation_items.list",
});

export const POST = withPlatformApiAuth(handleCreateApplicationDocumentationItem, {
  operation: "qep.application_baseline.documentation_items.create",
});

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(ALLOWED, createPlatformApiTracing(), request.method);
}
