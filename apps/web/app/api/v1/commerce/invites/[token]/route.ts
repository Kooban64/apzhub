export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  handleAcceptCommerceInvite,
  lookupCommerceInvitePublic,
} from "@/lib/api/v1/handlers/commerce-invite";
import { withPlatformApiAuth } from "@/lib/api/v1/auth/with-platform-api-auth";
import { PlatformApiHttpError } from "@/lib/api/v1/errors";
import { createPlatformApiTracing } from "@/lib/api/v1/request-context";
import { jsonDataResponse, methodNotAllowedResponse } from "@/lib/api/v1/response";

export async function GET(
  request: NextRequest,
  routeContext: { params: Promise<{ token: string }> },
) {
  const tracing = createPlatformApiTracing();
  const { token } = await routeContext.params;
  const invite = await lookupCommerceInvitePublic(token);
  if (!invite) {
    return NextResponse.json(
      {
        error: { code: "NOT_FOUND", message: "Invitation is not valid." },
        meta: { correlationId: tracing.correlationId },
      },
      { status: 404 },
    );
  }
  return jsonDataResponse(invite, tracing);
}

export const POST = withPlatformApiAuth(
  async (request, context, routeContext) => {
    const token = (await routeContext.params).token;
    if (!token) {
      throw new PlatformApiHttpError(400, {
        code: "VALIDATION_FAILED",
        message: "Invite token is required",
      });
    }
    return handleAcceptCommerceInvite(request, context, token);
  },
  { operation: "commerce.invite.accept" },
);

export async function PUT(request: NextRequest) {
  return methodNotAllowedResponse(
    ["GET", "POST"],
    createPlatformApiTracing(),
    request.method,
  );
}
